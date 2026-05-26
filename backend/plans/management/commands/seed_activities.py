"""
Seed activity catalog from the design-handoff CSV.

Usage:
    python manage.py seed_activities
    python manage.py seed_activities --csv path/to/other.csv
    python manage.py seed_activities --clear   # wipe and re-seed
"""
import csv
import os
import re
from decimal import Decimal, InvalidOperation

from django.core.management.base import BaseCommand
from django.utils.text import slugify

from plans.models import ActivityCategory, ActivityType, ActivityTag, ActivityCatalog

PRICE_MAP = {
    'free':  'free',
    '€':     'low',
    '€€':    'medium',
    '€€€':   'high',
    '€€€€':  'luxury',
}

TIME_MAP = {
    'morning':    'morning',
    'afternoon':  'afternoon',
    'evening':    'evening',
    'late night': 'evening',
    'flexible':   'flexible',
}

SOURCE_MAP = {
    'editorial': 'curated',
    'partner':   'manual_research',
    'curated':   'curated',
}

DEFAULT_CATEGORIES = [
    ('food',      'Food & Drink',  1),
    ('outdoors',  'Outdoors',      2),
    ('culture',   'Culture',       3),
    ('romantic',  'Romantic',      4),
    ('nightlife', 'Nightlife',     5),
    ('wellness',  'Wellness',      6),
    ('active',    'Active',        7),
    ('family',    'Family',        8),
]

DEFAULT_CSV = os.path.join(
    os.path.dirname(__file__),
    '..', '..', '..', '..',
    'Frontend', 'design_handoff_activity_catalog',
    'db', 'lisbon_activity_seed_sample.csv',
)


class Command(BaseCommand):
    help = 'Seed ActivityCatalog from a CSV file.'

    def add_arguments(self, parser):
        parser.add_argument('--csv', default=DEFAULT_CSV, help='Path to seed CSV')
        parser.add_argument('--clear', action='store_true', help='Delete all catalog rows before seeding')

    def handle(self, *args, **options):
        if options['clear']:
            deleted, _ = ActivityCatalog.objects.all().delete()
            self.stdout.write(self.style.WARNING(f'Cleared {deleted} catalog rows.'))

        # Ensure categories exist
        for code, name, order in DEFAULT_CATEGORIES:
            ActivityCategory.objects.get_or_create(
                code=code,
                defaults={'name': name, 'sort_order': order, 'is_active': True},
            )
        self.stdout.write('Categories ready.')

        csv_path = os.path.abspath(options['csv'])
        if not os.path.exists(csv_path):
            self.stderr.write(self.style.ERROR(f'CSV not found: {csv_path}'))
            return

        created = skipped = 0
        with open(csv_path, newline='', encoding='utf-8') as fh:
            for row in csv.DictReader(fh):
                title = row['title'].strip()
                if not title:
                    continue

                # Category
                cat_code = row.get('category', '').strip().lower()
                try:
                    category = ActivityCategory.objects.get(code=cat_code)
                except ActivityCategory.DoesNotExist:
                    self.stdout.write(self.style.WARNING(f'  Unknown category "{cat_code}" — skipping "{title}"'))
                    skipped += 1
                    continue

                # Activity type (create on the fly)
                type_name = row.get('activity_type', '').strip()
                if not type_name:
                    type_name = 'General'
                activity_type, _ = ActivityType.objects.get_or_create(
                    name=type_name,
                    defaults={'category': category, 'code': slugify(type_name), 'is_active': True},
                )

                # Tags
                raw_tags = row.get('tags', '')
                tag_names = [t.strip() for t in raw_tags.split('|') if t.strip()]
                tags = []
                for tname in tag_names:
                    tag, _ = ActivityTag.objects.get_or_create(
                        name=tname,
                        defaults={'code': slugify(tname), 'is_active': True},
                    )
                    tags.append(tag)

                # Field mappings
                budget_level = PRICE_MAP.get(row.get('price', '').strip().lower(), 'medium')
                time_of_day  = TIME_MAP.get(row.get('time', '').strip().lower(), 'flexible')
                source_type  = SOURCE_MAP.get(row.get('source_type', '').strip().lower(), 'curated')

                # Optional location fields
                location_name = row.get('location_name', '').strip() or None
                lat_raw = row.get('latitude', '').strip()
                lng_raw = row.get('longitude', '').strip()
                try:
                    latitude = Decimal(lat_raw) if lat_raw else None
                    longitude = Decimal(lng_raw) if lng_raw else None
                except InvalidOperation:
                    latitude = None
                    longitude = None

                # Unique slug
                base_slug = slugify(title)
                slug = base_slug
                n = 1
                while ActivityCatalog.objects.filter(slug=slug).exists():
                    slug = f'{base_slug}-{n}'
                    n += 1

                catalog, was_created = ActivityCatalog.objects.get_or_create(
                    slug=slug,
                    defaults={
                        'title':             title,
                        'location_name':     location_name,
                        'category':          category,
                        'activity_type':     activity_type,
                        'area':              row.get('area', '').strip(),
                        'city':              'Lisbon',
                        'description_short': row.get('description', '').strip() or None,
                        'budget_level':      budget_level,
                        'time_of_day':       time_of_day,
                        'source_type':       source_type,
                        'latitude':          latitude,
                        'longitude':         longitude,
                        'is_active':         True,
                    },
                )
                if was_created:
                    catalog.tags.set(tags)
                    created += 1
                else:
                    skipped += 1

        self.stdout.write(self.style.SUCCESS(
            f'Done — {created} created, {skipped} skipped.'
        ))
