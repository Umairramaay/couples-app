from django.contrib import admin
from .models import NotificationSettings, TelegramNotification


@admin.register(NotificationSettings)
class NotificationSettingsAdmin(admin.ModelAdmin):
    fields = ('wishlist_notifications', 'date_notifications', 'letter_notifications')

    def has_add_permission(self, request):
        return not NotificationSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(TelegramNotification)
class TelegramNotificationAdmin(admin.ModelAdmin):
    list_display = ('recipient', 'chat_id', 'short_message', 'success', 'sent_at')
    list_filter = ('success',)
    search_fields = ('recipient__username', 'chat_id', 'message')
    readonly_fields = ('recipient', 'chat_id', 'message', 'success', 'error', 'sent_at')

    def short_message(self, obj):
        return obj.message[:60] + '…' if len(obj.message) > 60 else obj.message
    short_message.short_description = 'Message'
