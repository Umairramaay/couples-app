from django.conf import settings
from django.db import models
from django.db import models, transaction
from django.db.models import Q
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.utils import timezone
from datetime import timedelta


User = get_user_model()


class Couple(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        ACTIVE = "active", "Active"
        UNLINK_PENDING = "unlink_pending", "Unlink Pending"
        ENDED = "ended", "Ended"

    # The two users — user_a is always the one who sent the invite
    user_a = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="couples_as_a",
    )
    user_b = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="couples_as_b",
    )
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.PENDING
    )

    # Lifecycle timestamps
    invited_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="couples_invited",
    )
    accepted_at = models.DateTimeField(null=True, blank=True)

    # Independent unlink requests — both must be set to dissolve the couple
    unlink_requested_by_a_at = models.DateTimeField(null=True, blank=True)
    unlink_requested_by_b_at = models.DateTimeField(null=True, blank=True)

    # Invite expiry — pending invites expire after 2 days
    expires_at = models.DateTimeField(null=True, blank=True, help_text="Invite expiry time")

    ended_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        # Enforce one live couple per user (ended_at IS NULL means still active)
        constraints = [
            models.UniqueConstraint(
                fields=["user_a"],
                condition=models.Q(ended_at__isnull=True),
                name="unique_live_user_a",
            ),
            models.UniqueConstraint(
                fields=["user_b"],
                condition=models.Q(ended_at__isnull=True),
                name="unique_live_user_b",
            ),
        ]

    def __str__(self):
        return f"{self.user_a} ↔ {self.user_b} [{self.status}]"
    
    def clean(self):
        # 1️⃣ Prevent self-couple
        if self.user_a_id == self.user_b_id:
            raise ValidationError("A user cannot be in a couple with themselves.")

        # 2️⃣ Check existing live couples
        qs = Couple.objects.filter(
            ended_at__isnull=True
        ).filter(
            Q(user_a=self.user_a) |
            Q(user_b=self.user_a) |
            Q(user_a=self.user_b) |
            Q(user_b=self.user_b)
        )

        if self.pk:
            qs = qs.exclude(pk=self.pk)

        if qs.exists():
            raise ValidationError("One of the users is already in a live couple.")

    def save(self, *args, **kwargs):
        with transaction.atomic():
            # 🔒 Lock both users to avoid race condition
            User.objects.select_for_update().filter(
                id__in=[self.user_a_id, self.user_b_id]
            )

            # Set expiry for pending invites (2 days from creation)
            if self.status == self.Status.PENDING and not self.expires_at:
                self.expires_at = timezone.now() + timedelta(days=2)

            self.clean()
            return super().save(*args, **kwargs)

    def is_invite_expired(self):
        """Check if the pending invite has expired."""
        if self.status != self.Status.PENDING or not self.expires_at:
            return False
        return timezone.now() > self.expires_at

    @classmethod
    def live_for_user(cls, user):
        """Return the live (non-ended) couple for a user, or None."""
        return (
            cls.objects.filter(
                models.Q(user_a=user) | models.Q(user_b=user),
                ended_at__isnull=True,
            )
            .select_related("user_a", "user_b", "invited_by")
            .first()
        )

    def other_user(self, user):
        """Return the partner of the given user in this couple."""
        return self.user_b if self.user_a == user else self.user_a

    def unlink_timestamp_for(self, user):
        """Return the unlink request timestamp for the given user."""
        return self.unlink_requested_by_a_at if self.user_a == user else self.unlink_requested_by_b_at

    def set_unlink_for(self, user, value):
        """Set the unlink request timestamp for the given user."""
        if self.user_a == user:
            self.unlink_requested_by_a_at = value
        else:
            self.unlink_requested_by_b_at = value


