from django.db import models
from django.conf import settings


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
