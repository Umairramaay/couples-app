from rest_framework import serializers

from accounts.serializers import UserSerializer
from .models import Couple, Letter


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


class LetterListSerializer(serializers.ModelSerializer):
    """For listing letters (pop-ups and archives)"""
    sender_name = serializers.CharField(source='sender.username', read_only=True)
    sender_first_name = serializers.CharField(source='sender.first_name', read_only=True)
    recipient_first_name = serializers.CharField(source='recipient.first_name', read_only=True)
    recipient_display_name = serializers.SerializerMethodField()

    class Meta:
        model = Letter
        fields = (
            'id', 'sender', 'sender_name', 'sender_first_name',
            'recipient', 'recipient_first_name', 'recipient_display_name',
            'subject', 'content', 'mood', 'tone', 'emoji', 'reveal_emotion',
            'color_theme', 'font_style', 'is_anonymous', 'is_read',
            'delivery_mode', 'sent_at', 'read_at', 'created_at'
        )
        read_only_fields = ('id', 'sent_at', 'read_at', 'created_at')

    def get_recipient_display_name(self, obj):
        """Return custom nickname if set, otherwise first_name, otherwise username"""
        if obj.recipient_display_name:
            return obj.recipient_display_name
        if obj.recipient.first_name:
            return obj.recipient.first_name
        return obj.recipient.username


class LetterDetailSerializer(serializers.ModelSerializer):
    """For reading full letter content"""
    sender_name = serializers.CharField(source='sender.username', read_only=True)
    sender_first_name = serializers.CharField(source='sender.first_name', read_only=True)
    recipient_display_name = serializers.SerializerMethodField()
    is_anonymous_letter = serializers.SerializerMethodField()

    class Meta:
        model = Letter
        fields = (
            'id', 'sender', 'sender_name', 'sender_first_name', 'is_anonymous',
            'is_anonymous_letter', 'recipient', 'recipient_display_name', 'couple',
            'subject', 'content', 'mood', 'tone', 'emoji', 'reveal_emotion',
            'color_theme', 'font_style', 'is_read', 'read_at',
            'delivery_mode', 'scheduled_for', 'sent_at', 'created_at', 'updated_at'
        )
        read_only_fields = ('id', 'sent_at', 'read_at', 'created_at', 'updated_at')

    def get_recipient_display_name(self, obj):
        """Return custom nickname if set, otherwise first_name, otherwise username"""
        if obj.recipient_display_name:
            return obj.recipient_display_name
        if obj.recipient.first_name:
            return obj.recipient.first_name
        return obj.recipient.username

    def get_is_anonymous_letter(self, obj):
        """Return sender info only if not anonymous"""
        return obj.is_anonymous


class LetterCreateSerializer(serializers.ModelSerializer):
    """For creating new letters"""
    class Meta:
        model = Letter
        fields = (
            'recipient', 'couple', 'subject', 'content', 'recipient_display_name',
            'delivery_mode', 'scheduled_for', 'mood', 'tone', 'font_style', 'color_theme',
            'emoji', 'reveal_emotion', 'is_anonymous'
        )

    def validate(self, data):
        """Ensure sender and recipient are in the couple"""
        request = self.context.get('request')
        if not request:
            raise serializers.ValidationError("Request context required")

        sender = request.user
        recipient = data.get('recipient')
        couple = data.get('couple')

        # Validate recipient exists and is not the sender
        if not recipient:
            raise serializers.ValidationError({
                "recipient": "Recipient is required"
            })

        if sender == recipient:
            raise serializers.ValidationError({
                "recipient": "You cannot send a letter to yourself"
            })

        # Validate couple exists
        if not couple:
            raise serializers.ValidationError({
                "couple": "Couple is required"
            })

        # Check sender is in the couple
        if sender not in (couple.user_a, couple.user_b):
            raise serializers.ValidationError({
                "couple": f"You are not a member of this couple"
            })

        # Check recipient is in the couple
        if recipient not in (couple.user_a, couple.user_b):
            raise serializers.ValidationError({
                "recipient": f"Recipient {recipient.username} is not in the specified couple"
            })

        # Check they are partners (both in same couple)
        if not (
            (couple.user_a == sender and couple.user_b == recipient) or
            (couple.user_b == sender and couple.user_a == recipient)
        ):
            raise serializers.ValidationError({
                "non_field_errors": "You and the recipient must be partners in the couple. Check that both users are members."
            })

        return data

    def create(self, validated_data):
        """Add sender from request"""
        validated_data['sender'] = self.context['request'].user
        return super().create(validated_data)

