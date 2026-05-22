from django.db import models
from django.conf import settings


class NotificationSettings(models.Model):
    """
    Singleton — always one row (pk=1).
    Toggle each notification type on/off from Django admin.
    """
    wishlist_notifications = models.BooleanField(
        default=True,
        help_text="Notify partner when a couple wishlist item is added",
    )
    date_notifications = models.BooleanField(
        default=True,
        help_text="Notify partner when a couple date is planned",
    )
    letter_notifications = models.BooleanField(
        default=True,
        help_text="Notify recipient when a letter is sent",
    )

    class Meta:
        verbose_name = "Notification Settings"
        verbose_name_plural = "Notification Settings"

    def __str__(self):
        return "Notification Settings"

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def get(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class TelegramNotification(models.Model):
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='telegram_notifications',
    )
    chat_id = models.CharField(max_length=50)
    message = models.TextField()
    sent_at = models.DateTimeField(auto_now_add=True)
    success = models.BooleanField(default=False)
    error = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ['-sent_at']

    def __str__(self):
        status = '✅' if self.success else '❌'
        name = self.recipient.username if self.recipient else self.chat_id
        return f'{status} {name} — {self.sent_at:%Y-%m-%d %H:%M}'
