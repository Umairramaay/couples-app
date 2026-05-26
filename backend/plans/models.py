import uuid
from django.db import models
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from couples.models import Couple

User = get_user_model()


# ============================================
# ACTIVITY CATALOG MODELS
# ============================================

class ActivityCategory(models.Model):
    """Organize activities into groups (e.g., 'Food & Drinks', 'Outdoor')"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(max_length=100, unique=True)
    name = models.CharField(max_length=255, unique=True)
    sort_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['sort_order', 'name']
        indexes = [
            models.Index(fields=['is_active'], name='idx_category_active'),
            models.Index(fields=['sort_order'], name='idx_category_sort'),
        ]

    def __str__(self):
        return self.name


class ActivityType(models.Model):
    """Specific activity types within categories (e.g., 'restaurant', 'wine bar')"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    category = models.ForeignKey(
        ActivityCategory,
        on_delete=models.CASCADE,
        related_name='activity_types'
    )
    code = models.CharField(max_length=100, unique=True)
    name = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['category', 'name']
        constraints = [
            models.UniqueConstraint(
                fields=['category', 'name'],
                name='uq_activity_type_category_name'
            ),
        ]
        indexes = [
            models.Index(
                fields=['category', 'is_active'],
                condition=models.Q(is_active=True),
                name='idx_atype_cat_active'
            ),
        ]

    def __str__(self):
        return f"{self.category.name} - {self.name}"


