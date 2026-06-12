import urllib.parse
from rest_framework import serializers
from django.db.models import Q
from .models import WishlistItem, PlannedDate, ActivityCategory, ActivityType, ActivityTag, ActivityCatalog
from accounts.serializers import UserSerializer
from couples.serializers import CoupleSerializer

BUDGET_TO_PRICE = {
    'free':   'Free',
    'low':    '€',
    'medium': '€€',
    'high':   '€€€',
    'luxury': 'Luxury',
}

TIME_DISPLAY = {
    'morning':   'Morning',
    'afternoon': 'Afternoon',
    'evening':   'Evening',
    'flexible':  'Flexible',
}


class WishlistItemSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    shared_by = UserSerializer(read_only=True)
    source_user = UserSerializer(read_only=True)
    # Write: accept activity_catalog_id; Read: echo the FK value back
    activity_catalog_id = serializers.PrimaryKeyRelatedField(
        queryset=ActivityCatalog.objects.filter(is_active=True),
        required=False,
        allow_null=True,
        source='activity_catalog',
    )
    # title is optional when activity_catalog_id is provided
    title = serializers.CharField(required=False, max_length=255)

    class Meta:
        model = WishlistItem
        fields = (
            'id',
            'scope',
            'user',
            'couple',
            'title',
            'description',
            'status',
            'activity_catalog_id',
            'created_by',
            'shared_at',
            'shared_by',
            'source_user',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'created_by', 'created_at', 'updated_at')

    def validate(self, data):
        """Ensure exactly one owner based on scope, and title is present (or inferrable from catalog)."""
        ownership_fields = {'scope', 'user', 'couple'}
        if self.instance and not ownership_fields.intersection(data.keys()):
            return data

        scope = data.get('scope', getattr(self.instance, 'scope', None) if self.instance else None)
        user = data.get('user', getattr(self.instance, 'user', None) if self.instance else None)
        couple = data.get('couple', getattr(self.instance, 'couple', None) if self.instance else None)

        if not self.instance and scope == 'user' and user is None:
            return data

        if scope == 'user':
            if user is None or couple is not None:
                raise serializers.ValidationError(
                    "User scope must have user_id set and couple_id null"
                )
        elif scope == 'couple':
            if couple is None or user is not None:
                raise serializers.ValidationError(
                    "Couple scope must have couple_id set and user_id null"
                )

        # Require title unless a catalog activity is supplying it
        if not self.instance:
            if not data.get('title') and not data.get('activity_catalog'):
                raise serializers.ValidationError({'title': 'Title is required when not linking to a catalog activity.'})

        return data


class PlannedDateSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    shared_by = UserSerializer(read_only=True)
    source_user = UserSerializer(read_only=True)
    wishlist_item = WishlistItemSerializer(read_only=True)
    wishlist_item_id = serializers.PrimaryKeyRelatedField(
        queryset=WishlistItem.objects.all(),
        write_only=True,
        required=False,
        allow_null=True,
        source='wishlist_item'
    )
    activity_catalog_id = serializers.PrimaryKeyRelatedField(
        queryset=ActivityCatalog.objects.filter(is_active=True),
        required=False,
        allow_null=True,
        source='activity_catalog',
    )
    title = serializers.SerializerMethodField()

    def get_title(self, obj):
        if obj.wishlist_item:
            return obj.wishlist_item.title
        if obj.activity_catalog:
            return obj.activity_catalog.title
        return ''

    class Meta:
        model = PlannedDate
        fields = (
            'id',
            'scope',
            'user',
            'couple',
            'title',
            'scheduled_at',
            'location',
            'location_address',
            'latitude',
            'longitude',
            'note',
            'status',
            'wishlist_item',
            'wishlist_item_id',
            'activity_catalog_id',
            'created_by',
            'shared_at',
            'shared_by',
            'source_user',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'created_by', 'created_at', 'updated_at')
        validators = []

    def validate(self, data):
        ownership_fields = {'scope', 'user', 'couple'}
        if self.instance and not ownership_fields.intersection(data.keys()):
            return data

        scope = data.get('scope', getattr(self.instance, 'scope', None) if self.instance else None)
        user = data.get('user', getattr(self.instance, 'user', None) if self.instance else None)
        couple = data.get('couple', getattr(self.instance, 'couple', None) if self.instance else None)

        if not self.instance and scope == 'user' and user is None:
            return data

        if scope == 'user':
            if user is None or couple is not None:
                raise serializers.ValidationError(
                    "User scope must have user_id set and couple_id null"
                )
        elif scope == 'couple':
            if couple is None or user is not None:
                raise serializers.ValidationError(
                    "Couple scope must have couple_id set and user_id null"
                )

        return data


# ============================================
# ACTIVITY CATALOG SERIALIZERS
# ============================================

class ActivityCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ActivityCategory
        fields = ('id', 'code', 'name', 'sort_order', 'is_active', 'created_at')


class ActivityTypeSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = ActivityType
        fields = ('id', 'category', 'category_name', 'code', 'name', 'is_active', 'created_at')


class ActivityTagSerializer(serializers.ModelSerializer):
    class Meta:
        model = ActivityTag
        fields = ('id', 'code', 'name', 'is_active', 'created_at')


class ActivityCatalogSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    activity_type_name = serializers.CharField(source='activity_type.name', read_only=True)
    tags = ActivityTagSerializer(many=True, read_only=True)

    class Meta:
        model = ActivityCatalog
        fields = (
            'id', 'title', 'slug', 'city', 'area', 'description_short',
            'category', 'category_name', 'activity_type', 'activity_type_name',
            'tags', 'indoor_outdoor', 'time_of_day', 'budget_level',
            'duration_bucket', 'distance_bucket', 'romance_level', 'energy_level',
            'source_type', 'booking_needed', 'is_active', 'created_at'
        )


class DiscoverActivitySerializer(serializers.ModelSerializer):
    """Read-only serializer shaped for the /api/discover/ endpoints."""
    category = serializers.SerializerMethodField()
    activity_type = serializers.CharField(source='activity_type.name', read_only=True)
    tags = serializers.SerializerMethodField()
    price_band = serializers.SerializerMethodField()
    time_of_day = serializers.SerializerMethodField()
    saved_scope = serializers.SerializerMethodField()
    gmaps_url = serializers.SerializerMethodField()

    class Meta:
        model = ActivityCatalog
        fields = (
            'id', 'slug', 'title', 'location_name',
            'category', 'activity_type',
            'area', 'city',
            'price_band', 'time_of_day',
            'energy_level', 'indoor_outdoor',
            'description_short',
            'tags',
            'source_type',
            'latitude', 'longitude',
            'provider_external_id',
            'maps_url', 'gmaps_url',
            'saved_scope',
        )

    def get_category(self, obj):
        return {'slug': obj.category.code, 'label': obj.category.name}

    def get_tags(self, obj):
        return [t.name for t in obj.tags.all()]

    def get_price_band(self, obj):
        return BUDGET_TO_PRICE.get(obj.budget_level, obj.budget_level)

    def get_time_of_day(self, obj):
        return TIME_DISPLAY.get(obj.time_of_day, obj.time_of_day)

    def get_gmaps_url(self, obj):
        if obj.maps_url:
            return obj.maps_url
        q = urllib.parse.quote(f"{obj.title}, {obj.area}, {obj.city}")
        return f"https://www.google.com/maps/search/?api=1&query={q}"

    def get_saved_scope(self, obj):
        saved_map = self.context.get('saved_scope_map', {})
        return saved_map.get(str(obj.id))
