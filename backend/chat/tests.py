"""
Tests for chat app - messaging and WebSocket communication
"""
from django.test import TestCase
from django.contrib.auth import get_user_model
from couples.models import Couple

User = get_user_model()


class ChatAppTests(TestCase):
    """Test the chat app"""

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

    def test_chat_app_exists(self):
        """Test that chat app is properly configured"""
        from django.apps import apps
        self.assertTrue(apps.is_installed('chat'))

    def test_chat_models_exist(self):
        """Test that chat models can be imported"""
        # This verifies the app is properly set up
        from chat import models
        self.assertTrue(hasattr(models, '__name__'))
