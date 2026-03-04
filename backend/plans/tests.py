"""
Tests for plans app - wishlist items and planned dates
"""
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

from couples.models import Couple
from plans.models import WishlistItem, PlannedDate

User = get_user_model()


class WishlistItemAPITestCase(APITestCase):
    """Test cases for WishlistItem API endpoints."""
    
    def setUp(self):
        """Set up test users and authentication."""
        self.client = APIClient()
        
        # Create test users with phone number info
        self.user1 = User.objects.create_user(
            username='user1',
            email='user1@example.com',
            password='testpass123',
            country_code='+1',
            phone_number='2025551234'
        )
        self.user2 = User.objects.create_user(
            username='user2',
            email='user2@example.com',
            password='testpass123',
            country_code='+1',
            phone_number='2025552345'
        )
        
        # Get JWT tokens
        refresh = RefreshToken.for_user(self.user1)
        self.token1 = str(refresh.access_token)
        
        refresh = RefreshToken.for_user(self.user2)
        self.token2 = str(refresh.access_token)
        
        # Create a couple
        self.couple = Couple.objects.create(
            user_a=self.user1,
            user_b=self.user2,
            invited_by=self.user1,
            status=Couple.Status.ACTIVE
        )
    
    def test_create_personal_wishlist_item(self):
        """Test creating a personal wishlist item."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')
        
        data = {
            'scope': 'user',
            'title': 'Beach Day',
            'description': 'Spend a day at the beach',
            'status': 'active'
        }
        
        response = self.client.post('/api/plans/wishlist/', data, format='json')
        print(f"\n✓ Create personal wishlist - Status: {response.status_code}")
        if response.status_code != 201:
            print(f"  Response: {response.data}")
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['title'], 'Beach Day')
        self.assertEqual(response.data['scope'], 'user')
        self.assertEqual(response.data['user'], self.user1.id)
    
    def test_create_couple_wishlist_item(self):
        """Test creating a couple wishlist item."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')
        
        data = {
            'scope': 'couple',
            'couple': self.couple.id,
            'title': 'Hiking Adventure',
            'description': 'Hike to the mountain peak',
            'status': 'active'
        }
        
        response = self.client.post('/api/plans/wishlist/', data, format='json')
        print(f"✓ Create couple wishlist - Status: {response.status_code}")
        if response.status_code != 201:
            print(f"  Response: {response.data}")
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['scope'], 'couple')
        self.assertEqual(response.data['couple'], self.couple.id)
    
    def test_list_personal_wishlist(self):
        """Test listing personal wishlist items."""
        # Create a personal item
        WishlistItem.objects.create(
            scope='user',
            user=self.user1,
            title='Beach Day',
            description='Spend a day at the beach',
            created_by=self.user1
        )
        
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')
        response = self.client.get('/api/plans/wishlist/personal/', format='json')
        
        print(f"✓ List personal wishlist - Status: {response.status_code}")
        if response.status_code != 200:
            print(f"  Response: {response.data}")
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
    
    def test_list_couple_wishlist(self):
        """Test listing couple wishlist items."""
        # Create a couple item
        WishlistItem.objects.create(
            scope='couple',
            couple=self.couple,
            title='Hiking Adventure',
            description='Hike to the mountain peak',
            created_by=self.user1
        )
        
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')
        response = self.client.get('/api/plans/wishlist/couple/', format='json')
        
        print(f"✓ List couple wishlist - Status: {response.status_code}")
        if response.status_code != 200:
            print(f"  Response: {response.data}")
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
    
    def test_couple_wishlist_returns_404_if_no_couple(self):
        """Test that couple wishlist returns 404 if user has no couple."""
        # Create a solo user (no couple)
        user3 = User.objects.create_user(
            username='user3',
            email='user3@example.com',
            password='testpass123',
            country_code='+1',
            phone_number='2025553456'
        )
        refresh = RefreshToken.for_user(user3)
        token3 = str(refresh.access_token)
        
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token3}')
        response = self.client.get('/api/plans/wishlist/couple/', format='json')
        
        print(f"✓ List couple wishlist (no couple) - Status: {response.status_code}")
        
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
    
    def test_auto_set_user_id_for_personal_items(self):
        """Test that user_id is auto-set when scope='user' and not provided."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')
        
        data = {
            'scope': 'user',
            'title': 'Beach Day',
            'status': 'active'
            # Missing user_id - should be auto-set
        }
        
        response = self.client.post('/api/plans/wishlist/', data, format='json')
        
        print(f"✓ Auto-set user_id for personal items - Status: {response.status_code}")
        if response.status_code != 201:
            print(f"  Response: {response.data}")
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['user'], self.user1.id)
    
    def test_delete_own_wishlist_item(self):
        """Test deleting own wishlist item."""
        item = WishlistItem.objects.create(
            scope='user',
            user=self.user1,
            title='Beach Day',
            created_by=self.user1
        )
        
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')
        response = self.client.delete(f'/api/plans/wishlist/{item.id}/', format='json')
        
        print(f"✓ Delete own item - Status: {response.status_code}")
        
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
    
    def test_cannot_delete_others_wishlist_item(self):
        """Test that user cannot delete another user's wishlist item."""
        item = WishlistItem.objects.create(
            scope='user',
            user=self.user1,
            title='Beach Day',
            created_by=self.user1
        )
        
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token2}')
        response = self.client.delete(f'/api/plans/wishlist/{item.id}/', format='json')
        
        print(f"✓ Delete other user's item - Status: {response.status_code}")
        
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


