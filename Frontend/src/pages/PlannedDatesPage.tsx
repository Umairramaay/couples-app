import { useState } from 'react';
import {
  usePersonalPlannedDates,
  useCouplePlannedDates,
  useCreatePlannedDate,
  useUpdatePlannedDate,
  useDeletePlannedDate,
} from '../hooks/usePlan';
import { useCurrentCouple } from '../hooks/useCouple';
import { useCurrentUser } from '../hooks/useAuth';
import { usePersonalWishlist, useCoupleWishlist } from '../hooks/usePlan';
import { useToast } from '../context/ToastContext';
import {
  GlassmorphicCard,
  Button,
  Input,
  Modal,
  SectionHeader,
  EmptyState,
  LoadingSpinner,
} from '../components/shared-components';
import { componentStyles } from '../styles/tailwind-utils';
import type { CreatePlannedDateRequest, UpdatePlannedDateRequest, PlannedDate } from '../types/auth';

export default function PlannedDatesPage() {
  const { addToast } = useToast();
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

  // Calculate next planned date (closest scheduled_at that is planned status)
  const allPlannedDates = [
    ...personalDates.filter(d => d.status === 'planned'),
    ...coupleDates.filter(d => d.status === 'planned'),
  ];
  
  const nextPlannedDate = allPlannedDates.length > 0
    ? allPlannedDates.sort((a, b) => {
        const aDate = new Date(a.scheduled_at || '').getTime();
        const bDate = new Date(b.scheduled_at || '').getTime();
        return aDate - bDate;
      })[0]
    : null;

  const handleCreateDate = () => {
    if (!formData.scheduled_at) {
      addToast('Please select a date and time', 'warning');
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
        addToast('Planned date created!', 'success');
      },
      onError: (err: any) => {
        const errorMsg =
          err?.response?.data?.detail ||
          err?.response?.data?.non_field_errors?.[0] ||
          'Failed to create date';
        addToast(errorMsg, 'error');
      },
    });
  };

  const handleUpdateStatus = (dateId: number, status: 'completed' | 'canceled', date: PlannedDate) => {
    const request: UpdatePlannedDateRequest = {
      scope: date.scope,
      user: date.user,
      couple: date.couple,
      status,
    };
    updateDate(
      { id: dateId, data: request },
      {
        onSuccess: () => {
          addToast(`Date marked as ${status}!`, 'success');
        },
        onError: () => {
          addToast('Failed to update date', 'error');
        },
      }
    );
  };

  const handleDelete = (dateId: number) => {
    if (confirm('Delete this planned date?')) {
      deleteDate(dateId, {
        onSuccess: () => {
          addToast('Date deleted!', 'success');
        },
        onError: () => {
          addToast('Failed to delete date', 'error');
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

  const statusColors = {
    planned: 'bg-blue-500/20 border-blue-500/50 text-blue-300',
    completed: 'bg-green-500/20 border-green-500/50 text-green-300',
    canceled: 'bg-red-500/20 border-red-500/50 text-red-300',
  };

  return (
    <div className={componentStyles.pageWrapper}>
      {/* Animated Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
      </div>

      <SectionHeader
        title="Planned Dates"
        subtitle="Plan your next adventure together"
      />

      <div className={componentStyles.mainContainer}>
        {/* Error Messages - only show if not a 404 */}
        {personalError && activeTab === 'personal' && (personalError as any)?.response?.status !== 404 && (
          <GlassmorphicCard className="p-4 mb-6 border-red-500/30">
            <p className="text-red-300 text-sm">
              Error loading personal dates: {(personalError as any)?.message || 'Unknown error'}
            </p>
          </GlassmorphicCard>
        )}
        {coupleError && activeTab === 'couple' && (coupleError as any)?.response?.status !== 404 && (
          <GlassmorphicCard className="p-4 mb-6 border-red-500/30">
            <p className="text-red-300 text-sm">
              Error loading couple dates: {(coupleError as any)?.message || 'Unknown error'}
            </p>
          </GlassmorphicCard>
        )}

        {/* Current "Next Date" Hero Section */}
        {loadingPersonal || loadingCouple ? (
          <GlassmorphicCard className="p-12 text-center mb-8">
            <LoadingSpinner className="mx-auto mb-4" />
            <p className="text-gray-300">Loading your next date...</p>
          </GlassmorphicCard>
        ) : nextPlannedDate ? (
          <GlassmorphicCard className="p-8 mb-8 border-pink-500/30">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h2 className="text-4xl font-bold bg-linear-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent mb-4">
                  🌟 Your Next Date
                </h2>
                {nextPlannedDate.wishlist_item && (
                  <h3 className="text-2xl font-bold text-white mb-4">
                    {nextPlannedDate.wishlist_item.title}
                  </h3>
                )}
              </div>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                nextPlannedDate.scope === 'couple'
                  ? 'bg-pink-500/20 border border-pink-500/50 text-pink-300'
                  : 'bg-blue-500/20 border border-blue-500/50 text-blue-300'
              }`}>
                {nextPlannedDate.scope === 'couple' ? '❤️ Couple' : '📌 Personal'}
              </span>
            </div>

            <div className="space-y-3 mb-6 p-4 bg-slate-700/30 rounded-lg border border-purple-500/20">
              <p className="text-lg text-gray-200 flex items-center gap-3">
                <span className="text-2xl">📅</span>
                <span className="font-semibold">{formatDateTime(nextPlannedDate.scheduled_at)}</span>
              </p>
              {nextPlannedDate.location && (
                <p className="text-lg text-gray-200 flex items-center gap-3">
                  <span className="text-2xl">📍</span>
                  <span>{nextPlannedDate.location}</span>
                </p>
              )}
              {nextPlannedDate.note && (
                <p className="text-lg text-gray-300 flex items-start gap-3 pt-2 border-t border-purple-500/20">
                  <span className="text-2xl mt-1">📝</span>
                  <span>{nextPlannedDate.note}</span>
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                variant="secondary"
                onClick={() => handleUpdateStatus(nextPlannedDate.id, 'completed', nextPlannedDate)}
                isLoading={updatingDate}
              >
                ✓ Mark Completed
              </Button>
              <Button
                variant="outline"
                onClick={() => handleUpdateStatus(nextPlannedDate.id, 'canceled', nextPlannedDate)}
                isLoading={updatingDate}
              >
                ✗ Cancel Date
              </Button>
            </div>
          </GlassmorphicCard>
        ) : (
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-white mb-6">
              ✨ Upcoming Dates
            </h3>
            
            {loadingPersonal && loadingCouple ? (
              <GlassmorphicCard className="p-12 text-center">
                <LoadingSpinner className="mx-auto mb-4" />
                <p className="text-gray-300">Loading your dates...</p>
              </GlassmorphicCard>
            ) : personalDates.filter(d => d.status === 'planned').length === 0 && coupleDates.filter(d => d.status === 'planned').length === 0 ? (
              <EmptyState
                icon="📅"
                title="No Date Planned Yet"
                description="Start planning your next special moment together!"
                action={
                  <Button onClick={() => setShowModal(true)}>
                    Plan Your First Date
                  </Button>
                }
              />
            ) : (
              <div className="space-y-4">
                {/* Personal Dates */}
                {personalDates.filter(d => d.status === 'planned').map((date) => (
                  <GlassmorphicCard
                    key={`personal-${date.id}`}
                    className="p-6 relative overflow-hidden group border-l-4 border-l-blue-500"
                  >
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex items-start gap-3 flex-1">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 border border-blue-500/50 text-blue-300 whitespace-nowrap">
                          📌 Personal
                        </span>
                        <div className="flex-1">
                          {date.wishlist_item && (
                            <h3 className="text-xl font-bold text-white group-hover:text-pink-300 transition mb-2">
                              {date.wishlist_item.title}
                            </h3>
                          )}
                          <div className="space-y-2 text-gray-300">
                            <p className="flex items-center gap-2">
                              <span>📅</span> {formatDateTime(date.scheduled_at)}
                            </p>
                            {date.location && (
                              <p className="flex items-center gap-2">
                                <span>📍</span> {date.location}
                              </p>
                            )}
                            {date.note && (
                              <p className="flex items-start gap-2 text-sm">
                                <span>📝</span> <span>{date.note}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <span className={`px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap ${statusColors[date.status]}`}>
                        {date.status === 'planned' && '⏰'} {date.status === 'completed' && '✓'} {date.status === 'canceled' && '✕'} {date.status}
                      </span>
                    </div>

                    {date.status === 'planned' && (
                      <div className="pt-4 border-t border-purple-500/20 flex gap-2 flex-wrap">
                        <Button
                          variant="secondary"
                          size="sm"
                          isLoading={updatingDate}
                          onClick={() => handleUpdateStatus(date.id, 'completed', date)}
                        >
                          Complete
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          isLoading={updatingDate}
                          onClick={() => handleUpdateStatus(date.id, 'canceled', date)}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          isLoading={deletingDate}
                          onClick={() => handleDelete(date.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </GlassmorphicCard>
                ))}

                {/* Couple Dates */}
                {coupleDates.filter(d => d.status === 'planned').map((date) => (
                  <GlassmorphicCard
                    key={`couple-${date.id}`}
                    className="p-6 relative overflow-hidden group border-l-4 border-l-pink-500"
                  >
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex items-start gap-3 flex-1">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-pink-500/20 border border-pink-500/50 text-pink-300 whitespace-nowrap">
                          ❤️ Couple
                        </span>
                        <div className="flex-1">
                          {date.wishlist_item && (
                            <h3 className="text-xl font-bold text-white group-hover:text-pink-300 transition mb-2">
                              {date.wishlist_item.title}
                            </h3>
                          )}
                          <div className="space-y-2 text-gray-300">
                            <p className="flex items-center gap-2">
                              <span>📅</span> {formatDateTime(date.scheduled_at)}
                            </p>
                            {date.location && (
                              <p className="flex items-center gap-2">
                                <span>📍</span> {date.location}
                              </p>
                            )}
                            {date.note && (
                              <p className="flex items-start gap-2 text-sm">
                                <span>📝</span> <span>{date.note}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <span className={`px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap ${statusColors[date.status]}`}>
                        {date.status === 'planned' && '⏰'} {date.status === 'completed' && '✓'} {date.status === 'canceled' && '✕'} {date.status}
                      </span>
                    </div>

                    {date.status === 'planned' && (
                      <div className="pt-4 border-t border-purple-500/20 flex gap-2 flex-wrap">
                        <Button
                          variant="secondary"
                          size="sm"
                          isLoading={updatingDate}
                          onClick={() => handleUpdateStatus(date.id, 'completed', date)}
                        >
                          Complete
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          isLoading={updatingDate}
                          onClick={() => handleUpdateStatus(date.id, 'canceled', date)}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          isLoading={deletingDate}
                          onClick={() => handleDelete(date.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </GlassmorphicCard>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex gap-3 mb-8 flex-wrap items-center">
          <button
            onClick={() => setActiveTab('personal')}
            className={`px-6 py-3 rounded-xl font-semibold transition ${
              activeTab === 'personal'
                ? 'bg-linear-to-r from-pink-500 to-purple-600 text-white shadow-lg'
                : 'bg-slate-800/40 backdrop-blur border border-purple-500/30 text-gray-300 hover:border-pink-500/30'
            }`}
          >
            📌 Personal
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
              ❤️ Couple
            </button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowModal(true)}
            className="ml-auto"
          >
            ➕ Plan Date
          </Button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <GlassmorphicCard className="p-12 text-center">
            <LoadingSpinner className="mx-auto mb-4" />
            <p className="text-gray-300">Loading dates...</p>
          </GlassmorphicCard>
        )}

        {/* Empty State */}
        {!isLoading && currentDates.length === 0 && (
          <EmptyState
            icon="📍"
            title={activeTab === 'personal' ? 'No Personal Dates Yet' : 'No Couple Dates Yet'}
            description="Plan something special and see it appear here"
            action={
              <Button onClick={() => setShowModal(true)}>
                Create Your First Date
              </Button>
            }
          />
        )}

        {/* Dates Timeline */}
        {!isLoading && currentDates.length > 0 && (
          <div className="space-y-4">
            {currentDates.map((date, idx) => (
              <GlassmorphicCard
                key={date.id}
                className="p-6 relative overflow-hidden group"
              >
                {/* Timeline indicator */}
                {idx !== currentDates.length - 1 && (
                  <div className="absolute -bottom-4 left-1/2 w-px h-4 bg-linear-to-b from-purple-500/50 to-transparent" />
                )}

                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex-1">
                    {date.wishlist_item && (
                      <h3 className="text-xl font-bold text-white group-hover:text-pink-300 transition mb-2">
                        {date.wishlist_item.title}
                      </h3>
                    )}
                    <div className="space-y-2 text-gray-300">
                      <p className="flex items-center gap-2">
                        <span>📅</span> {formatDateTime(date.scheduled_at)}
                      </p>
                      {date.location && (
                        <p className="flex items-center gap-2">
                          <span>📍</span> {date.location}
                        </p>
                      )}
                      {date.note && (
                        <p className="flex items-start gap-2 text-sm">
                          <span>📝</span> <span>{date.note}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <span className={`px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap ${statusColors[date.status]}`}>
                    {date.status === 'planned' && '⏰'} {date.status === 'completed' && '✓'} {date.status === 'canceled' && '✕'} {date.status}
                  </span>
                </div>

                {date.status === 'planned' && (
                  <div className="pt-4 border-t border-purple-500/20 flex gap-2 flex-wrap">
                    <Button
                      variant="secondary"
                      size="sm"
                      isLoading={updatingDate}
                      onClick={() => handleUpdateStatus(date.id, 'completed', date)}
                    >
                      Complete
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      isLoading={updatingDate}
                      onClick={() => handleUpdateStatus(date.id, 'canceled', date)}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      isLoading={deletingDate}
                      onClick={() => handleDelete(date.id)}
                    >
                      Delete
                    </Button>
                  </div>
                )}
              </GlassmorphicCard>
            ))}
          </div>
        )}
      </div>

      {/* Plan Date Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setFormData({ wishlist_item_id: '', scheduled_at: '', location: '', note: '' });
        }}
        title="📅 Plan a Date"
        footer={
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setShowModal(false);
                setFormData({ wishlist_item_id: '', scheduled_at: '', location: '', note: '' });
              }}
            >
              Cancel
            </Button>
            <Button
              isLoading={creatingDate}
              onClick={handleCreateDate}
            >
              Plan Date
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-2">
              Wishlist Item (Optional)
            </label>
            <select
              value={formData.wishlist_item_id}
              onChange={(e) => setFormData({ ...formData, wishlist_item_id: e.target.value })}
              className="w-full px-5 py-3 bg-slate-700/50 text-white rounded-xl border border-purple-500/30 focus:border-pink-500 focus:outline-none transition backdrop-blur-sm font-medium"
            >
              <option value="">Choose a wish... (optional)</option>
              {wishlistItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-2">
              Date & Time
            </label>
            <input
              type="datetime-local"
              value={formData.scheduled_at}
              onChange={(e) => setFormData({ ...formData, scheduled_at: e.target.value })}
              className="w-full px-5 py-3 bg-slate-700/50 text-white rounded-xl border border-purple-500/30 focus:border-pink-500 focus:outline-none transition backdrop-blur-sm font-medium"
            />
          </div>

          <Input
            label="Location (Optional)"
            type="text"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            placeholder="Where will you go?"
          />

          <div>
            <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-2">
              Notes (Optional)
            </label>
            <textarea
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              placeholder="Add any special notes or plans..."
              rows={3}
              className="w-full px-5 py-3 bg-slate-700/50 text-white rounded-xl border border-purple-500/30 focus:border-pink-500 focus:outline-none transition backdrop-blur-sm placeholder-gray-500 font-medium resize-none"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
