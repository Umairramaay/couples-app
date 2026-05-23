from django.db.models.signals import post_save
from django.dispatch import receiver

from plans.models import WishlistItem, PlannedDate
from couples.models import Letter
from .telegram import notify_partner
from .models import NotificationSettings


def _settings():
    return NotificationSettings.get()


# ─── Wishlist ─────────────────────────────────────────────────────────────────

@receiver(post_save, sender=WishlistItem)
def wishlist_created(sender, instance, created, **kwargs):
    if not created or instance.scope != 'couple' or not instance.couple:
        return
    if not _settings().wishlist_notifications:
        return

    msg = (
        f'✨ <b>{instance.created_by.username}</b> added '
        f'<b>{instance.title}</b> to your couple wishlist!'
    )
    notify_partner(couple=instance.couple, actor=instance.created_by, message=msg)


# ─── Planned dates ────────────────────────────────────────────────────────────

@receiver(post_save, sender=PlannedDate)
def date_planned(sender, instance, created, **kwargs):
    if not created or instance.scope != 'couple' or not instance.couple:
        return
    if not _settings().date_notifications:
        return

    title = ''
    if instance.activity_catalog:
        title = instance.activity_catalog.title
    elif instance.wishlist_item:
        title = instance.wishlist_item.title

    scheduled = instance.scheduled_at
    if scheduled and isinstance(scheduled, str):
        from django.utils.dateparse import parse_datetime
        scheduled = parse_datetime(scheduled)
    date_str = scheduled.strftime('%b %d, %Y') if scheduled else 'a date'
    tg_msg = f'📅 <b>{instance.created_by.username}</b> planned a date for <b>{date_str}</b>'
    if title:
        tg_msg += f' — {title}'
    tg_msg += '!'

    notify_partner(couple=instance.couple, actor=instance.created_by, message=tg_msg)


# ─── Letters ──────────────────────────────────────────────────────────────────

@receiver(post_save, sender=Letter)
def letter_sent(sender, instance, created, **kwargs):
    if not created:
        return
    if not _settings().letter_notifications:
        return

    sender_name = 'Someone' if instance.is_anonymous else instance.sender.username
    notify_partner(
        couple=instance.couple,
        actor=instance.sender,
        message=f'💌 <b>{sender_name}</b> sent you a letter! Open the app to read it.',
    )
