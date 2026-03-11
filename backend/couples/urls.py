from django.urls import path, include
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r'letters', views.LetterViewSet, basename='letter')

urlpatterns = [
    path("me/", views.MyCoupleView.as_view(), name="couple-me"),
    path("pending-invites/", views.PendingInvitesView.as_view(), name="couple-pending-invites"),
    path("invite/", views.InviteView.as_view(), name="couple-invite"),
    path("accept/", views.AcceptInviteView.as_view(), name="couple-accept"),
    path("unlink/", views.UnlinkRequestView.as_view(), name="couple-unlink"),
    path("", include(router.urls)),
]

