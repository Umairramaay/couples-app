from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet
from rest_framework.decorators import action
from django.db.models import Q

from .models import Couple, Letter
from .serializers import (
    CoupleSerializer,
    LetterListSerializer, LetterDetailSerializer, LetterCreateSerializer
)

User = get_user_model()


class MyCoupleView(APIView):
    """GET /api/couples/me/ — return the caller's current live couple."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        couple = Couple.live_for_user(request.user)
        if not couple:
            return Response({"detail": "You are not in a couple."}, status=status.HTTP_404_NOT_FOUND)
        return Response(CoupleSerializer(couple).data)


class InviteView(APIView):
    """
    POST   — send a couple invite to another user by email or username.
    DELETE — cancel invite (inviter) or decline it (invited partner).
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        partner_email = request.data.get("partner_email", "").strip()
        partner_username = request.data.get("partner_username", "").strip()

        if not partner_email and not partner_username:
            return Response(
                {"detail": "Either partner_email or partner_username is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Prevent self-invite
        if partner_username == request.user.username or partner_email == request.user.email:
            return Response(
                {"detail": "You cannot invite yourself."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Find partner by email or username
        try:
            if partner_email:
                partner = User.objects.get(email=partner_email)
            else:
                partner = User.objects.get(username=partner_username)
        except User.DoesNotExist:
            return Response(
                {"detail": "User not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        try:
            with transaction.atomic():
                couple = Couple.objects.create(
                    user_a=request.user,
                    user_b=partner,
                    invited_by=request.user,
                )
        except IntegrityError:
            # Partial unique constraint fired — one of the users is already in a live couple
            if Couple.live_for_user(request.user):
                return Response(
                    {"detail": "You are already in a couple."},
                    status=status.HTTP_409_CONFLICT
                )
            return Response(
                {"detail": "That user is already in a couple."},
                status=status.HTTP_409_CONFLICT
            )

        return Response(CoupleSerializer(couple).data, status=status.HTTP_201_CREATED)

    def delete(self, request):
        couple = Couple.live_for_user(request.user)

        if not couple or couple.status != Couple.Status.PENDING:
            return Response({"detail": "No pending invite to cancel or decline."}, status=status.HTTP_400_BAD_REQUEST)

        if request.user not in (couple.user_a, couple.user_b):
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)

        couple.status = Couple.Status.ENDED
        couple.ended_at = timezone.now()
        couple.save(update_fields=["status", "ended_at"])
        return Response(status=status.HTTP_204_NO_CONTENT)


class AcceptInviteView(APIView):
    """POST /api/couples/accept/ — accept a pending invite (invited partner only)."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        couple = Couple.live_for_user(request.user)

        if not couple or couple.status != Couple.Status.PENDING:
            return Response({"detail": "No pending invite to accept."}, status=status.HTTP_400_BAD_REQUEST)

        if couple.user_b != request.user:
            return Response({"detail": "Only the invited partner can accept."}, status=status.HTTP_403_FORBIDDEN)

        # Check if invite has expired
        if couple.is_invite_expired():
            couple.status = Couple.Status.ENDED
            couple.ended_at = timezone.now()
            couple.save(update_fields=["status", "ended_at"])
            return Response(
                {"detail": "This invite has expired (2 days). Please ask them to send a new invite."},
                status=status.HTTP_410_GONE
            )

        couple.status = Couple.Status.ACTIVE
        couple.accepted_at = timezone.now()
        couple.save(update_fields=["status", "accepted_at"])
        return Response(CoupleSerializer(couple).data)


class PendingInvitesView(APIView):
    """GET /api/couples/pending-invites/ — get all pending invites for the current user."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Return pending invites sent to the current user."""
        pending_couples = Couple.objects.filter(
            user_b=request.user,
            status=Couple.Status.PENDING,
            ended_at__isnull=True,
        ).select_related("user_a", "user_b", "invited_by")

        invites = []
        for couple in pending_couples:
            is_expired = couple.is_invite_expired()

            # Auto-expire if needed
            if is_expired:
                couple.status = Couple.Status.ENDED
                couple.ended_at = timezone.now()
                couple.save(update_fields=["status", "ended_at"])
                continue

            invites.append({
                "id": couple.id,
                "from_user": {
                    "id": couple.user_a.id,
                    "username": couple.user_a.username,
                    "email": couple.user_a.email,
                },
                "created_at": couple.created_at,
                "expires_at": couple.expires_at,
            })

        return Response({
            "count": len(invites),
            "pending_invites": invites,
        }, status=status.HTTP_200_OK)


class UnlinkRequestView(APIView):
    """
    POST   — request to unlink. Both users must request to fully dissolve the couple.
    DELETE — cancel your own unlink request (returns couple to ACTIVE).
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        couple = Couple.live_for_user(request.user)

        if not couple or couple.status == Couple.Status.PENDING:
            return Response({"detail": "You are not in an active couple."}, status=status.HTTP_400_BAD_REQUEST)

        if couple.unlink_timestamp_for(request.user) is not None:
            return Response({"detail": "You have already requested to unlink."}, status=status.HTTP_400_BAD_REQUEST)

        now = timezone.now()
        couple.set_unlink_for(request.user, now)

        both_requested = (
            couple.unlink_requested_by_a_at is not None
            and couple.unlink_requested_by_b_at is not None
        )

        if both_requested:
            couple.status = Couple.Status.ENDED
            couple.ended_at = now
            couple.save(update_fields=[
                "unlink_requested_by_a_at",
                "unlink_requested_by_b_at",
                "status",
                "ended_at",
            ])
            return Response({"detail": "Couple dissolved. Both users are now free."}, status=status.HTTP_200_OK)

        couple.status = Couple.Status.UNLINK_PENDING
        couple.save(update_fields=[
            "unlink_requested_by_a_at",
            "unlink_requested_by_b_at",
            "status",
        ])
        return Response(CoupleSerializer(couple).data)

    def delete(self, request):
        couple = Couple.live_for_user(request.user)

        if not couple or couple.status != Couple.Status.UNLINK_PENDING:
            return Response({"detail": "No unlink request to cancel."}, status=status.HTTP_400_BAD_REQUEST)

        if couple.unlink_timestamp_for(request.user) is None:
            return Response({"detail": "You have not requested to unlink."}, status=status.HTTP_400_BAD_REQUEST)

        couple.set_unlink_for(request.user, None)
        couple.status = Couple.Status.ACTIVE
        couple.save(update_fields=[
            "unlink_requested_by_a_at",
            "unlink_requested_by_b_at",
            "status",
        ])
        return Response(CoupleSerializer(couple).data)


class LetterViewSet(ModelViewSet):
    """
    ViewSet for Letter.
    Allows sending, receiving, and managing love letters between couple members.
    """
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        """Use different serializers based on action."""
        if self.action == 'create':
            return LetterCreateSerializer
        elif self.action == 'retrieve':
            return LetterDetailSerializer
        return LetterListSerializer

    def get_queryset(self):
        """Return only always-delivery letters (archive). One-time letters are excluded — they surface only via unread_popups."""
        user = self.request.user
        return Letter.objects.filter(
            Q(sender=user) | Q(recipient=user),
            delivery_mode=Letter.DeliveryMode.ALWAYS,
        ).select_related(
            'sender', 'recipient', 'couple'
        )

    def perform_create(self, serializer):
        """Letter sender is set from request user via serializer."""
        serializer.save()

    @action(detail=False, methods=['get'])
    def unread_popups(self, request):
        """
        Get unread letters (pop-ups for recipient).
        These are letters addressed to the user that haven't been read yet.
        """
        unread_letters = Letter.objects.filter(
            recipient=request.user,
            is_read=False
        ).select_related('sender', 'recipient', 'couple')

        serializer = LetterListSerializer(unread_letters, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def sent_one_time(self, request):
        """
        Get one-time letters sent by user.
        These are letters sent in one_time delivery mode.
        """
        letters = Letter.objects.filter(
            sender=request.user,
            delivery_mode=Letter.DeliveryMode.ONE_TIME
        ).select_related('sender', 'recipient', 'couple')

        serializer = LetterListSerializer(letters, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def couple_archive(self, request):
        """
        Get couple's letter archive (always delivery mode).
        These are letters between user's couple with delivery_mode=always.
        """
        couple = Couple.live_for_user(request.user)
        if not couple:
            return Response(
                {"detail": "No active couple"},
                status=status.HTTP_404_NOT_FOUND
            )

        letters = Letter.objects.filter(
            couple=couple,
            delivery_mode=Letter.DeliveryMode.ALWAYS
        ).select_related('sender', 'recipient', 'couple')

        serializer = LetterListSerializer(letters, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def mark_as_read(self, request, pk=None):
        """Mark a letter as read. Only recipient can mark it as read."""
        try:
            letter = Letter.objects.get(pk=pk)
        except Letter.DoesNotExist:
            return Response(
                {"detail": "Not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        # Only recipient can mark as read
        if letter.recipient != request.user:
            return Response(
                {"detail": "Only recipient can mark as read"},
                status=status.HTTP_403_FORBIDDEN
            )

        letter.mark_as_read()
        serializer = LetterDetailSerializer(letter)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def archive(self, request, pk=None):
        """Archive a letter for the current user."""
        try:
            letter = Letter.objects.get(pk=pk)
        except Letter.DoesNotExist:
            return Response(
                {"detail": "Not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        # Check if user is sender or recipient
        if request.user == letter.sender:
            letter.is_archived_by_sender = True
        elif request.user == letter.recipient:
            letter.is_archived_by_recipient = True
        else:
            return Response(
                {"detail": "You cannot archive this letter"},
                status=status.HTTP_403_FORBIDDEN
            )

        letter.save()
        serializer = LetterDetailSerializer(letter)
        return Response(serializer.data)
