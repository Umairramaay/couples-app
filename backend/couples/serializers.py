from rest_framework import serializers

from accounts.serializers import UserSerializer
from .models import Couple


class CoupleSerializer(serializers.ModelSerializer):
    user_a = UserSerializer(read_only=True)
    user_b = UserSerializer(read_only=True)
    invited_by = UserSerializer(read_only=True)

    class Meta:
        model = Couple
        fields = (
            "id",
            "user_a",
            "user_b",
            "status",
            "invited_by",
            "created_at",
            "expires_at",
            "accepted_at",
            "unlink_requested_by_a_at",
            "unlink_requested_by_b_at",
            "ended_at",
        )
