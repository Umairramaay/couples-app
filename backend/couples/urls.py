from django.urls import path

from . import views

urlpatterns = [
    path("me/", views.MyCoupleView.as_view(), name="couple-me"),
    path("invite/", views.InviteView.as_view(), name="couple-invite"),
    path("accept/", views.AcceptInviteView.as_view(), name="couple-accept"),
    path("unlink/", views.UnlinkRequestView.as_view(), name="couple-unlink"),
]
