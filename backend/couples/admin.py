from django.contrib import admin
from .models import Couple, Letter

@admin.register(Couple)
class CoupleAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user_a",
        "user_b",
        "status",
        "invited_by",
        "accepted_at",
        "ended_at",
        "created_at",
    )
    list_filter = ("status", "created_at", "accepted_at", "ended_at")
    search_fields = ("user_a__email", "user_b__email")
    raw_id_fields = ("user_a", "user_b", "invited_by")


@admin.register(Letter)
class LetterAdmin(admin.ModelAdmin):
    list_display = ('get_subject', 'sender', 'recipient', 'mood', 'delivery_mode', 'is_read', 'sent_at')
    list_filter = ('mood', 'tone', 'delivery_mode', 'is_read', 'sent_at')
    search_fields = ('content', 'sender__username', 'recipient__username', 'subject')
    readonly_fields = ('id', 'created_at', 'updated_at', 'sent_at', 'read_at')

    fieldsets = (
        ('Letter Content', {
            'fields': ('id', 'subject', 'content'),
        }),
        ('Recipients', {
            'fields': ('sender', 'recipient', 'couple'),
        }),
        ('Delivery Settings', {
            'fields': ('delivery_mode', 'scheduled_for'),
        }),
        ('Romantic Details', {
            'fields': ('mood', 'tone', 'font_style', 'color_theme', 'emoji', 'reveal_emotion', 'is_anonymous'),
        }),
        ('Read Status', {
            'fields': ('is_read', 'read_at'),
        }),
        ('Archive Status', {
            'fields': ('is_archived_by_sender', 'is_archived_by_recipient'),
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'sent_at'),
            'classes': ('collapse',),
        }),
    )

    def get_subject(self, obj):
        return obj.subject or "[No Subject]"
    get_subject.short_description = 'Subject'
