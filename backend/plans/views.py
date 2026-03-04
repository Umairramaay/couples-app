from rest_framework import status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet
from django.db.models import Q

from .models import WishlistItem, PlannedDate
from .serializers import WishlistItemSerializer, PlannedDateSerializer
from couples.models import Couple


class WishlistItemViewSet(ModelViewSet):
    """
    ViewSet for WishlistItem.
    Allows CRUD operations for personal and shared wishlist items.
    """
    permission_classes = [IsAuthenticated]
    serializer_class = WishlistItemSerializer
    
    def get_queryset(self):
        """Return wishlist items for current user (personal + couple)."""
        user = self.request.user
        
        # Get user's wishlist items
        personal_items = WishlistItem.objects.filter(
            scope='user',
            user=user
        )
        
        # Get couple's wishlist items if user has an active couple
        couple = Couple.live_for_user(user)
        couple_items = WishlistItem.objects.filter(
            scope='couple',
            couple=couple
        ) if couple else WishlistItem.objects.none()
        
        return personal_items | couple_items
    
    def perform_create(self, serializer):
        """Set created_by and auto-set user for personal items."""
        user = self.request.user
        # Auto-set user_id if scope is 'user' and not already set
        if serializer.validated_data.get('scope') == 'user' and not serializer.validated_data.get('user'):
            serializer.save(created_by=user, user=user)
        else:
            serializer.save(created_by=user)
    
    @action(detail=False, methods=['get'])
    def personal(self, request):
        """Get personal wishlist items only."""
        items = WishlistItem.objects.filter(
            scope='user',
            user=request.user
        )
        serializer = self.get_serializer(items, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def couple(self, request):
        """Get shared wishlist items (if user has active couple)."""
        couple = Couple.live_for_user(request.user)
        if not couple:
            return Response(
                {"detail": "No active couple"},
                status=status.HTTP_404_NOT_FOUND
            )
        
        items = WishlistItem.objects.filter(
            scope='couple',
            couple=couple
        )
        serializer = self.get_serializer(items, many=True)
        return Response(serializer.data)
    
    def destroy(self, request, *args, **kwargs):
        """Delete a wishlist item if user owns it."""
        # Get the item without queryset filtering to check ownership
        pk = kwargs.get('pk')
        try:
            item = WishlistItem.objects.get(pk=pk)
        except WishlistItem.DoesNotExist:
            return Response(
                {"detail": "Not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Check ownership
        if item.scope == 'user' and item.user != request.user:
            return Response(
                {"detail": "You cannot delete this item"},
                status=status.HTTP_403_FORBIDDEN
            )
        
        if item.scope == 'couple':
            couple = Couple.live_for_user(request.user)
            if not couple or item.couple != couple:
                return Response(
                    {"detail": "You cannot delete this item"},
                    status=status.HTTP_403_FORBIDDEN
                )
        
        return super().destroy(request, *args, **kwargs)


class PlannedDateViewSet(ModelViewSet):
    """
    ViewSet for PlannedDate.
    Allows CRUD operations for personal and couple planned dates.
    """
    permission_classes = [IsAuthenticated]
    serializer_class = PlannedDateSerializer
    
    def get_queryset(self):
        """Return planned dates for current user (personal + couple)."""
        user = self.request.user
        
        # Get user's planned dates
        personal_dates = PlannedDate.objects.filter(
            scope='user',
            user=user
        )
        
        # Get couple's planned dates if user has an active couple
        couple = Couple.live_for_user(user)
        couple_dates = PlannedDate.objects.filter(
            scope='couple',
            couple=couple
        ) if couple else PlannedDate.objects.none()
        
        return personal_dates | couple_dates
    
    def perform_create(self, serializer):
        """Set created_by and auto-set user for personal dates."""
        user = self.request.user
        # Auto-set user_id if scope is 'user' and not already set
        if serializer.validated_data.get('scope') == 'user' and not serializer.validated_data.get('user'):
            # Check unique constraint before saving
            status = serializer.validated_data.get('status')
            if status == 'planned':
                existing = PlannedDate.objects.filter(
                    scope='user',
                    user=user,
                    status='planned'
                ).exists()
                if existing:
                    from rest_framework.exceptions import ValidationError
                    raise ValidationError(
                        "Only one planned date per user allowed. Please complete or cancel the existing planned date first."
                    )
            serializer.save(created_by=user, user=user)
        else:
            serializer.save(created_by=user)
    
    @action(detail=False, methods=['get'])
    def current(self, request):
        """Get current (active) planned date for user."""
        user = request.user
        
        # Get user's current planned date
        personal_date = PlannedDate.objects.filter(
            scope='user',
            user=user,
            status='planned'
        ).first()
        
        if personal_date:
            serializer = self.get_serializer(personal_date)
            return Response(serializer.data)
        
        # Get couple's current planned date if user has active couple
        couple = Couple.live_for_user(user)
        if couple:
            couple_date = PlannedDate.objects.filter(
                scope='couple',
                couple=couple,
                status='planned'
            ).first()
            
            if couple_date:
                serializer = self.get_serializer(couple_date)
                return Response(serializer.data)
        
        return Response(
            {"detail": "No planned date"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    @action(detail=False, methods=['get'])
    def personal(self, request):
        """Get personal planned dates only."""
        dates = PlannedDate.objects.filter(
            scope='user',
            user=request.user
        )
        serializer = self.get_serializer(dates, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def couple(self, request):
        """Get couple planned dates (if user has active couple)."""
        couple = Couple.live_for_user(request.user)
        if not couple:
            return Response(
                {"detail": "No active couple"},
                status=status.HTTP_404_NOT_FOUND
            )
        
        dates = PlannedDate.objects.filter(
            scope='couple',
            couple=couple
        )
        serializer = self.get_serializer(dates, many=True)
        return Response(serializer.data)
    
    def destroy(self, request, *args, **kwargs):
        """Delete a planned date if user owns it."""
        # Get the item without queryset filtering to check ownership
        pk = kwargs.get('pk')
        try:
            date = PlannedDate.objects.get(pk=pk)
        except PlannedDate.DoesNotExist:
            return Response(
                {"detail": "Not found"},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Check ownership
        if date.scope == 'user' and date.user != request.user:
            return Response(
                {"detail": "You cannot delete this date"},
                status=status.HTTP_403_FORBIDDEN
            )
        
        if date.scope == 'couple':
            couple = Couple.live_for_user(request.user)
            if not couple or date.couple != couple:
                return Response(
                    {"detail": "You cannot delete this date"},
                    status=status.HTTP_403_FORBIDDEN
                )
        
        return super().destroy(request, *args, **kwargs)

