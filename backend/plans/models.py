from django.db import models
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from couples.models import Couple

User = get_user_model()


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
    location = models.CharField(max_length=255, blank=True, null=True)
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
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'status'],
                condition=models.Q(scope='user', status='planned'),
                name='uq_planned_user'
            ),
            models.UniqueConstraint(
                fields=['couple', 'status'],
                condition=models.Q(scope='couple', status='planned'),
                name='uq_planned_couple'
            ),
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
        return f"Planned Date: {self.scheduled_at} - {owner}"
