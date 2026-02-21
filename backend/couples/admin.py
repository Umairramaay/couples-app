from django.contrib import admin

from .models import Couple


@admin.register(Couple)
class CoupleAdmin(admin.ModelAdmin):
    list_display = ("id", "initiator", "partner", "status", "linked_at", "created_at")
    list_filter = ("status",)
    search_fields = ("initiator__username", "partner__username")
    ordering = ("-created_at",)
    raw_id_fields = ("initiator", "partner", "unlink_requested_by")
