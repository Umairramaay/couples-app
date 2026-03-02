from django.contrib import admin
from .models import Couple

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