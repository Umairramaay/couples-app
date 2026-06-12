"""
Seed / refresh the ActivityCatalog (the Discover-tab catalog) from a CSV file.

The CSV is expected to use the "lisbon_date_ideas" schema, with one row per
activity and these columns:

    seed_id, title, slug, city, area, category, activity_type,
    description_short, indoor_outdoor, time_of_day, budget_level,
    booking_needed, duration_bucket, distance_bucket, romance_level,
    energy_level, tags, place_name, place_address, latitude, longitude,
    place_id, maps_url, source_type, is_active

Rows are identified by `seed_id`, which makes every run idempotent: importing
the same file twice changes nothing.

Modes (pick at most one of --reset / --prune):

    # upsert (default) — insert new rows, refresh existing ones by seed_id,
    # leave everything else untouched
    python manage.py seed_activities

    # reset — HARD-DELETE the whole catalog AND the activity-type/tag lookup
    # tables, then rebuild only what this file uses. Clean slate.
    python manage.py seed_activities --reset

    # prune — upsert the file, then remove catalog rows that are NOT in the
    # file: hard-delete the ones nobody saved, deactivate the ones that are
    # referenced by a wishlist / planned date.
    python manage.py seed_activities --prune

    # preview — run any mode, print create/update/delete counts, roll back
    python manage.py seed_activities --reset --dry-run

    # use a different file
    python manage.py seed_activities --csv path/to/other.csv
"""
import csv
import os
import re
from decimal import Decimal, InvalidOperation

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils.text import slugify

from plans.models import (
    ActivityCategory,
    ActivityType,
    ActivityTag,
    ActivityCatalog,
)

DEFAULT_CSV = os.path.join(
    os.path.dirname(__file__),
    '..', '..', 'seed_data', 'lisbon_date_ideas_50_clean.csv',
)

# --- Enum normalisation: map CSV values onto the model's allowed choices ----
# Anything not listed here is passed through unchanged and then validated.
INDOOR_OUTDOOR_MAP = {'both': 'mixed'}
TIME_OF_DAY_MAP = {'night': 'evening'}
DURATION_MAP = {'under-1h': '1-2h', '4h+': 'full-day'}

VALID = {
    'indoor_outdoor': {c[0] for c in ActivityCatalog.IndoorOutdoor.choices},
    'time_of_day':    {c[0] for c in ActivityCatalog.TimeOfDay.choices},
    'budget_level':   {c[0] for c in ActivityCatalog.BudgetLevel.choices},
    'duration_bucket': {c[0] for c in ActivityCatalog.DurationBucket.choices},
    'distance_bucket': {c[0] for c in ActivityCatalog.DistanceBucket.choices},
    'romance_level':  {c[0] for c in ActivityCatalog.RomanceLevel.choices},
    'energy_level':   {c[0] for c in ActivityCatalog.EnergyLevel.choices},
    'source_type':    {c[0] for c in ActivityCatalog.SourceType.choices},
}


def _code(value):
    """Turn a display name into a stable lowercase code: 'Food & Drinks' -> 'food_drinks'."""
    return re.sub(r'_+', '_', re.sub(r'[^a-z0-9]+', '_', value.strip().lower())).strip('_')


def _repair_mojibake(value):
    """Best-effort fix for UTF-8 text that was decoded as Latin-1 ('GraÃ§a' -> 'Graça')."""
    if value and 'Ã' in value:
        try:
            return value.encode('latin-1').decode('utf-8')
        except (UnicodeEncodeError, UnicodeDecodeError):
            return value
    return value


def _to_bool(value):
    return str(value).strip().lower() in ('true', '1', 'yes')


def _to_decimal(value):
    value = (value or '').strip()
    if not value:
        return None
    try:
        return Decimal(value)
    except InvalidOperation:
        return None


