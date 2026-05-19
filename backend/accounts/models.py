from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.validators import RegexValidator


class User(AbstractUser):
    email = models.EmailField(unique=True)
    country_code = models.CharField(
        max_length=5,
        help_text="International country code (e.g., +1, +44, +91)",
    )
    phone_number = models.CharField(
        max_length=20,
        validators=[
            RegexValidator(
                regex=r"^\d+$",
                message="Phone number must contain only digits.",
                code="invalid_phone",
            )
        ],
        help_text="Phone number in local format without country code",
    )

    telegram_chat_id = models.CharField(max_length=50, blank=True, null=True)

    REQUIRED_FIELDS = ["email", "country_code", "phone_number"]

    def __str__(self):
        return self.username

    @property
    def full_phone_number(self):
        """Returns the complete phone number with country code."""
        return f"{self.country_code}{self.phone_number}"
