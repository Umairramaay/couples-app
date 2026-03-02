"""
Tests for plans app - goals and plans management
"""
from django.test import TestCase
from django.contrib.auth import get_user_model
from couples.models import Couple

User = get_user_model()


class PlansAppTests(TestCase):
    """Test the plans app"""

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
        self.couple = Couple.objects.create(
            user_a=self.user_a,
            user_b=self.user_b,
            invited_by=self.user_a,
            status=Couple.Status.ACTIVE,
        )

    def test_plans_app_exists(self):
        """Test that plans app is properly configured"""
        from django.apps import apps
        self.assertTrue(apps.is_installed('plans'))

    def test_plans_models_exist(self):
        """Test that plans models can be imported"""
        # This verifies the app is properly set up
        from plans import models
        self.assertTrue(hasattr(models, '__name__'))
