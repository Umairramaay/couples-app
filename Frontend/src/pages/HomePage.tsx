import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import {
  useCurrentCouple,
  usePendingInvites,
  useInvitePartner,
  useAcceptInvite,
  useDeclineInvite,
  useRequestUnlink,
  useCancelUnlink,
} from '../hooks/useCouple';
import type { InviteRequest } from '../types/auth';

export default function HomePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthContext();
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
      alert('Please enter an email or username');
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
        alert('Invite sent successfully!');
      },
      onError: (err: any) => {
        const errorMsg =
          err?.response?.data?.detail || err?.response?.data?.[Object.keys(err.response.data)[0]] || 'Failed to send invite';
        alert(errorMsg);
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
    <div className="min-h-screen bg-linear-to-br from-gray-900 to-black">
      {/* Header */}
      <header className="bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">Home</h1>
            <p className="text-gray-400 mt-1">Welcome, {user?.username}!</p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-medium transition"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Quick Navigation */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => navigate('/wishlist')}
            className="bg-blue-700 hover:bg-blue-600 text-white px-6 py-4 rounded-lg font-semibold transition text-center"
          >
            💝 Wishlist
          </button>
          <button
            onClick={() => navigate('/planned-dates')}
            className="bg-pink-700 hover:bg-pink-600 text-white px-6 py-4 rounded-lg font-semibold transition text-center"
          >
            📅 Planned Dates
          </button>
        </div>

        {/* Loading State */}
        {loadingCouple && loadingPending && (
          <div className="text-center py-12">
            <p className="text-gray-400">Loading couple information...</p>
          </div>
        )}

        {/* Solo User - No Couple */}
        {isSolo && (
          <div className="bg-gray-800 rounded-lg shadow-lg p-8 mb-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">You're Currently Solo</h2>
              <p className="text-gray-400 mb-6">Link with your partner to unlock shared features</p>
              <button
                onClick={() => setShowInviteModal(true)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition"
              >
                Invite Partner
              </button>
            </div>
          </div>
        )}

        {/* Pending Couple Status */}
        {couple && couple.status === 'pending' && (
          <div className="bg-yellow-900 border border-yellow-700 rounded-lg shadow-lg p-8 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-yellow-100 mb-2">Invite Pending</h2>
                <p className="text-yellow-200 mb-2">
                  Waiting for {couple.user_b?.username || couple.user_a?.username} to accept
                </p>
                <p className="text-sm text-yellow-300">Expires: {getTimeRemaining(couple.expires_at || '')}</p>
              </div>
              <button
                onClick={() => declineInvite(undefined, { onSuccess: () => alert('Invite cancelled') })}
                disabled={declinePending}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white rounded font-medium transition"
              >
                {declinePending ? 'Cancelling...' : 'Cancel Invite'}
              </button>
            </div>
          </div>
        )}

        {/* Active Couple Status */}
        {couple && couple.status === 'active' && (
          <div className="bg-linear-to-r from-pink-900 to-purple-900 rounded-lg shadow-lg p-8 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">💑 You & {couple.user_b?.username}</h2>
                <p className="text-gray-200 mb-1">Status: <span className="text-green-400 font-semibold">Active ✅</span></p>
                <p className="text-sm text-gray-300">Linked since: {formatDate(couple.created_at)}</p>
                <div className="mt-4">
                  <p className="text-sm text-gray-300 mb-3">Shared Features:</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate('/wishlist')}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded font-medium transition"
                    >
                      💝 Shared Wishlist
                    </button>
                    <button
                      onClick={() => navigate('/planned-dates')}
                      className="px-3 py-1 bg-pink-600 hover:bg-pink-700 text-white text-sm rounded font-medium transition"
                    >
                      📅 Plan Dates
                    </button>
                  </div>
                </div>
              </div>
              <button
                onClick={() => requestUnlink(undefined, { onSuccess: () => alert('Unlink request sent. Waiting for partner confirmation...') })}
                disabled={unlinkPending}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white rounded font-medium transition"
              >
                {unlinkPending ? 'Processing...' : 'Unlink'}
              </button>
            </div>
          </div>
        )}

        {/* Unlink Pending Status */}
        {couple && couple.status === 'unlink_pending' && couple.user_b && (
          <div className="bg-orange-900 border border-orange-700 rounded-lg shadow-lg p-8 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-orange-100 mb-2">Unlink Requested</h2>
                <p className="text-orange-200 mb-2">
                  {couple.unlink_requested_by_a_at && couple.unlink_requested_by_b_at
                    ? 'Both partners have confirmed. Unlinking...'
                    : couple.unlink_requested_by_a_at && !couple.unlink_requested_by_b_at
                    ? user?.id === couple.user_a.id
                      ? 'You requested to unlink. Waiting for your partner to confirm...'
                      : 'Your partner requested to unlink. Confirm to complete the unlink.'
                    : user?.id === couple.user_b.id
                    ? 'You requested to unlink. Waiting for your partner to confirm...'
                    : 'Your partner requested to unlink. Confirm to complete the unlink.'}
                </p>
              </div>
              {user?.id === couple.user_a.id
                ? couple.unlink_requested_by_a_at && !couple.unlink_requested_by_b_at
                  ? (
                    <button
                      onClick={() => cancelUnlink(undefined, { onSuccess: () => alert('Unlink request cancelled. You\'re still a couple!') })}
                      disabled={cancelUnlinkPending}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded font-medium transition"
                    >
                      {cancelUnlinkPending ? 'Processing...' : 'Cancel Unlink'}
                    </button>
                  )
                  : (
                    <button
                      onClick={() => requestUnlink(undefined, { onSuccess: () => alert('Unlink confirmed. Couple dissolved.') })}
                      disabled={unlinkPending}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white rounded font-medium transition"
                    >
                      {unlinkPending ? 'Processing...' : 'Confirm Unlink'}
                    </button>
                  )
                : couple.unlink_requested_by_b_at && !couple.unlink_requested_by_a_at
                ? (
                  <button
                    onClick={() => cancelUnlink(undefined, { onSuccess: () => alert('Unlink request cancelled. You\'re still a couple!') })}
                    disabled={cancelUnlinkPending}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded font-medium transition"
                  >
                    {cancelUnlinkPending ? 'Processing...' : 'Cancel Unlink'}
                  </button>
                )
                : (
                  <button
                    onClick={() => requestUnlink(undefined, { onSuccess: () => alert('Unlink confirmed. Couple dissolved.') })}
                    disabled={unlinkPending}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white rounded font-medium transition"
                  >
                    {unlinkPending ? 'Processing...' : 'Confirm Unlink'}
                  </button>
                )}
            </div>
          </div>
        )}

        {/* Pending Invites Section */}
        {hasPendingInvites && (
          <div className="bg-gray-800 rounded-lg shadow-lg p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">Pending Invites ({pendingData?.count || 0})</h3>
              {!showPendingModal && (
                <button
                  onClick={() => setShowPendingModal(!showPendingModal)}
                  className="text-blue-400 hover:text-blue-300 font-semibold"
                >
                  {showPendingModal ? 'Hide' : 'Show'}
                </button>
              )}
            </div>

            {showPendingModal && (
              <div className="space-y-4">
                {pendingInvites.map((invite) => (
                  <div key={invite.id} className="bg-gray-700 rounded p-4 border border-gray-600">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-white font-semibold">{invite.from_user.username}</p>
                        <p className="text-gray-400 text-sm">{invite.from_user.email}</p>
                        <p className="text-gray-500 text-xs mt-1">
                          Sent {new Date(invite.created_at).toLocaleDateString()} • Expires: {getTimeRemaining(invite.expires_at)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => acceptInvite(undefined, { onSuccess: () => alert('Invite accepted!') })}
                          disabled={acceptPending}
                          className="px-3 py-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white text-sm rounded font-medium transition"
                        >
                          {acceptPending ? 'Accepting...' : 'Accept'}
                        </button>
                        <button
                          onClick={() => declineInvite(undefined, { onSuccess: () => alert('Invite declined') })}
                          disabled={declinePending}
                          className="px-3 py-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white text-sm rounded font-medium transition"
                        >
                          {declinePending ? 'Declining...' : 'Decline'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Invite Your Partner</h2>

            {/* Tabs */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setInviteType('email')}
                className={`flex-1 py-2 rounded font-medium transition ${
                  inviteType === 'email'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                By Email
              </button>
              <button
                onClick={() => setInviteType('username')}
                className={`flex-1 py-2 rounded font-medium transition ${
                  inviteType === 'username'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                By Username
              </button>
            </div>

            {/* Input */}
            <input
              type="text"
              placeholder={inviteType === 'email' ? 'partner@example.com' : 'partner_username'}
              value={inviteInput}
              onChange={(e) => setInviteInput(e.target.value)}
              className="w-full px-4 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-blue-500 focus:outline-none mb-6"
            />

            {/* Error */}
            {inviteError && (
              <p className="text-red-400 text-sm mb-4">
                {(inviteError as any)?.response?.data?.detail ||
                  (inviteError as any)?.response?.data?.partner_email ||
                  (inviteError as any)?.response?.data?.partner_username ||
                  'Failed to send invite'}
              </p>
            )}

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowInviteModal(false);
                  setInviteInput('');
                }}
                className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded font-medium transition"
              >
                Cancel
              </button>
              <button
                onClick={handleInvite}
                disabled={invitePending || !inviteInput.trim()}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded font-medium transition"
              >
                {invitePending ? 'Sending...' : 'Send Invite'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
