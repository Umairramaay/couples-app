from rest_framework import status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet, ReadOnlyModelViewSet
from rest_framework.pagination import LimitOffsetPagination
from django.db.models import Q, Count

from .models import WishlistItem, PlannedDate, ActivityCategory, ActivityCatalog, ActivityTag
from .serializers import (
    WishlistItemSerializer, PlannedDateSerializer,
    DiscoverActivitySerializer,
)
from couples.models import Couple


# ============================================
# PLANS VIEWSETS
# ============================================

class WishlistItemViewSet(ModelViewSet):
    """CRUD for personal and shared wishlist items."""
    permission_classes = [IsAuthenticated]
    serializer_class = WishlistItemSerializer

    def get_queryset(self):
        user = self.request.user
        personal_items = WishlistItem.objects.filter(scope='user', user=user)
        couple = Couple.live_for_user(user)
        couple_items = (
            WishlistItem.objects.filter(scope='couple', couple=couple)
            if couple else WishlistItem.objects.none()
        )
        return personal_items | couple_items

    def perform_create(self, serializer):
        user = self.request.user
        extra = {'created_by': user}

        # Auto-fill title/description from catalog when not provided
        catalog = serializer.validated_data.get('activity_catalog')
        if catalog:
            if not serializer.validated_data.get('title'):
                extra['title'] = catalog.title
            if catalog.description_short and not serializer.validated_data.get('description'):
                extra['description'] = catalog.description_short

        if serializer.validated_data.get('scope') == 'user' and not serializer.validated_data.get('user'):
            extra['user'] = user

        serializer.save(**extra)

    @action(detail=False, methods=['get'])
    def personal(self, request):
        items = WishlistItem.objects.filter(scope='user', user=request.user)
        serializer = self.get_serializer(items, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def couple(self, request):
        couple = Couple.live_for_user(request.user)
        if not couple:
            return Response({'detail': 'No active couple'}, status=status.HTTP_404_NOT_FOUND)
        items = WishlistItem.objects.filter(scope='couple', couple=couple)
        serializer = self.get_serializer(items, many=True)
        return Response(serializer.data)

    def destroy(self, request, *args, **kwargs):
        pk = kwargs.get('pk')
        try:
            item = WishlistItem.objects.get(pk=pk)
        except WishlistItem.DoesNotExist:
            return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

        if item.scope == 'user' and item.user != request.user:
            return Response({'detail': 'You cannot delete this item'}, status=status.HTTP_403_FORBIDDEN)

        if item.scope == 'couple':
            couple = Couple.live_for_user(request.user)
            if not couple or item.couple != couple:
                return Response({'detail': 'You cannot delete this item'}, status=status.HTTP_403_FORBIDDEN)

        return super().destroy(request, *args, **kwargs)


class PlannedDateViewSet(ModelViewSet):
    """CRUD for personal and couple planned dates."""
    permission_classes = [IsAuthenticated]
    serializer_class = PlannedDateSerializer

    def get_queryset(self):
        user = self.request.user
        personal_dates = PlannedDate.objects.filter(scope='user', user=user)
        couple = Couple.live_for_user(user)
        couple_dates = (
            PlannedDate.objects.filter(scope='couple', couple=couple)
            if couple else PlannedDate.objects.none()
        )
        return personal_dates | couple_dates

    def perform_create(self, serializer):
        user = self.request.user
        extra = {'created_by': user}

        # When creating from a catalog activity, default location to area if not set
        catalog = serializer.validated_data.get('activity_catalog')
        if catalog and not serializer.validated_data.get('location'):
            extra['location'] = catalog.area

        if serializer.validated_data.get('scope') == 'user' and not serializer.validated_data.get('user'):
            extra['user'] = user

        serializer.save(**extra)

    @action(detail=False, methods=['get'])
    def current(self, request):
        user = request.user
        personal_date = PlannedDate.objects.filter(scope='user', user=user, status='planned').first()
        if personal_date:
            return Response(self.get_serializer(personal_date).data)

        couple = Couple.live_for_user(user)
        if couple:
            couple_date = PlannedDate.objects.filter(scope='couple', couple=couple, status='planned').first()
            if couple_date:
                return Response(self.get_serializer(couple_date).data)

        return Response({'detail': 'No planned date'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['get'])
    def personal(self, request):
        dates = PlannedDate.objects.filter(scope='user', user=request.user)
        return Response(self.get_serializer(dates, many=True).data)

    @action(detail=False, methods=['get'])
    def couple(self, request):
        couple = Couple.live_for_user(request.user)
        if not couple:
            return Response({'detail': 'No active couple'}, status=status.HTTP_404_NOT_FOUND)
        dates = PlannedDate.objects.filter(scope='couple', couple=couple)
        return Response(self.get_serializer(dates, many=True).data)

    def destroy(self, request, *args, **kwargs):
        pk = kwargs.get('pk')
        try:
            date = PlannedDate.objects.get(pk=pk)
        except PlannedDate.DoesNotExist:
            return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

        if date.scope == 'user' and date.user != request.user:
            return Response({'detail': 'You cannot delete this date'}, status=status.HTTP_403_FORBIDDEN)

        if date.scope == 'couple':
            couple = Couple.live_for_user(request.user)
            if not couple or date.couple != couple:
                return Response({'detail': 'You cannot delete this date'}, status=status.HTTP_403_FORBIDDEN)

        return super().destroy(request, *args, **kwargs)


# ============================================
# DISCOVER VIEWSET + VIEWS
# ============================================

PRICE_TO_BUDGET = {
    'Free': 'free',
    '€':    'low',
    '€€':   'medium',
    '€€€':  'high',
    'Luxury': 'luxury',
}

TIME_TO_CODE = {
    'Morning':    'morning',
    'Afternoon':  'afternoon',
    'Evening':    'evening',
    'Flexible':   'flexible',
    'Late night': 'evening',
}


class DiscoverPagination(LimitOffsetPagination):
    default_limit = 24
    max_limit = 60


class ActivityCatalogViewSet(ReadOnlyModelViewSet):
    """Read-only catalog browse. Mounted at /api/discover/activities/."""
    permission_classes = [IsAuthenticated]
    serializer_class = DiscoverActivitySerializer
    pagination_class = DiscoverPagination

    def get_queryset(self):
        qs = (ActivityCatalog.objects
              .filter(is_active=True)
              .select_related('category', 'activity_type')
              .prefetch_related('tags'))

        params = self.request.query_params

        q = params.get('q')
        if q:
            qs = qs.filter(
                Q(title__icontains=q) |
                Q(area__icontains=q) |
                Q(description_short__icontains=q) |
                Q(tags__name__icontains=q)
            ).distinct()

        category = params.get('category')
        if category:
            qs = qs.filter(category__code=category)

        areas = params.getlist('area')
        if areas:
            qs = qs.filter(area__in=areas)

        tags = params.getlist('tag')
        if tags:
            qs = qs.filter(tags__name__in=tags).distinct()

        price_params = params.getlist('price')
        if price_params:
            budget_levels = [PRICE_TO_BUDGET[p] for p in price_params if p in PRICE_TO_BUDGET]
            if budget_levels:
                qs = qs.filter(budget_level__in=budget_levels)

        time_params = params.getlist('time')
        if time_params:
            time_codes = [TIME_TO_CODE[t] for t in time_params if t in TIME_TO_CODE]
            if time_codes:
                qs = qs.filter(time_of_day__in=time_codes)

        city = params.get('city', 'Lisbon')
        qs = qs.filter(city=city)

        ordering = params.get('ordering', 'id')
        valid_orderings = {'id', '-id', 'title', '-title', 'created_at', '-created_at'}
        if ordering in valid_orderings:
            qs = qs.order_by(ordering)

        return qs

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        user = self.request.user
        couple = Couple.live_for_user(user)
        wish_q = Q(scope='user', user=user)
        if couple:
            wish_q |= Q(scope='couple', couple=couple)
        ctx['saved_scope_map'] = {
            str(item.activity_catalog_id): item.scope
            for item in WishlistItem.objects.filter(wish_q, activity_catalog__isnull=False)
                                            .only('activity_catalog_id', 'scope')
        }
        return ctx


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def activity_categories(request):
    categories = (ActivityCategory.objects
                  .filter(is_active=True)
                  .annotate(count=Count('activities', filter=Q(activities__is_active=True)))
                  .order_by('sort_order', 'name'))
    return Response([{'slug': c.code, 'label': c.name, 'count': c.count} for c in categories])


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def activity_areas(request):
    city = request.query_params.get('city', 'Lisbon')
    areas = (ActivityCatalog.objects
             .filter(is_active=True, city=city)
             .values_list('area', flat=True)
             .distinct()
             .order_by('area'))
    return Response(list(areas))


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def activity_tags(request):
    tags = (ActivityTag.objects
            .filter(is_active=True, activities__is_active=True)
            .values_list('name', flat=True)
            .distinct()
            .order_by('name'))
    return Response([{'label': t} for t in tags])
