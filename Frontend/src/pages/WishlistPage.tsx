import { useState } from 'react';
import { usePersonalWishlist, useCoupleWishlist, useCreateWishlistItem, useDeleteWishlistItem, useUpdateWishlistItem } from '../hooks/usePlan';
import { useCurrentCouple } from '../hooks/useCouple';
import { useCurrentUser } from '../hooks/useAuth';
import type { WishlistItem, CreateWishlistRequest } from '../types/auth';

export default function WishlistPage() {
  const [activeTab, setActiveTab] = useState<'personal' | 'couple'>('personal');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<WishlistItem | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'active' as 'active' | 'planned' | 'archived',
  });

  // Queries
  const { data: user } = useCurrentUser();
  const { data: personalData, isLoading: loadingPersonal, error: personalError } = usePersonalWishlist();
  const { data: coupleData, isLoading: loadingCouple, error: coupleError } = useCoupleWishlist();
  const { data: couple } = useCurrentCouple();
  const { mutate: createItem, isPending: creatingItem } = useCreateWishlistItem();
  const { mutate: deleteItem, isPending: deletingItem } = useDeleteWishlistItem();
  const { mutate: updateItem, isPending: updatingItem } = useUpdateWishlistItem();

  const personalItems = personalData?.results || [];
  const coupleItems = coupleData?.results || [];
  const hasCouple = couple && couple.status === 'active';

  const handleOpenModal = (item?: WishlistItem) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        title: item.title,
        description: item.description || '',
        status: item.status,
      });
    } else {
      setEditingItem(null);
      setFormData({ title: '', description: '', status: 'active' });
    }
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.title.trim()) {
      alert('Title is required');
      return;
    }

    if (editingItem) {
      updateItem(
        {
          id: editingItem.id,
          data: {
            scope: editingItem.scope,
            title: formData.title,
            description: formData.description,
            status: formData.status,
          },
        },
        {
          onSuccess: () => {
            setShowModal(false);
            setEditingItem(null);
            setFormData({ title: '', description: '', status: 'active' });
            alert('Wishlist item updated!');
          },
          onError: (err: any) => {
            const errorMsg =
              err?.response?.data?.detail || err?.response?.data?.title?.[0] || 'Failed to update item';
            alert(errorMsg);
          },
        }
      );
    } else {
      const request: CreateWishlistRequest = {
        scope: activeTab === 'personal' ? 'user' : 'couple',
        title: formData.title,
        description: formData.description,
        status: formData.status,
      };

      if (activeTab === 'personal' && user?.id) {
        request.user = user.id;
        request.couple = null;
      } else if (activeTab === 'couple' && couple?.id) {
        request.couple = couple.id;
        request.user = null;
      }

      createItem(request, {
        onSuccess: () => {
          setShowModal(false);
          setFormData({ title: '', description: '', status: 'active' });
          alert('Wishlist item created!');
        },
        onError: (err: any) => {
          const errorMsg =
            err?.response?.data?.detail || err?.response?.data?.title?.[0] || 'Failed to create item';
          alert(errorMsg);
        },
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this item?')) {
      deleteItem(id, {
        onSuccess: () => {
          alert('Item deleted!');
        },
        onError: () => {
          alert('Failed to delete item');
        },
      });
    }
  };

  const currentItems = activeTab === 'personal' ? personalItems : coupleItems;
  const isLoading = activeTab === 'personal' ? loadingPersonal : loadingCouple;

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-900 to-black">
      <header className="bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-white">💝 Wishlist</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Error Messages */}
        {personalError && activeTab === 'personal' && (
          <div className="bg-red-900 text-red-200 p-4 rounded-lg mb-6 border border-red-700">
            <p>Error loading personal wishlist: {(personalError as any)?.message || 'Unknown error'}</p>
          </div>
        )}
        {coupleError && activeTab === 'couple' && (
          <div className="bg-red-900 text-red-200 p-4 rounded-lg mb-6 border border-red-700">
            <p>Error loading couple wishlist: {(coupleError as any)?.message || 'Unknown error'}</p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab('personal')}
            className={`px-6 py-3 rounded-lg font-semibold transition ${
              activeTab === 'personal'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            📌 Personal ({personalItems.length})
          </button>
          {hasCouple && (
            <button
              onClick={() => setActiveTab('couple')}
              className={`px-6 py-3 rounded-lg font-semibold transition ${
                activeTab === 'couple'
                  ? 'bg-pink-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              ❤️ Couple ({coupleItems.length})
            </button>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <p className="text-gray-400">Loading wishlist...</p>
          </div>
        )}

        {/* Items Grid */}
        {!isLoading && currentItems.length === 0 && (
          <div className="text-center py-12 bg-gray-800 rounded-lg">
            <p className="text-gray-400 mb-4">No wishlist items yet</p>
            <button
              onClick={() => handleOpenModal()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium transition"
            >
              + Add Your First Item
            </button>
          </div>
        )}

        {!isLoading && currentItems.length > 0 && (
          <div className="grid gap-4 mb-8">
            {currentItems.map((item) => (
              <div key={item.id} className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-xl font-bold text-white">{item.title}</h3>
                    {item.description && (
                      <p className="text-gray-400 text-sm mt-1">{item.description}</p>
                    )}
                  </div>
                  <span
                    className={`px-3 py-1 rounded text-xs font-medium ${
                      item.status === 'active'
                        ? 'bg-green-600 text-white'
                        : item.status === 'planned'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-600 text-gray-300'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="text-gray-500 text-xs mb-4">
                  Added by {item.created_by?.username || 'Unknown'}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleOpenModal(item)}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded font-medium transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    disabled={deletingItem}
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white text-sm rounded font-medium transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Button */}
        {!isLoading && currentItems.length > 0 && (
          <button
            onClick={() => handleOpenModal()}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition"
          >
            + Add New Item
          </button>
        )}
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-white mb-6">
              {editingItem ? 'Edit Wishlist Item' : 'Add Wishlist Item'}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Beach Day"
                  className="w-full px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">Description (Optional)</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Add details..."
                  rows={3}
                  className="w-full px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                >
                  <option value="active">Active</option>
                  <option value="planned">Planned</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setEditingItem(null);
                  }}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded font-medium transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={creatingItem || updatingItem}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded font-medium transition"
                >
                  {creatingItem || updatingItem ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
