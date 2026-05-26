from django.contrib import admin
from .models import (
    ActivityCategory, ActivityType, ActivityTag, ActivityCatalog,
    WishlistItem, PlannedDate
)


# ============================================
# ACTIVITY CATALOG ADMIN
# ============================================

@admin.register(ActivityCategory)
class ActivityCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'sort_order', 'is_active', 'created_at')
    list_filter = ('is_active', 'created_at')
    search_fields = ('name', 'code')
    readonly_fields = ('created_at', 'updated_at', 'id')
    list_editable = ('sort_order', 'is_active')

    fieldsets = (
        ('Basic Info', {
            'fields': ('id', 'name', 'code', 'sort_order'),
        }),
        ('Status', {
            'fields': ('is_active',),
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )


@admin.register(ActivityType)
class ActivityTypeAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'code', 'is_active', 'created_at')
    list_filter = ('category', 'is_active', 'created_at')
    search_fields = ('name', 'code', 'category__name')
    readonly_fields = ('created_at', 'updated_at', 'id')

    fieldsets = (
        ('Basic Info', {
            'fields': ('id', 'name', 'code', 'category'),
        }),
        ('Status', {
            'fields': ('is_active',),
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )


@admin.register(ActivityTag)
class ActivityTagAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'is_active', 'created_at')
    list_filter = ('is_active', 'created_at')
    search_fields = ('name', 'code')
    readonly_fields = ('created_at', 'updated_at', 'id')

    fieldsets = (
        ('Basic Info', {
            'fields': ('id', 'name', 'code'),
        }),
        ('Status', {
            'fields': ('is_active',),
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )


@admin.register(ActivityCatalog)
class ActivityCatalogAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'activity_type', 'city', 'area', 'romance_level', 'budget_level', 'is_active')
    list_filter = ('category', 'activity_type', 'city', 'area', 'indoor_outdoor', 'time_of_day',
                   'budget_level', 'romance_level', 'energy_level', 'is_active', 'created_at')
    search_fields = ('title', 'slug', 'description_short', 'area', 'location_address')
    readonly_fields = ('created_at', 'updated_at', 'id')
    filter_horizontal = ('tags',)

    fieldsets = (
        ('Basic Info', {
            'fields': ('id', 'title', 'slug', 'seed_id'),
        }),
        ('Location', {
            'fields': ('location_name', 'city', 'area', 'location_address', 'latitude', 'longitude'),
        }),
        ('Categorization', {
            'fields': ('category', 'activity_type', 'tags'),
        }),
        ('Attributes', {
            'fields': ('indoor_outdoor', 'time_of_day', 'budget_level',
                      'duration_bucket', 'distance_bucket', 'romance_level', 'energy_level'),
        }),
        ('Content', {
            'fields': ('description_short',),
        }),
        ('Provider Info', {
            'fields': ('source_type', 'provider_name', 'provider_external_id',
                      'provider_url', 'maps_url', 'last_synced_at'),
            'classes': ('collapse',),
        }),
        ('Flags', {
            'fields': ('booking_needed', 'is_active'),
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',),
        }),
    )


@admin.register(WishlistItem)
class WishlistItemAdmin(admin.ModelAdmin):
    list_display = ('title', 'scope', 'get_owner', 'status', 'created_by', 'created_at')
    list_filter = ('scope', 'status', 'created_at')
    search_fields = ('title', 'description', 'created_by__username')
    readonly_fields = ('created_at', 'updated_at', 'created_by')

    fieldsets = (
        ('Ownership', {
            'fields': ('scope', 'user', 'couple'),
        }),
        ('Content', {
            'fields': ('title', 'description', 'status'),
        }),
        ('Activity Link', {
            'fields': ('activity_catalog',),
        }),
        ('Metadata', {
            'fields': ('created_by', 'created_at', 'updated_at'),
        }),
        ('Share Audit', {
            'fields': ('shared_at', 'shared_by', 'source_user'),
            'classes': ('collapse',),
        }),
    )

    def get_owner(self, obj):
        return obj.user.username if obj.user else f"Couple {obj.couple.id}"
    get_owner.short_description = 'Owner'

    def save_model(self, request, obj, form, change):
        if not change:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)


@admin.register(PlannedDate)
class PlannedDateAdmin(admin.ModelAdmin):
    list_display = ('get_title', 'scope', 'get_owner', 'status', 'scheduled_at', 'created_by', 'created_at')
    list_filter = ('scope', 'status', 'created_at', 'scheduled_at')
    search_fields = ('note', 'location', 'created_by__username', 'wishlist_item__title')
    readonly_fields = ('created_at', 'updated_at', 'created_by')

    fieldsets = (
        ('Ownership', {
            'fields': ('scope', 'user', 'couple'),
        }),
        ('Date Details', {
            'fields': ('wishlist_item', 'activity_catalog', 'scheduled_at', 'status', 'note'),
        }),
        ('Location', {
            'fields': ('location', 'location_address', 'latitude', 'longitude'),
        }),
        ('Metadata', {
            'fields': ('created_by', 'created_at', 'updated_at'),
        }),
        ('Share Audit', {
            'fields': ('shared_at', 'shared_by', 'source_user'),
            'classes': ('collapse',),
        }),
    )

    def get_title(self, obj):
        return obj.wishlist_item.title if obj.wishlist_item else "No Title"
    get_title.short_description = 'Title'

    def get_owner(self, obj):
        return obj.user.username if obj.user else f"Couple {obj.couple.id}"
    get_owner.short_description = 'Owner'

    def save_model(self, request, obj, form, change):
        if not change:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)

