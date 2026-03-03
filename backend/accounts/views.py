from django.http import JsonResponse
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import RegisterSerializer, UserSerializer
from .phone_validators import PHONE_FORMATS


def health(request):
    return JsonResponse({"ok": True})


class CountryCodesView(APIView):
    """API endpoint to get all supported country codes and their formats."""
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        """Return list of supported country codes with format information."""
        country_codes = []
        for code, info in PHONE_FORMATS.items():
            country_codes.append({
                "code": code,
                "countries": info["countries"],
                "description": info["description"],
                "example": info["example"],
            })
        return Response({
            "count": len(country_codes),
            "country_codes": sorted(country_codes, key=lambda x: x["code"])
        }, status=status.HTTP_200_OK)


class RegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []  # optional but clean

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "user": UserSerializer(user).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            },
            status=status.HTTP_201_CREATED,
        )


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)
