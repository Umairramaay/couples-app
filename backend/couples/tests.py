"""
Tests for couples app - couple relationships
"""
from django.test import TestCase
from django.contrib.auth import get_user_model
from couples.models import Couple

User = get_user_model()


class CoupleModelTests(TestCase):
    """Test the Couple model"""

    def setUp(self):
        """Set up test fixtures"""
        self.user_a = User.objects.create_user(
            username='userA',
            email='usera@example.com',
            password='testpass123',
        )
        self.user_b = User.objects.create_user(
            username='userB',
            email='userb@example.com',
            password='testpass123',
        )

    def test_create_couple_pending(self):
        """Test creating a pending couple relationship"""
        couple = Couple.objects.create(
            user_a=self.user_a,
            user_b=self.user_b,
            invited_by=self.user_a,
            status=Couple.Status.PENDING,
        )
        self.assertEqual(couple.user_a, self.user_a)
        self.assertEqual(couple.user_b, self.user_b)
        self.assertEqual(couple.status, Couple.Status.PENDING)
        self.assertEqual(couple.invited_by, self.user_a)

    def test_couple_status_choices(self):
        """Test that couple has valid status choices"""
        valid_statuses = [
            Couple.Status.PENDING,
            Couple.Status.ACTIVE,
            Couple.Status.UNLINK_PENDING,
            Couple.Status.ENDED,
        ]
        for i, status in enumerate(valid_statuses):
            user_c = User.objects.create_user(
                username=f'userC{i}',
                email=f'userc{i}@example.com',
                password='testpass123',
            )
            user_d = User.objects.create_user(
                username=f'userD{i}',
                email=f'userd{i}@example.com',
                password='testpass123',
            )
            couple = Couple.objects.create(
                user_a=user_c,
                user_b=user_d,
                invited_by=user_c,
                status=status,
            )
            self.assertEqual(couple.status, status)

    def test_couple_related_queries(self):
        """Test related name queries for couples"""
        couple = Couple.objects.create(
            user_a=self.user_a,
            user_b=self.user_b,
            invited_by=self.user_a,
            status=Couple.Status.ACTIVE,
        )
        
        # Test reverse relations
        self.assertIn(couple, self.user_a.couples_as_a.all())
        self.assertIn(couple, self.user_b.couples_as_b.all())
