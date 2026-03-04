from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'wishlist', views.WishlistItemViewSet, basename='wishlist-item')
router.register(r'planned-dates', views.PlannedDateViewSet, basename='planned-date')

urlpatterns = [
    path('', include(router.urls)),
]
