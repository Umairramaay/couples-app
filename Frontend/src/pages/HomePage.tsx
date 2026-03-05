import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  useCurrentCouple,
  usePendingInvites,
  useInvitePartner,
  useAcceptInvite,
  useDeclineInvite,
  useRequestUnlink,
  useCancelUnlink,
} from '../hooks/useCouple';
import {
  GlassmorphicCard,
  Button,
  Input,
  Badge,
  Modal,
  SectionHeader,
  StatusIndicator,
  LoadingSpinner,
} from '../components/shared-components';
import { componentStyles } from '../styles/tailwind-utils';
import type { InviteRequest } from '../types/auth';

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const { addToast } = useToast();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showPendingModal, setShowPendingModal] = useState(false);
  const [inviteInput, setInviteInput] = useState('');
  const [inviteType, setInviteType] = useState<'email' | 'username'>('email');

  // Queries and mutations
  const { data: couple, isLoading: loadingCouple, isError: coupleError } = useCurrentCouple();
  const { data: pendingData, isLoading: loadingPending } = usePendingInvites();
  const { mutate: invitePartner, isPending: invitePending, error: inviteError } = useInvitePartner();
  const { mutate: acceptInvite, isPending: acceptPending } = useAcceptInvite();
  const { mutate: declineInvite, isPending: declinePending } = useDeclineInvite();
  const { mutate: requestUnlink, isPending: unlinkPending } = useRequestUnlink();
  const { mutate: cancelUnlink, isPending: cancelUnlinkPending } = useCancelUnlink();

  const isSolo = coupleError && !couple;
  const pendingInvites = pendingData?.pending_invites || [];
  const hasPendingInvites = (pendingData?.count || 0) > 0;

  const handleInvite = () => {
    if (!inviteInput.trim()) {
      addToast('Please enter an email or username', 'warning');
      return;
    }

    const request: InviteRequest = {};
    if (inviteType === 'email') {
      request.partner_email = inviteInput;
    } else {
      request.partner_username = inviteInput;
    }

    invitePartner(request, {
      onSuccess: () => {
        setShowInviteModal(false);
        setInviteInput('');
        addToast('Invite sent successfully!', 'success');
      },
      onError: (err: any) => {
        const errorMsg =
          err?.response?.data?.detail || err?.response?.data?.[Object.keys(err.response.data)[0]] || 'Failed to send invite';
        addToast(errorMsg, 'error');
      },
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = expiry.getTime() - now.getTime();

    if (diff <= 0) return 'Expired';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days > 0) return `${days}d ${hours}h left`;
    if (hours > 0) return `${hours}h left`;
    return 'Expiring soon';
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
        title="Welcome Back"
        subtitle={`Ready to plan something special, ${user?.username}?`}
      />

      <div className={componentStyles.mainContainer}>
        {/* Quick Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <button
            onClick={() => navigate('/wishlist')}
            className="text-left"
          >
            <GlassmorphicCard
              hover
              className="p-6 cursor-pointer group h-full"
            >
              <div className="text-5xl mb-4 group-hover:scale-110 transition">💝</div>
              <h3 className="text-2xl font-bold text-white mb-2">Shared Wishlist</h3>
              <p className="text-gray-300 mb-4">Create and share gift ideas</p>
              <div className="text-pink-400 text-sm font-semibold">Explore →</div>
            </GlassmorphicCard>
          </button>

          <button
            onClick={() => navigate('/planned-dates')}
            className="text-left"
          >
            <GlassmorphicCard
              hover
              className="p-6 cursor-pointer group h-full"
            >
              <div className="text-5xl mb-4 group-hover:scale-110 transition">📅</div>
              <h3 className="text-2xl font-bold text-white mb-2">Planned Dates</h3>
              <p className="text-gray-300 mb-4">Plan your next adventure</p>
              <div className="text-purple-400 text-sm font-semibold">Explore →</div>
            </GlassmorphicCard>
          </button>
        </div>

        {/* Loading State */}
        {loadingCouple && loadingPending && (
          <GlassmorphicCard className="p-12 text-center">
            <LoadingSpinner className="mx-auto mb-4" />
            <p className="text-gray-300">Loading couple information...</p>
          </GlassmorphicCard>
        )}

        {/* Solo User - No Couple */}
        {isSolo && (
          <GlassmorphicCard className="p-8 mb-8">
            <div className="text-center">
              <div className="text-6xl mb-4">💑</div>
              <h2 className="text-3xl font-bold text-white mb-3">Ready to Get Connected?</h2>
              <p className="text-gray-300 mb-8 text-lg">
                Invite your partner to unlock shared wishlist and date planning
              </p>
              <Button onClick={() => setShowInviteModal(true)}>
                Send Invite to Partner
              </Button>
            </div>
          </GlassmorphicCard>
        )}

        {/* Pending Couple Status */}
        {couple && couple.status === 'pending' && couple.invited_by?.id === user?.id && (
          <GlassmorphicCard className="p-8 mb-8 border-yellow-500/30">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-4">
                <div className="text-5xl">⏳</div>
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2">Invite Pending</h2>
                  <p className="text-gray-300 mb-1">
                    Waiting for <span className="font-semibold text-pink-400">
                      {couple.user_b?.username || couple.user_a?.username}
                    </span> to accept
                  </p>
                  <p className="text-sm text-yellow-300">
                    Expires: <span className="font-semibold">{getTimeRemaining(couple.expires_at || '')}</span>
                  </p>
                </div>
              </div>
              <Button
                variant="danger"
                size="sm"
                isLoading={declinePending}
                onClick={() => declineInvite(undefined, { onSuccess: () => addToast('Invite cancelled', 'info') })}
              >
                Cancel Invite
              </Button>
            </div>
          </GlassmorphicCard>
        )}

        {/* Active Couple Status */}
        {couple && couple.status === 'active' && (
          <GlassmorphicCard className="p-8 mb-8 border-pink-500/30">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-4xl font-bold text-white mb-1">
                  💑 You & <span className="bg-linear-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
                    {couple.user_b?.username}
                  </span>
                </h2>
                <div className="flex items-center gap-3 mt-3">
                  <StatusIndicator status="active" label="Connected" />
                  <span className="text-gray-400 text-sm">
                    Linked since {formatDate(couple.created_at)}
                  </span>
                </div>
              </div>
              <Button
                variant="danger"
                size="sm"
                isLoading={unlinkPending}
                onClick={() => requestUnlink(undefined, { onSuccess: () => addToast('Unlink request sent. Waiting for partner confirmation...', 'info') })}
              >
                Unlink
              </Button>
            </div>

            <div className="mt-6 pt-6 border-t border-purple-500/20">
              <p className="text-sm text-gray-300 mb-4 font-semibold">Shared Features:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/wishlist')}
                >
                  💝 Shared Wishlist
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/planned-dates')}
                >
                  📅 Plan Dates
                </Button>
              </div>
            </div>
          </GlassmorphicCard>
        )}

        {/* Unlink Pending Status */}
        {couple && couple.status === 'unlink_pending' && couple.user_b && (
          <GlassmorphicCard className="p-8 mb-8 border-orange-500/30">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-orange-100 mb-2">Unlink in Progress</h2>
                <p className="text-orange-200 mb-2">
                  {couple.unlink_requested_by_a_at && couple.unlink_requested_by_b_at
                    ? '✅ Both partners confirmed. Unlinking...'
                    : couple.unlink_requested_by_a_at && !couple.unlink_requested_by_b_at
                    ? user?.id === couple.user_a.id
                      ? 'You requested to unlink. Waiting for your partner to confirm...'
                      : 'Your partner requested to unlink. Confirm to complete.'
                    : user?.id === couple.user_b.id
                    ? 'You requested to unlink. Waiting for your partner to confirm...'
                    : 'Your partner requested to unlink. Confirm to complete.'}
                </p>
              </div>
              {user?.id === couple.user_a.id
                ? couple.unlink_requested_by_a_at && !couple.unlink_requested_by_b_at
                  ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      isLoading={cancelUnlinkPending}
                      onClick={() => cancelUnlink(undefined, { onSuccess: () => addToast('Unlink request cancelled. You\'re still a couple!', 'info') })}
                    >
                      Cancel Unlink
                    </Button>
                  )
                  : (
                    <Button
                      variant="danger"
                      size="sm"
                      isLoading={unlinkPending}
                      onClick={() => requestUnlink(undefined, { onSuccess: () => addToast('Unlink confirmed. Couple dissolved.', 'success') })}
                    >
                      Confirm Unlink
                    </Button>
                  )
                : couple.unlink_requested_by_b_at && !couple.unlink_requested_by_a_at
                ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    isLoading={cancelUnlinkPending}
                    onClick={() => cancelUnlink(undefined, { onSuccess: () => addToast('Unlink request cancelled. You\'re still a couple!', 'info') })}
                  >
                    Cancel Unlink
                  </Button>
                )
                : (
                  <Button
                    variant="danger"
                    size="sm"
                    isLoading={unlinkPending}
                    onClick={() => requestUnlink(undefined, { onSuccess: () => addToast('Unlink confirmed. Couple dissolved.', 'success') })}
                  >
                    Confirm Unlink
                  </Button>
                )}
            </div>
          </GlassmorphicCard>
        )}

        {/* Pending Invites Section */}
        {hasPendingInvites && (
          <GlassmorphicCard className="p-8">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-purple-500/20">
              <h3 className="text-2xl font-bold text-white">
                Pending Invites <Badge variant="info">{pendingData?.count || 0}</Badge>
              </h3>
              <button
                onClick={() => setShowPendingModal(!showPendingModal)}
                className="text-purple-300 hover:text-purple-200 font-semibold transition"
              >
                {showPendingModal ? '✕ Hide' : '▼ Show'}
              </button>
            </div>

            {showPendingModal && (
              <div className="space-y-3">
                {pendingInvites.map((invite) => (
                  <div key={invite.id} className="bg-slate-700/30 rounded-lg p-4 border border-purple-500/20 hover:border-pink-500/30 transition">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1">
                        <p className="text-white font-semibold text-lg">{invite.from_user.username}</p>
                        <p className="text-gray-400 text-sm">{invite.from_user.email}</p>
                        <p className="text-gray-500 text-xs mt-2">
                          Sent {new Date(invite.created_at).toLocaleDateString()} • 
                          <span className="text-yellow-400 ml-1">
                            {getTimeRemaining(invite.expires_at)}
                          </span>
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          isLoading={acceptPending}
                          onClick={() => acceptInvite(undefined, { onSuccess: () => addToast('Invite accepted! 💕', 'success') })}
                        >
                          Accept
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          isLoading={declinePending}
                          onClick={() => declineInvite(undefined, { onSuccess: () => addToast('Invite declined', 'info') })}
                        >
                          Decline
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassmorphicCard>
        )}
      </div>

      {/* Invite Modal */}
      <Modal
        isOpen={showInviteModal}
        onClose={() => {
          setShowInviteModal(false);
          setInviteInput('');
        }}
        title="Invite Your Partner"
        footer={
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setShowInviteModal(false);
                setInviteInput('');
              }}
            >
              Cancel
            </Button>
            <Button
              isLoading={invitePending}
              disabled={!inviteInput.trim()}
              onClick={handleInvite}
            >
              Send Invite
            </Button>
          </div>
        }
      >
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setInviteType('email')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition ${
              inviteType === 'email'
                ? 'bg-linear-to-r from-pink-500 to-purple-600 text-white'
                : 'bg-slate-700/50 text-gray-300 hover:bg-slate-600/50'
            }`}
          >
            📧 By Email
          </button>
          <button
            onClick={() => setInviteType('username')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition ${
              inviteType === 'username'
                ? 'bg-linear-to-r from-pink-500 to-purple-600 text-white'
                : 'bg-slate-700/50 text-gray-300 hover:bg-slate-600/50'
            }`}
          >
            👤 By Username
          </button>
        </div>

        {/* Input */}
        <Input
          type="text"
          placeholder={inviteType === 'email' ? 'partner@example.com' : 'partner_username'}
          value={inviteInput}
          onChange={(e) => setInviteInput(e.target.value)}
        />

        {/* Error */}
        {inviteError && (
          <div className="mt-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg">
            <p className="text-red-300 text-sm font-medium">
              {(inviteError as any)?.response?.data?.detail ||
                (inviteError as any)?.response?.data?.partner_email ||
                (inviteError as any)?.response?.data?.partner_username ||
                'Failed to send invite'}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