class Command(BaseCommand):
    help = 'Seed / refresh ActivityCatalog from a CSV file.'

    def add_arguments(self, parser):
        parser.add_argument('--csv', default=DEFAULT_CSV, help='Path to the seed CSV.')
        parser.add_argument('--reset', action='store_true',
                            help='Hard-delete the whole catalog + lookups, then rebuild from the file.')
        parser.add_argument('--prune', action='store_true',
                            help='After upsert, remove catalog rows not in the file (delete unsaved, deactivate saved).')
        parser.add_argument('--dry-run', action='store_true',
                            help='Run, report counts, then roll back without writing.')

    def handle(self, *args, **opts):
        if opts['reset'] and opts['prune']:
            raise CommandError('Use either --reset or --prune, not both.')

        csv_path = os.path.abspath(opts['csv'])
        if not os.path.exists(csv_path):
            raise CommandError(f'CSV not found: {csv_path}')

        rows = self._read_rows(csv_path)
        if not rows:
            raise CommandError('CSV contained no data rows.')

        self.counts = {'created': 0, 'updated': 0, 'deleted': 0, 'deactivated': 0, 'skipped': 0}
        self._cat_order = ActivityCategory.objects.count()

        try:
            with transaction.atomic():
                if opts['reset']:
                    self._reset_catalog()

                seen_ids = []
                for line_no, row in rows:
                    seed_id = self._upsert_row(line_no, row)
                    if seed_id is not None:
                        seen_ids.append(seed_id)

                if opts['prune']:
                    self._prune(seen_ids)

                if opts['dry_run']:
                    transaction.set_rollback(True)
        except Exception as exc:  # surface the offending line, abort cleanly
            raise CommandError(str(exc))

        self._report(mode='reset' if opts['reset'] else 'prune' if opts['prune'] else 'upsert',
                     dry_run=opts['dry_run'])

    # ------------------------------------------------------------------ read
    def _read_rows(self, csv_path):
        with open(csv_path, newline='', encoding='utf-8-sig') as fh:
            reader = csv.DictReader(fh)
            return [(i, row) for i, row in enumerate(reader, start=2)]

    # --------------------------------------------------------------- reset
    def _reset_catalog(self):
        deleted, _ = ActivityCatalog.objects.all().delete()
        # Lookups are rebuilt from the file as rows are imported.
        ActivityType.objects.all().delete()
        ActivityTag.objects.all().delete()
        self.stdout.write(self.style.WARNING(
            f'--reset: cleared catalog (+cascaded tag links) and rebuilt lookups.'
        ))

    # --------------------------------------------------------------- upsert
    def _enum(self, field, raw, mapping=None):
        value = (raw or '').strip().lower()
        if mapping:
            value = mapping.get(value, value)
        if value not in VALID[field]:
            raise ValueError(f'invalid {field}={raw!r} (allowed: {sorted(VALID[field])})')
        return value

    def _get_category(self, name):
        # Match on name (the stable identity from the file) so we reuse any
        # existing category regardless of how its code was generated.
        name = _repair_mojibake(name.strip())
        cat, created = ActivityCategory.objects.get_or_create(
            name=name,
            defaults={'code': slugify(name) or _code(name),
                      'sort_order': self._next_cat_order(), 'is_active': True},
        )
        return cat

    def _next_cat_order(self):
        self._cat_order += 1
        return self._cat_order

    def _get_type(self, category, name):
        name = _repair_mojibake(name.strip()) or 'General'
        atype, _ = ActivityType.objects.get_or_create(
            category=category,
            name=name,
            defaults={'code': f'{category.code}_{slugify(name)}', 'is_active': True},
        )
        return atype

    def _get_tags(self, raw):
        tags = []
        for name in (t.strip() for t in (raw or '').split(',')):
            name = _repair_mojibake(name)
            if not name:
                continue
            tag, _ = ActivityTag.objects.get_or_create(
                name=name, defaults={'code': slugify(name), 'is_active': True},
            )
            tags.append(tag)
        return tags

    def _upsert_row(self, line_no, row):
        title = _repair_mojibake((row.get('title') or '').strip())
        if not title:
            self.counts['skipped'] += 1
            return None

        try:
            seed_raw = (row.get('seed_id') or '').strip()
            seed_id = int(seed_raw) if seed_raw else None
            if seed_id is None:
                raise ValueError('missing seed_id')

            category = self._get_category(row.get('category', ''))
            activity_type = self._get_type(category, row.get('activity_type', ''))

            slug = (row.get('slug') or '').strip() or slugify(title)

            fields = {
                'title': title,
                'slug': slug,
                'city': _repair_mojibake((row.get('city') or 'Lisbon').strip()) or 'Lisbon',
                'area': _repair_mojibake((row.get('area') or '').strip()),
                'description_short': _repair_mojibake((row.get('description_short') or '').strip()) or None,
                'category': category,
                'activity_type': activity_type,
                'indoor_outdoor': self._enum('indoor_outdoor', row.get('indoor_outdoor'), INDOOR_OUTDOOR_MAP),
                'time_of_day': self._enum('time_of_day', row.get('time_of_day'), TIME_OF_DAY_MAP),
                'budget_level': self._enum('budget_level', row.get('budget_level')),
                'duration_bucket': self._enum('duration_bucket', row.get('duration_bucket'), DURATION_MAP),
                'distance_bucket': self._enum('distance_bucket', row.get('distance_bucket')),
                'romance_level': self._enum('romance_level', row.get('romance_level')),
                'energy_level': self._enum('energy_level', row.get('energy_level')),
                'source_type': self._enum('source_type', row.get('source_type') or 'curated'),
                'booking_needed': _to_bool(row.get('booking_needed')),
                'is_active': _to_bool(row.get('is_active')) if (row.get('is_active') or '').strip() else True,
                'location_name': _repair_mojibake((row.get('place_name') or '').strip()) or None,
                'location_address': _repair_mojibake((row.get('place_address') or '').strip()) or None,
                'provider_external_id': (row.get('place_id') or '').strip() or None,
                'maps_url': (row.get('maps_url') or '').strip() or None,
                'latitude': _to_decimal(row.get('latitude')),
                'longitude': _to_decimal(row.get('longitude')),
            }

            obj, created = ActivityCatalog.objects.update_or_create(
                seed_id=seed_id, defaults=fields,
            )
            obj.tags.set(self._get_tags(row.get('tags', '')))
            self.counts['created' if created else 'updated'] += 1
            return seed_id
        except Exception as exc:
            raise ValueError(f'line {line_no} ("{title}"): {exc}')

    # ---------------------------------------------------------------- prune
    def _prune(self, seen_ids):
        stale = ActivityCatalog.objects.exclude(seed_id__in=seen_ids)
        for obj in stale:
            referenced = obj.wishlist_items.exists() or obj.planned_dates.exists()
            if referenced:
                if obj.is_active:
                    obj.is_active = False
                    obj.save(update_fields=['is_active'])
                    self.counts['deactivated'] += 1
            else:
                obj.delete()
                self.counts['deleted'] += 1

    # --------------------------------------------------------------- report
    def _report(self, mode, dry_run):
        c = self.counts
        prefix = '[DRY RUN — rolled back] ' if dry_run else ''
        self.stdout.write(self.style.SUCCESS(
            f'{prefix}{mode}: {c["created"]} created, {c["updated"]} updated, '
            f'{c["deleted"]} deleted, {c["deactivated"]} deactivated, {c["skipped"]} skipped.'
        ))
