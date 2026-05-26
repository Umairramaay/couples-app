from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'activities', views.ActivityCatalogViewSet, basename='discover-activity')

urlpatterns = [
    path('', include(router.urls)),
    path('categories/', views.activity_categories, name='discover-categories'),
    path('areas/', views.activity_areas, name='discover-areas'),
    path('tags/', views.activity_tags, name='discover-tags'),
]
