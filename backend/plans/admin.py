from django.contrib import admin
from .models import WishlistItem, PlannedDate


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
            'fields': ('wishlist_item', 'scheduled_at', 'location', 'note', 'status'),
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
