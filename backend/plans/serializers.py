from rest_framework import serializers
from .models import WishlistItem, PlannedDate, ActivityCategory, ActivityType, ActivityTag, ActivityCatalog
from accounts.serializers import UserSerializer
from couples.serializers import CoupleSerializer


class WishlistItemSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    shared_by = UserSerializer(read_only=True)
    source_user = UserSerializer(read_only=True)
    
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
            'created_by',
            'shared_at',
            'shared_by',
            'source_user',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'created_by', 'created_at', 'updated_at')
    
    def validate(self, data):
        """Ensure exactly one owner based on scope."""
        # Handle partial updates by using existing instance values if not provided
        scope = data.get('scope', getattr(self.instance, 'scope', None) if self.instance else None)
        user = data.get('user', getattr(self.instance, 'user', None) if self.instance else None)
        couple = data.get('couple', getattr(self.instance, 'couple', None) if self.instance else None)
        
        # For new items with scope='user', user_id will be set by perform_create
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
    
    class Meta:
        model = PlannedDate
        fields = (
            'id',
            'scope',
            'user',
            'couple',
            'scheduled_at',
            'location',
            'note',
            'status',
            'wishlist_item',
            'wishlist_item_id',
            'created_by',
            'shared_at',
            'shared_by',
            'source_user',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('id', 'created_by', 'created_at', 'updated_at')
    
    def validate(self, data):
        """Ensure exactly one owner based on scope and check unique constraints."""
        # Handle partial updates by using existing instance values if not provided
        scope = data.get('scope', getattr(self.instance, 'scope', None) if self.instance else None)
        user = data.get('user', getattr(self.instance, 'user', None) if self.instance else None)
        couple = data.get('couple', getattr(self.instance, 'couple', None) if self.instance else None)
        status = data.get('status', getattr(self.instance, 'status', None) if self.instance else None)
        
        # For new items with scope='user', user_id will be set by perform_create
        # Try to get the user from context if not in data and this is a new personal item
        if not self.instance and scope == 'user' and user is None:
            # User will be set in perform_create, but we can't check the constraint yet
            # So we'll check it after we know the user
            return data
        
        if scope == 'user':
            if user is None or couple is not None:
                raise serializers.ValidationError(
                    "User scope must have user_id set and couple_id null"
                )
            # Check unique constraint for status='planned'
            if status == 'planned' and not self.instance:
                # Only check for new items (not updates)
                existing = PlannedDate.objects.filter(
                    scope='user',
                    user=user,
                    status='planned'
                ).exists()
                if existing:
                    raise serializers.ValidationError(
                        "Only one planned date per user allowed. Please complete or cancel the existing planned date first."
                    )
        elif scope == 'couple':
            if couple is None or user is not None:
                raise serializers.ValidationError(
                    "Couple scope must have couple_id set and user_id null"
                )
            # Check unique constraint for status='planned'
            if status == 'planned' and not self.instance:
                # Only check for new items (not updates)
                existing = PlannedDate.objects.filter(
                    scope='couple',
                    couple=couple,
                    status='planned'
                ).exists()
                if existing:
                    raise serializers.ValidationError(
                        "Only one planned date per couple allowed. Please complete or cancel the existing planned date first."
                    )
        
        return data


# ============================================
# ACTIVITY SERIALIZERS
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

