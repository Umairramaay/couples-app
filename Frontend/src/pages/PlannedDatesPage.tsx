import { useState } from 'react';
import {
  useCurrentPlannedDate,
  usePersonalPlannedDates,
  useCouplePlannedDates,
  useCreatePlannedDate,
  useUpdatePlannedDate,
  useDeletePlannedDate,
} from '../hooks/usePlan';
import { useCurrentCouple } from '../hooks/useCouple';
import { useCurrentUser } from '../hooks/useAuth';
import { usePersonalWishlist, useCoupleWishlist } from '../hooks/usePlan';
import type { CreatePlannedDateRequest, UpdatePlannedDateRequest } from '../types/auth';

export default function PlannedDatesPage() {
  const [activeTab, setActiveTab] = useState<'personal' | 'couple'>('personal');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    wishlist_item_id: '',
    scheduled_at: '',
    location: '',
    note: '',
  });

  // Queries
  const { data: user } = useCurrentUser();
  const { data: currentDate, isLoading: loadingCurrent, error: currentError } = useCurrentPlannedDate();
  const { data: personalData, isLoading: loadingPersonal, error: personalError } = usePersonalPlannedDates();
  const { data: coupleData, isLoading: loadingCouple, error: coupleError } = useCouplePlannedDates();
  const { data: couple } = useCurrentCouple();
  const { data: personalWishlist } = usePersonalWishlist();
  const { data: coupleWishlist } = useCoupleWishlist();
  const { mutate: createDate, isPending: creatingDate } = useCreatePlannedDate();
  const { mutate: updateDate, isPending: updatingDate } = useUpdatePlannedDate();
  const { mutate: deleteDate, isPending: deletingDate } = useDeletePlannedDate();

  const hasCouple = couple && couple.status === 'active';
  const personalDates = personalData?.results || [];
  const coupleDates = coupleData?.results || [];

  const handleCreateDate = () => {
    if (!formData.scheduled_at) {
      alert('Please select a date and time');
      return;
    }

    const request: CreatePlannedDateRequest = {
      scope: activeTab === 'personal' ? 'user' : 'couple',
      wishlist_item_id: formData.wishlist_item_id ? parseInt(formData.wishlist_item_id) : undefined,
      scheduled_at: new Date(formData.scheduled_at).toISOString(),
      location: formData.location || undefined,
      note: formData.note || undefined,
      status: 'planned',
    };

    if (activeTab === 'personal' && user?.id) {
      request.user = user.id;
      request.couple = null;
    } else if (activeTab === 'couple' && couple?.id) {
      request.couple = couple.id;
      request.user = null;
    }

    createDate(request, {
      onSuccess: () => {
        setShowModal(false);
        setFormData({ wishlist_item_id: '', scheduled_at: '', location: '', note: '' });
        alert('Planned date created!');
      },
      onError: (err: any) => {
        const errorMsg =
          err?.response?.data?.detail ||
          err?.response?.data?.non_field_errors?.[0] ||
          'Failed to create date';
        alert(errorMsg);
      },
    });
  };

  const handleUpdateStatus = (dateId: number, status: 'completed' | 'canceled') => {
    const request: UpdatePlannedDateRequest = { status };
    updateDate(
      { id: dateId, data: request },
      {
        onSuccess: () => {
          alert(`Date marked as ${status}!`);
        },
        onError: () => {
          alert('Failed to update date');
        },
      }
    );
  };

  const handleDelete = (dateId: number) => {
    if (confirm('Delete this planned date?')) {
      deleteDate(dateId, {
        onSuccess: () => {
          alert('Date deleted!');
        },
        onError: () => {
          alert('Failed to delete date');
        },
      });
    }
  };

  const formatDateTime = (isoString: string | null | undefined) => {
    if (!isoString) return 'No date set';
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const isLoading = activeTab === 'personal' ? loadingPersonal : loadingCouple;
  const currentDates = activeTab === 'personal' ? personalDates : coupleDates;
  const wishlistItems =
    activeTab === 'personal' ? personalWishlist?.results || [] : coupleWishlist?.results || [];

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-900 to-black">
      <header className="bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-white">📅 Planned Dates</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Error Messages - only show if not a 404 */}
        {currentError && (currentError as any)?.response?.status !== 404 && (
          <div className="bg-red-900 text-red-200 p-4 rounded-lg mb-6 border border-red-700">
            <p>Error loading current date: {(currentError as any)?.message || 'Unknown error'}</p>
          </div>
        )}
        {personalError && activeTab === 'personal' && (personalError as any)?.response?.status !== 404 && (
          <div className="bg-red-900 text-red-200 p-4 rounded-lg mb-6 border border-red-700">
            <p>Error loading personal dates: {(personalError as any)?.message || 'Unknown error'}</p>
          </div>
        )}
        {coupleError && activeTab === 'couple' && (coupleError as any)?.response?.status !== 404 && (
          <div className="bg-red-900 text-red-200 p-4 rounded-lg mb-6 border border-red-700">
            <p>Error loading couple dates: {(coupleError as any)?.message || 'Unknown error'}</p>
          </div>
        )}

        {/* Current "Next Date" Section */}
        {loadingCurrent ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Loading current date...</p>
          </div>
        ) : currentDate ? (
          <div className="bg-linear-to-r from-pink-900 to-purple-900 rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">🗓️ Your Next Date</h2>
            <div className="space-y-2">
              {currentDate.wishlist_item && (
                <p className="text-lg text-white font-semibold">{currentDate.wishlist_item.title}</p>
              )}
              <p className="text-gray-200">
                📅 {formatDateTime(currentDate.scheduled_at)}
              </p>
              {currentDate.location && (
                <p className="text-gray-200">📍 {currentDate.location}</p>
              )}
              {currentDate.note && <p className="text-gray-300">📝 {currentDate.note}</p>}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => handleUpdateStatus(currentDate.id, 'completed')}
                disabled={updatingDate}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white rounded font-medium transition"
              >
                ✓ Mark Completed
              </button>
              <button
                onClick={() => handleUpdateStatus(currentDate.id, 'canceled')}
                disabled={updatingDate}
                className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-600 text-white rounded font-medium transition"
              >
                ✗ Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-gray-800 rounded-lg shadow-lg p-8 mb-8 text-center">
            <p className="text-gray-400 mb-4">No date planned yet</p>
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium transition"
            >
              + Plan Your First Date
            </button>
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
            📌 Personal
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
              ❤️ Couple
            </button>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <p className="text-gray-400">Loading dates...</p>
          </div>
        )}

        {/* Dates List */}
        {!isLoading && currentDates.length > 0 && (
          <div className="grid gap-4">
            {currentDates.map((date) => (
              <div key={date.id} className="bg-gray-800 rounded-lg p-6 border border-gray-700">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    {date.wishlist_item && (
                      <h3 className="text-lg font-bold text-white">{date.wishlist_item.title}</h3>
                    )}
                    <p className="text-gray-300 text-sm">
                      📅 {formatDateTime(date.scheduled_at)}
                    </p>
                    {date.location && (
                      <p className="text-gray-400 text-sm">📍 {date.location}</p>
                    )}
                    {date.note && <p className="text-gray-400 text-sm">📝 {date.note}</p>}
                  </div>
                  <span
                    className={`px-3 py-1 rounded text-xs font-medium ${
                      date.status === 'planned'
                        ? 'bg-blue-600 text-white'
                        : date.status === 'completed'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-600 text-gray-300'
                    }`}
                  >
                    {date.status}
                  </span>
                </div>
                {date.status === 'planned' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdateStatus(date.id, 'completed')}
                      disabled={updatingDate}
                      className="px-3 py-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white text-sm rounded font-medium transition"
                    >
                      Complete
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(date.id, 'canceled')}
                      disabled={updatingDate}
                      className="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-600 text-white text-sm rounded font-medium transition"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleDelete(date.id)}
                      disabled={deletingDate}
                      className="px-3 py-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white text-sm rounded font-medium transition"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Action Button */}
        {!isLoading && currentDates.length > 0 && (
          <div className="mt-8">
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition"
            >
              + Plan Another Date
            </button>
          </div>
        )}
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Plan a Date</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  Wishlist Item (Optional)
                </label>
                <select
                  value={formData.wishlist_item_id}
                  onChange={(e) => setFormData({ ...formData, wishlist_item_id: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                >
                  <option value="">Choose an item...</option>
                  {wishlistItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">Date & Time</label>
                <input
                  type="datetime-local"
                  value={formData.scheduled_at}
                  onChange={(e) => setFormData({ ...formData, scheduled_at: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  Location (Optional)
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Where will you go?"
                  className="w-full px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  Notes (Optional)
                </label>
                <textarea
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                  placeholder="Add any notes..."
                  rows={3}
                  className="w-full px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none resize-none"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setFormData({ wishlist_item_id: '', scheduled_at: '', location: '', note: '' });
                  }}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded font-medium transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateDate}
                  disabled={creatingDate}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded font-medium transition"
                >
                  {creatingDate ? 'Planning...' : 'Plan Date'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
