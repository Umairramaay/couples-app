from django.contrib.auth import get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .phone_validators import validate_phone_format, get_valid_country_codes

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    authentication_classes = []  # optional, but avoids auth being attempted
    password = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True, min_length=8)
    country_code = serializers.CharField(max_length=5)
    phone_number = serializers.CharField(max_length=20)

    class Meta:
        model = User
        fields = ("id", "username", "email", "password", "password2", "country_code", "phone_number")

    def validate_country_code(self, value):
        """Validate that country code is in the supported list."""
        valid_codes = get_valid_country_codes()
        if value not in valid_codes:
            raise serializers.ValidationError(
                f"Country code '{value}' is not supported. "
                f"Valid codes: {', '.join(valid_codes)}"
            )
        return value

    def validate_phone_number(self, value):
        """Validate that phone number contains only digits."""
        if not value.isdigit():
            raise serializers.ValidationError(
                "Phone number must contain only digits."
            )
        return value

    def validate(self, data):
        """Validate password confirmation and phone number format."""
        password = data.get("password")
        password2 = data.pop("password2", None)
        
        # Validate passwords match
        if password and password2:
            if password != password2:
                raise serializers.ValidationError(
                    {"password2": "Passwords do not match."}
                )
        
        # Validate phone number format matches the country code
        country_code = data.get("country_code")
        phone_number = data.get("phone_number")
        
        if country_code and phone_number:
            try:
                validation_result = validate_phone_format(country_code, phone_number)
                if not validation_result["valid"]:
                    raise serializers.ValidationError(
                        {"phone_number": validation_result["error"]}
                    )
            except ValueError as e:
                raise serializers.ValidationError({"country_code": str(e)})
        
        return data

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserSerializer(serializers.ModelSerializer):
    full_phone_number = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ("id", "username", "email", "country_code", "phone_number", "full_phone_number", "date_joined")
        read_only_fields = ("id", "date_joined", "full_phone_number")

    def get_full_phone_number(self, obj):
        """Return the complete phone number with country code."""
        return f"{obj.country_code}{obj.phone_number}"
