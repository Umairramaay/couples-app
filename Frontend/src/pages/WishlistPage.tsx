import { useState } from 'react';
import { usePersonalWishlist, useCoupleWishlist, useCreateWishlistItem, useDeleteWishlistItem, useUpdateWishlistItem } from '../hooks/usePlan';
import { useCurrentCouple } from '../hooks/useCouple';
import { useCurrentUser } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import {
  GlassmorphicCard,
  Button,
  Input,
  Badge,
  Modal,
  SectionHeader,
  EmptyState,
  LoadingSpinner,
} from '../components/shared-components';
import { componentStyles } from '../styles/tailwind-utils';
import type { WishlistItem, CreateWishlistRequest } from '../types/auth';

export default function WishlistPage() {
  const { addToast } = useToast();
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
      addToast('Title is required', 'warning');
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
            addToast('Wishlist item updated!', 'success');
          },
          onError: (err: any) => {
            const errorMsg =
              err?.response?.data?.detail || err?.response?.data?.title?.[0] || 'Failed to update item';
            addToast(errorMsg, 'error');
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
          addToast('Wishlist item created!', 'success');
        },
        onError: (err: any) => {
          const errorMsg =
            err?.response?.data?.detail || err?.response?.data?.title?.[0] || 'Failed to create item';
          addToast(errorMsg, 'error');
        },
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this item?')) {
      deleteItem(id, {
        onSuccess: () => {
          addToast('Item deleted!', 'success');
        },
        onError: () => {
          addToast('Failed to delete item', 'error');
        },
      });
    }
  };

  const currentItems = activeTab === 'personal' ? personalItems : coupleItems;
  const isLoading = activeTab === 'personal' ? loadingPersonal : loadingCouple;

  const statusColors = {
    active: 'bg-green-500/20 border-green-500/50 text-green-300',
    planned: 'bg-blue-500/20 border-blue-500/50 text-blue-300',
    archived: 'bg-slate-500/20 border-slate-500/50 text-slate-300',
  };

  return (
    <div className={componentStyles.pageWrapper}>
      {/* Animated Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
      </div>

      <SectionHeader
        title="Wishlist"
        subtitle="Share gift ideas and plan together"
      />

      <div className={componentStyles.mainContainer}>
        {/* Error Messages */}
        {personalError && activeTab === 'personal' && (
          <GlassmorphicCard className="p-4 mb-6 border-red-500/30">
            <p className="text-red-300 text-sm">
              Error loading personal wishlist: {(personalError as any)?.message || 'Unknown error'}
            </p>
          </GlassmorphicCard>
        )}
        {coupleError && activeTab === 'couple' && (
          <GlassmorphicCard className="p-4 mb-6 border-red-500/30">
            <p className="text-red-300 text-sm">
              Error loading couple wishlist: {(coupleError as any)?.message || 'Unknown error'}
            </p>
          </GlassmorphicCard>
        )}

        {/* Tab Navigation */}
        <div className="flex gap-3 mb-8 flex-wrap">
          <button
            onClick={() => setActiveTab('personal')}
            className={`px-6 py-3 rounded-xl font-semibold transition ${
              activeTab === 'personal'
                ? 'bg-linear-to-r from-pink-500 to-purple-600 text-white shadow-lg'
                : 'bg-slate-800/40 backdrop-blur border border-purple-500/30 text-gray-300 hover:border-pink-500/30'
            }`}
          >
            📌 Personal <Badge variant="neutral">{personalItems.length}</Badge>
          </button>
          {hasCouple && (
            <button
              onClick={() => setActiveTab('couple')}
              className={`px-6 py-3 rounded-xl font-semibold transition ${
                activeTab === 'couple'
                  ? 'bg-linear-to-r from-pink-500 to-purple-600 text-white shadow-lg'
                  : 'bg-slate-800/40 backdrop-blur border border-purple-500/30 text-gray-300 hover:border-pink-500/30'
              }`}
            >
              ❤️ Couple <Badge variant="info">{coupleItems.length}</Badge>
            </button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleOpenModal()}
            className="ml-auto"
          >
            ➕ Add New
          </Button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <GlassmorphicCard className="p-12 text-center">
            <LoadingSpinner className="mx-auto mb-4" />
            <p className="text-gray-300">Loading wishlist...</p>
          </GlassmorphicCard>
        )}

        {/* Empty State */}
        {!isLoading && currentItems.length === 0 && (
          <EmptyState
            icon="💝"
            title={activeTab === 'personal' ? 'No Personal Wishes Yet' : 'No Couple Wishes Yet'}
            description={
              activeTab === 'personal'
                ? 'Start by adding your first wish to share with your partner'
                : 'Help each other dream together! Add your first shared wish'
            }
            action={
              <Button onClick={() => handleOpenModal()}>
                Create Your First {activeTab === 'personal' ? 'Personal' : 'Couple'} Wish
              </Button>
            }
          />
        )}

        {/* Items Grid */}
        {!isLoading && currentItems.length > 0 && (
          <div className={componentStyles.gridCards}>
            {currentItems.map((item) => (
              <GlassmorphicCard
                key={item.id}
                className="p-6 flex flex-col group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white group-hover:text-pink-300 transition">
                      {item.title}
                    </h3>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColors[item.status]} whitespace-nowrap ml-2`}>
                    {item.status === 'active' ? '✓' : item.status === 'planned' ? '📍' : '📦'} {item.status}
                  </span>
                </div>

                {item.description && (
                  <p className="text-gray-300 text-sm mb-3 grow line-clamp-2">
                    {item.description}
                  </p>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-purple-500/20">
                  <p className="text-xs text-gray-400">
                    by <span className="text-purple-300 font-medium">{item.created_by?.username || 'Unknown'}</span>
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleOpenModal(item)}
                      className="px-3 py-1.5 text-xs bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/50 text-purple-300 rounded-lg transition font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingItem}
                      className="px-3 py-1.5 text-xs bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-300 disabled:opacity-50 rounded-lg transition font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </GlassmorphicCard>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingItem(null);
        }}
        title={editingItem ? '✏️ Edit Wish' : '➕ Add New Wish'}
        footer={
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setShowModal(false);
                setEditingItem(null);
              }}
            >
              Cancel
            </Button>
            <Button
              isLoading={creatingItem || updatingItem}
              disabled={!formData.title.trim()}
              onClick={handleSave}
            >
              {editingItem ? 'Update' : 'Create'} Wish
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input
            label="Wish Title"
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., Weekend at the Beach"
          />

          <div>
            <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-2">
              Description (Optional)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Add details or context..."
              rows={3}
              className="w-full px-5 py-3 bg-slate-700/50 text-white rounded-xl border border-purple-500/30 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/30 focus:outline-none transition backdrop-blur-sm placeholder-gray-500 font-medium resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-2">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              className="w-full px-5 py-3 bg-slate-700/50 text-white rounded-xl border border-purple-500/30 focus:border-pink-500 focus:outline-none transition backdrop-blur-sm font-medium"
            >
              <option value="active">✓ Active</option>
              <option value="planned">📍 Planned</option>
              <option value="archived">📦 Archived</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}