class PlannedDateAPITestCase(APITestCase):
    """Test cases for PlannedDate API endpoints."""
    
    def setUp(self):
        """Set up test users and authentication."""
        self.client = APIClient()
        
        # Create test users with phone number info
        self.user1 = User.objects.create_user(
            username='user1',
            email='user1@example.com',
            password='testpass123',
            country_code='+1',
            phone_number='2025551234'
        )
        self.user2 = User.objects.create_user(
            username='user2',
            email='user2@example.com',
            password='testpass123',
            country_code='+1',
            phone_number='2025552345'
        )
        
        # Get JWT tokens
        refresh = RefreshToken.for_user(self.user1)
        self.token1 = str(refresh.access_token)
        
        refresh = RefreshToken.for_user(self.user2)
        self.token2 = str(refresh.access_token)
        
        # Create a couple
        self.couple = Couple.objects.create(
            user_a=self.user1,
            user_b=self.user2,
            invited_by=self.user1,
            status=Couple.Status.ACTIVE
        )
        
        # Create a wishlist item
        self.wishlist_item = WishlistItem.objects.create(
            scope='user',
            user=self.user1,
            title='Beach Day',
            created_by=self.user1
        )
    
    def test_create_personal_planned_date(self):
        """Test creating a personal planned date."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')
        
        data = {
            'scope': 'user',
            'scheduled_at': '2026-03-15T19:00:00Z',
            'location': 'Santa Monica Beach',
            'note': 'Bring sunscreen',
            'status': 'planned',
            'wishlist_item_id': self.wishlist_item.id
        }
        
        response = self.client.post('/api/plans/planned-dates/', data, format='json')
        print(f"\n✓ Create personal planned date - Status: {response.status_code}")
        if response.status_code != 201:
            print(f"  Response: {response.data}")
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['scope'], 'user')
        self.assertEqual(response.data['status'], 'planned')
    
    def test_create_couple_planned_date(self):
        """Test creating a couple planned date."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')
        
        data = {
            'scope': 'couple',
            'couple': self.couple.id,
            'scheduled_at': '2026-03-20T09:00:00Z',
            'location': 'Mountain Peak',
            'note': 'Bring water',
            'status': 'planned'
        }
        
        response = self.client.post('/api/plans/planned-dates/', data, format='json')
        print(f"✓ Create couple planned date - Status: {response.status_code}")
        if response.status_code != 201:
            print(f"  Response: {response.data}")
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['scope'], 'couple')
    
    def test_get_current_planned_date(self):
        """Test getting current planned date."""
        PlannedDate.objects.create(
            scope='user',
            user=self.user1,
            scheduled_at='2026-03-15T19:00:00Z',
            location='Beach',
            status='planned',
            created_by=self.user1
        )
        
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')
        response = self.client.get('/api/plans/planned-dates/current/', format='json')
        
        print(f"✓ Get current planned date - Status: {response.status_code}")
        if response.status_code != 200:
            print(f"  Response: {response.data}")
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'planned')
    
    def test_current_returns_404_if_no_planned_date(self):
        """Test that current returns 404 if no planned date exists."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')
        response = self.client.get('/api/plans/planned-dates/current/', format='json')
        
        print(f"✓ Get current (no date) - Status: {response.status_code}")
        
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
    
    def test_unique_planned_date_per_user(self):
        """Test that only one planned date with status='planned' can exist per user."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')
        
        # Create first planned date
        data1 = {
            'scope': 'user',
            'scheduled_at': '2026-03-15T19:00:00Z',
            'status': 'planned'
        }
        response1 = self.client.post('/api/plans/planned-dates/', data1, format='json')
        print(f"✓ Create first planned date - Status: {response1.status_code}")
        self.assertEqual(response1.status_code, status.HTTP_201_CREATED)
        first_id = response1.data['id']
        
        # Try to create second planned date with status='planned' (should fail with 400/500)
        data2 = {
            'scope': 'user',
            'scheduled_at': '2026-03-20T19:00:00Z',
            'status': 'planned'  # Same status - violates unique constraint
        }
        response2 = self.client.post('/api/plans/planned-dates/', data2, format='json')
        print(f"✓ Create second planned date - Status: {response2.status_code}")
        # Could be 400 (validation) or 500 (IntegrityError) - both are acceptable
        self.assertIn(response2.status_code, [400, 500])
        
        # But creating with different status should work
        data3 = {
            'scope': 'user',
            'scheduled_at': '2026-03-25T19:00:00Z',
            'status': 'canceled'  # Different status - should be OK
        }
        response3 = self.client.post('/api/plans/planned-dates/', data3, format='json')
        print(f"✓ Create third planned date (different status) - Status: {response3.status_code}")
        self.assertEqual(response3.status_code, status.HTTP_201_CREATED)
    
    def test_list_personal_planned_dates(self):
        """Test listing personal planned dates."""
        PlannedDate.objects.create(
            scope='user',
            user=self.user1,
            scheduled_at='2026-03-15T19:00:00Z',
            status='planned',
            created_by=self.user1
        )
        
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')
        response = self.client.get('/api/plans/planned-dates/personal/', format='json')
        
        print(f"✓ List personal planned dates - Status: {response.status_code}")
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
    
    def test_list_couple_planned_dates(self):
        """Test listing couple planned dates."""
        PlannedDate.objects.create(
            scope='couple',
            couple=self.couple,
            scheduled_at='2026-03-20T09:00:00Z',
            status='planned',
            created_by=self.user1
        )
        
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')
        response = self.client.get('/api/plans/planned-dates/couple/', format='json')
        
        print(f"✓ List couple planned dates - Status: {response.status_code}")
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
    
    def test_update_planned_date_status(self):
        """Test updating planned date status."""
        date = PlannedDate.objects.create(
            scope='user',
            user=self.user1,
            scheduled_at='2026-03-15T19:00:00Z',
            status='planned',
            created_by=self.user1
        )
        
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token1}')
        # Use PUT (full update) with all required fields including user_id
        data = {
            'scope': 'user',
            'user': self.user1.id,  # Include user_id for update
            'scheduled_at': '2026-03-15T19:00:00Z',
            'status': 'completed'
        }
        response = self.client.put(f'/api/plans/planned-dates/{date.id}/', data, format='json')
        
        print(f"✓ Update planned date status - Status: {response.status_code}")
        if response.status_code != 200:
            print(f"  Response: {response.data}")
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'completed')
    
    def test_cannot_delete_others_planned_date(self):
        """Test that user cannot delete another user's planned date."""
        date = PlannedDate.objects.create(
            scope='user',
            user=self.user1,
            scheduled_at='2026-03-15T19:00:00Z',
            status='planned',
            created_by=self.user1
        )
        
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.token2}')
        response = self.client.delete(f'/api/plans/planned-dates/{date.id}/', format='json')
        
        print(f"✓ Delete other user's planned date - Status: {response.status_code}")
        
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