class ActivityTag(models.Model):
    """Cross-cutting tags (e.g., 'romantic', 'easy-plan', 'foodie')"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(max_length=100, unique=True)
    name = models.CharField(max_length=255, unique=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']
        indexes = [
            models.Index(fields=['is_active'], name='idx_tag_active'),
        ]

    def __str__(self):
        return self.name


class ActivityCatalog(models.Model):
    """Main catalog of activities with detailed filtering attributes"""

    class IndoorOutdoor(models.TextChoices):
        INDOOR = "indoor", "Indoor"
        OUTDOOR = "outdoor", "Outdoor"
        MIXED = "mixed", "Mixed"

    class TimeOfDay(models.TextChoices):
        MORNING = "morning", "Morning"
        AFTERNOON = "afternoon", "Afternoon"
        EVENING = "evening", "Evening"
        FLEXIBLE = "flexible", "Flexible"

    class BudgetLevel(models.TextChoices):
        FREE = "free", "Free"
        LOW = "low", "Low"
        MEDIUM = "medium", "Medium"
        HIGH = "high", "High"
        LUXURY = "luxury", "Luxury"

    class DurationBucket(models.TextChoices):
        ONE_TWO_HOURS = "1-2h", "1-2 Hours"
        TWO_FOUR_HOURS = "2-4h", "2-4 Hours"
        HALF_DAY = "half-day", "Half Day"
        FULL_DAY = "full-day", "Full Day"

    class DistanceBucket(models.TextChoices):
        LISBON_CITY = "lisbon-city", "Lisbon City"
        GREATER_LISBON = "greater-lisbon", "Greater Lisbon"
        NEARBY = "nearby", "Nearby"
        DAY_TRIP = "day-trip", "Day Trip"

    class RomanceLevel(models.TextChoices):
        LOW = "low", "Low"
        MEDIUM = "medium", "Medium"
        HIGH = "high", "High"

    class EnergyLevel(models.TextChoices):
        LOW = "low", "Low"
        MEDIUM = "medium", "Medium"
        HIGH = "high", "High"

    class SourceType(models.TextChoices):
        CURATED = "curated", "Curated"
        GOOGLE_PLACES = "google_places", "Google Places"
        MANUAL_RESEARCH = "manual_research", "Manual Research"

    # Primary key
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # Core fields
    seed_id = models.IntegerField(unique=True, null=True, blank=True)
    slug = models.SlugField(max_length=255, unique=True)
    title = models.CharField(max_length=255)
    location_name = models.CharField(max_length=255, null=True, blank=True)
    city = models.CharField(max_length=100, default='Lisbon')
    area = models.CharField(max_length=100)
    description_short = models.TextField(blank=True, null=True)

    # Foreign keys
    category = models.ForeignKey(
        ActivityCategory,
        on_delete=models.RESTRICT,
        related_name='activities'
    )
    activity_type = models.ForeignKey(
        ActivityType,
        on_delete=models.RESTRICT,
        related_name='activities'
    )
    tags = models.ManyToManyField(
        ActivityTag,
        related_name='activities',
        blank=True
    )

    # Attribute enums
    indoor_outdoor = models.CharField(
        max_length=20,
        choices=IndoorOutdoor.choices,
        default=IndoorOutdoor.INDOOR
    )
    time_of_day = models.CharField(
        max_length=20,
        choices=TimeOfDay.choices,
        default=TimeOfDay.FLEXIBLE
    )
    budget_level = models.CharField(
        max_length=20,
        choices=BudgetLevel.choices,
        default=BudgetLevel.MEDIUM
    )
    duration_bucket = models.CharField(
        max_length=20,
        choices=DurationBucket.choices,
        default=DurationBucket.TWO_FOUR_HOURS
    )
    distance_bucket = models.CharField(
        max_length=20,
        choices=DistanceBucket.choices,
        default=DistanceBucket.LISBON_CITY
    )
    romance_level = models.CharField(
        max_length=20,
        choices=RomanceLevel.choices,
        default=RomanceLevel.MEDIUM
    )
    energy_level = models.CharField(
        max_length=20,
        choices=EnergyLevel.choices,
        default=EnergyLevel.MEDIUM
    )
    source_type = models.CharField(
        max_length=30,
        choices=SourceType.choices,
        default=SourceType.CURATED
    )

    # Boolean flags
    booking_needed = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    # Provider metadata
    provider_name = models.CharField(max_length=100, null=True, blank=True)
    provider_external_id = models.CharField(max_length=255, null=True, blank=True)
    provider_url = models.URLField(null=True, blank=True)
    maps_url = models.URLField(null=True, blank=True)
    location_address = models.CharField(max_length=500, null=True, blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    last_synced_at = models.DateTimeField(null=True, blank=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['category_id'], name='idx_activity_category'),
            models.Index(fields=['activity_type_id'], name='idx_activity_type'),
            models.Index(fields=['area'], name='idx_activity_area'),
            models.Index(fields=['city'], name='idx_activity_city'),
            models.Index(fields=['is_active'], name='idx_activity_is_active'),
            models.Index(fields=['indoor_outdoor'], name='idx_activity_indoor_outdoor'),
            models.Index(fields=['time_of_day'], name='idx_activity_time_of_day'),
            models.Index(fields=['budget_level'], name='idx_activity_budget_level'),
            models.Index(fields=['distance_bucket'], name='idx_activity_distance_bucket'),
            models.Index(
                fields=['city', 'area', 'is_active'],
                name='idx_activity_location'
            ),
            models.Index(fields=['latitude', 'longitude'], name='idx_activity_coords'),
            models.Index(
                fields=['category_id', 'is_active'],
                condition=models.Q(is_active=True),
                name='idx_activity_category_active'
            ),
        ]

    def __str__(self):
        return f"{self.title} ({self.city})"


class WishlistItem(models.Model):
    SCOPE_CHOICES = [
        ('user', 'User'),
        ('couple', 'Couple'),
    ]
    
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('planned', 'Planned'),
        ('archived', 'Archived'),
    ]
    
    # Ownership scope
    scope = models.CharField(max_length=10, choices=SCOPE_CHOICES)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='wishlist_items_user'
    )
    couple = models.ForeignKey(
        Couple,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='wishlist_items'
    )
    
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')

    # Link to activity catalog
    activity_catalog = models.ForeignKey(
        ActivityCatalog,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='wishlist_items'
    )

    # Actor metadata
    created_by = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name='wishlist_items_created'
    )
    
    # Optional: Share audit
    shared_at = models.DateTimeField(null=True, blank=True)
    shared_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='wishlist_items_shared'
    )
    source_user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='wishlist_items_sourced'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        indexes = [
            models.Index(
                fields=['user', 'scope'],
                condition=models.Q(scope='user'),
                name='idx_wishlist_user'
            ),
            models.Index(
                fields=['couple', 'scope'],
                condition=models.Q(scope='couple'),
                name='idx_wishlist_couple'
            ),
            models.Index(fields=['status'], name='idx_wishlist_status'),
        ]
        ordering = ['-created_at']
    
    def clean(self):
        """Enforce exactly one owner based on scope."""
        if self.scope == 'user':
            if self.user is None or self.couple is not None:
                raise ValidationError("User scope must have user_id set and couple_id null")
        elif self.scope == 'couple':
            if self.couple is None or self.user is not None:
                raise ValidationError("Couple scope must have couple_id set and user_id null")
    
    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)
    
    def __str__(self):
        owner = self.user.username if self.user else f"Couple({self.couple.id})"
        return f"{self.title} - {owner}"


class PlannedDate(models.Model):
    SCOPE_CHOICES = [
        ('user', 'User'),
        ('couple', 'Couple'),
    ]
    
    STATUS_CHOICES = [
        ('planned', 'Planned'),
        ('completed', 'Completed'),
        ('canceled', 'Canceled'),
    ]
    
    # Ownership scope
    scope = models.CharField(max_length=10, choices=SCOPE_CHOICES)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='planned_dates_user'
    )
    couple = models.ForeignKey(
        Couple,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='planned_dates'
    )
    
    scheduled_at = models.DateTimeField(null=True, blank=True)
    location = models.CharField(max_length=255, blank=True, null=True, help_text="Display name / label for the location")
    location_address = models.CharField(max_length=500, blank=True, null=True, help_text="Full formatted address")
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    note = models.TextField(blank=True, null=True)
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='planned')
    
    # Link to wishlist item
    wishlist_item = models.ForeignKey(
        WishlistItem,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='planned_dates'
    )

    # Link to activity catalog
    activity_catalog = models.ForeignKey(
        ActivityCatalog,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='planned_dates'
    )
    
    # Actor metadata
    created_by = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name='planned_dates_created'
    )
    
    # Optional: Share audit
    shared_at = models.DateTimeField(null=True, blank=True)
    shared_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='planned_dates_shared'
    )
    source_user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='planned_dates_sourced'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        indexes = [
            models.Index(
                fields=['user', 'scope', 'status'],
                condition=models.Q(scope='user', status='planned'),
                name='idx_planned_user'
            ),
            models.Index(
                fields=['couple', 'scope', 'status'],
                condition=models.Q(scope='couple', status='planned'),
                name='idx_planned_couple'
            ),
            models.Index(fields=['status'], name='idx_planned_status'),
        ]
        constraints = []
        ordering = ['-created_at']
    
    def clean(self):
        """Enforce exactly one owner based on scope."""
        if self.scope == 'user':
            if self.user is None or self.couple is not None:
                raise ValidationError("User scope must have user_id set and couple_id null")
        elif self.scope == 'couple':
            if self.couple is None or self.user is not None:
                raise ValidationError("Couple scope must have couple_id set and user_id null")
    
    def save(self, *args, **kwargs):
        self.clean()
        # On create, inherit location from catalog if not already set
        if not self.pk and self.activity_catalog_id and not self.latitude:
            cat = self.activity_catalog
            if cat.location_address and not self.location_address:
                self.location_address = cat.location_address
            if cat.latitude is not None:
                self.latitude = float(cat.latitude)
            if cat.longitude is not None:
                self.longitude = float(cat.longitude)
        super().save(*args, **kwargs)

    def __str__(self):
        owner = self.user.username if self.user else f"Couple({self.couple.id})"
        return f"Planned Date: {self.scheduled_at} - {owner}"
