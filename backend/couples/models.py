from django.conf import settings
from django.db import models, transaction
from django.db.models import Q
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.utils import timezone
from datetime import timedelta
import uuid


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


class Letter(models.Model):
    """
    Love letters between partners with romantic metadata.
    Supports one-time messages, recurring letters, and scheduled delivery.
    """

    class DeliveryMode(models.TextChoices):
        ONE_TIME = "one_time", "One Time (Auto-archive after reading)"
        ALWAYS = "always", "Always (Recurring in couple archive)"

    class Mood(models.TextChoices):
        ROMANTIC = "romantic", "Romantic"
        PLAYFUL = "playful", "Playful"
        SINCERE = "sincere", "Sincere"
        APOLOGETIC = "apologetic", "Apologetic"
        GRATEFUL = "grateful", "Grateful"
        ADVENTUROUS = "adventurous", "Adventurous"
        VULNERABLE = "vulnerable", "Vulnerable"
        HUMOROUS = "humorous", "Humorous"

    class Tone(models.TextChoices):
        LIGHT_HEARTED = "light_hearted", "Light-hearted"
        SERIOUS = "serious", "Serious"
        POETIC = "poetic", "Poetic"
        CASUAL = "casual", "Casual"
        FORMAL = "formal", "Formal"

    class FontStyle(models.TextChoices):
        CURSIVE = "cursive", "Cursive"
        HANDWRITTEN = "handwritten", "Handwritten"
        TYPEWRITER = "typewriter", "Typewriter"
        ELEGANT = "elegant", "Elegant"
        MODERN = "modern", "Modern"

    class ColorTheme(models.TextChoices):
        ROMANTIC_RED = "romantic_red", "Romantic Red"
        SOFT_PINK = "soft_pink", "Soft Pink"
        SUNSET_ORANGE = "sunset_orange", "Sunset Orange"
        MIDNIGHT_BLUE = "midnight_blue", "Midnight Blue"
        GOLDEN = "golden", "Golden"
        LAVENDER = "lavender", "Lavender"
        OCEAN_BLUE = "ocean_blue", "Ocean Blue"
        EMERALD_GREEN = "emerald_green", "Emerald Green"

    class RevealEmotion(models.TextChoices):
        I_LOVE_YOU = "i_love_you", "I Love You ❤️"
        I_MISS_YOU = "i_miss_you", "I Miss You 💭"
        THINKING_OF_YOU = "thinking_of_you", "Thinking of You 💭"
        I_APPRECIATE_YOU = "i_appreciate_you", "I Appreciate You 🙏"
        I_NEED_YOU = "i_need_you", "I Need You 🤍"
        I_AM_SORRY = "i_am_sorry", "I Am Sorry 💔"
        LETS_RECONNECT = "lets_reconnect", "Let's Reconnect 🔄"
        CUSTOM = "custom", "Custom Message"

    # Primary key
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # Core relationship
    sender = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='letters_sent'
    )
    recipient = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='letters_received'
    )
    couple = models.ForeignKey(
        Couple,
        on_delete=models.CASCADE,
        related_name='letters'
    )

    # Content
    subject = models.CharField(max_length=255, blank=True, null=True)
    content = models.TextField()

    # Custom nickname for recipient in this letter (e.g., "my girl", "love")
    recipient_display_name = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        help_text="Custom name to refer to recipient (e.g., 'my girl'). If blank, defaults to their first name or username"
    )

    # Delivery settings
    delivery_mode = models.CharField(
        max_length=20,
        choices=DeliveryMode.choices,
        default=DeliveryMode.ALWAYS
    )
    scheduled_for = models.DateTimeField(null=True, blank=True, help_text="Leave blank to send now")

    # Romantic metadata
    mood = models.CharField(
        max_length=20,
        choices=Mood.choices,
        default=Mood.SINCERE
    )
    tone = models.CharField(
        max_length=20,
        choices=Tone.choices,
        default=Tone.CASUAL
    )
    font_style = models.CharField(
        max_length=20,
        choices=FontStyle.choices,
        default=FontStyle.ELEGANT
    )
    color_theme = models.CharField(
        max_length=20,
        choices=ColorTheme.choices,
        default=ColorTheme.ROMANTIC_RED
    )
    emoji = models.CharField(max_length=10, blank=True, null=True, help_text="Choose an emoji to personalize the letter")
    reveal_emotion = models.CharField(
        max_length=30,
        choices=RevealEmotion.choices,
        default=RevealEmotion.CUSTOM
    )
    is_anonymous = models.BooleanField(default=False, help_text="Don't show sender name (surprise message)")

    # Read status
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)

    # Archive status (different for sender and recipient based on mode)
    is_archived_by_sender = models.BooleanField(default=False)
    is_archived_by_recipient = models.BooleanField(default=False)

    # Timestamps
    sent_at = models.DateTimeField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-sent_at']
        indexes = [
            models.Index(
                fields=['recipient', 'is_read'],
                condition=models.Q(is_read=False),
                name='idx_letter_unread'
            ),
            models.Index(
                fields=['couple', 'is_read'],
                name='idx_letter_couple_read'
            ),
            models.Index(
                fields=['recipient', 'delivery_mode'],
                name='idx_letter_delivery_mode'
            ),
            models.Index(fields=['scheduled_for'], name='idx_letter_scheduled'),
        ]

    def clean(self):
        """Validate letter logic."""
        # Sender and recipient must be different
        if self.sender_id == self.recipient_id:
            raise ValidationError("You cannot send a letter to yourself.")

        # Sender and recipient must be in the same couple
        if self.couple:
            if not (
                (self.couple.user_a == self.sender and self.couple.user_b == self.recipient) or
                (self.couple.user_b == self.sender and self.couple.user_a == self.recipient)
            ):
                raise ValidationError("Sender and recipient must be in the same couple.")

    def save(self, *args, **kwargs):
        self.clean()

        # For one-time letters, auto-archive on sender side
        if self.delivery_mode == self.DeliveryMode.ONE_TIME:
            self.is_archived_by_sender = True
        # For always letters, no auto-archive (stays in couple archive permanently)
        else:
            self.is_archived_by_sender = False
            self.is_archived_by_recipient = False

        super().save(*args, **kwargs)

    def mark_as_read(self):
        """Mark letter as read and optionally archive."""
        self.is_read = True
        self.read_at = timezone.now()

        # For one-time letters, auto-archive on recipient side after reading
        if self.delivery_mode == self.DeliveryMode.ONE_TIME:
            self.is_archived_by_recipient = True
        # For always letters, they stay visible in couple archive
        # so we don't archive them

        self.save()

    def __str__(self):
        return f"Letter from {self.sender.username} to {self.recipient.username} - {self.mood}"
