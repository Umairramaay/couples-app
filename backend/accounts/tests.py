"""
Tests for accounts app - user management and authentication
"""
from django.test import TestCase
from django.contrib.auth import get_user_model

User = get_user_model()


class UserModelTests(TestCase):
    """Test the custom User model"""

    def setUp(self):
        """Set up test fixtures"""
        self.user_data = {
            'username': 'testuser',
            'email': 'test@example.com',
            'password': 'testpass123',
            'first_name': 'Test',
            'last_name': 'User',
        }

    def test_create_user(self):
        """Test creating a regular user"""
        user = User.objects.create_user(**self.user_data)
        self.assertEqual(user.username, self.user_data['username'])
        self.assertEqual(user.email, self.user_data['email'])
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

    def test_create_superuser(self):
        """Test creating a superuser"""
        superuser = User.objects.create_superuser(
            username='admin',
            email='admin@example.com',
            password='adminpass123',
        )
        self.assertTrue(superuser.is_staff)
        self.assertTrue(superuser.is_superuser)

    def test_user_unique_email(self):
        """Test that email must be unique"""
        User.objects.create_user(**self.user_data)
        duplicate_user = self.user_data.copy()
        duplicate_user['username'] = 'anotheruser'
        
        with self.assertRaises(Exception):
            User.objects.create_user(**duplicate_user)

    def test_user_string_representation(self):
        """Test User __str__ method"""
        user = User.objects.create_user(**self.user_data)
        self.assertEqual(str(user), self.user_data['username'])

    def test_user_has_required_fields(self):
        """Test that User has required fields"""
        user = User.objects.create_user(**self.user_data)
        self.assertTrue(hasattr(user, 'username'))
        self.assertTrue(hasattr(user, 'email'))
        self.assertTrue(hasattr(user, 'first_name'))
        self.assertTrue(hasattr(user, 'last_name'))
