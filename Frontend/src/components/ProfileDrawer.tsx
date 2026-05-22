import { useState, useEffect } from 'react';
import { tokens } from '../styles/tokens';
import { Avatar } from './ui/Avatar';
import { AvatarPair } from './ui/AvatarPair';
import { Btn } from './ui/Btn';
import { Icon } from './ui/Icon';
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
import { useLogout } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import type { InviteRequest } from '../types/auth';

interface ProfileDrawerProps {
  onClose: () => void;
}

export function ProfileDrawer({ onClose }: ProfileDrawerProps) {
  const { user, setUser } = useAuthContext();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const { data: couple, refetch: refetchCouple } = useCurrentCouple();
  const { data: pendingData } = usePendingInvites();
  const { mutate: invitePartner, isPending: invitePending } = useInvitePartner();
  const { mutate: acceptInvite, isPending: acceptPending } = useAcceptInvite();
  const { mutate: declineInvite, isPending: declinePending } = useDeclineInvite();
  const { mutate: requestUnlink, isPending: unlinkPending } = useRequestUnlink();
  const { mutate: cancelUnlink, isPending: cancelUnlinkPending } = useCancelUnlink();
  const logoutMutation = useLogout();

  const [inviteInput, setInviteInput] = useState('');
  const [inviteType, setInviteType] = useState<'email' | 'username'>('username');
  const [showInviteForm, setShowInviteForm] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const isLinked = couple?.status === 'active';
  const isPending = couple?.status === 'pending';
  const isUnlinkPending = couple?.status === 'unlink_pending';
  const partner = user && couple
    ? user.id === couple.user_a?.id ? couple.user_b : couple.user_a
    : null;
  const pendingInvites = pendingData?.pending_invites || [];

  const handleInvite = () => {
    if (!inviteInput.trim()) return;
    const request: InviteRequest = inviteType === 'email'
      ? { partner_email: inviteInput }
      : { partner_username: inviteInput };

    invitePartner(request, {
      onSuccess: () => {
        setShowInviteForm(false);
        setInviteInput('');
        addToast('Invite sent.', 'success');
        refetchCouple();
      },
      onError: (err: any) => {
        const msg = err?.response?.data?.detail
          || Object.values(err?.response?.data || {})[0]
          || 'Failed to send invite';
        addToast(String(msg), 'error');
      },
    });
  };

  const handleLogout = () => {
    setUser(null);
    logoutMutation.mutate(undefined, {
      onSuccess: () => navigate('/login'),
    });
  };

  const linkedSince = couple?.accepted_at
    ? new Date(couple.accepted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : couple?.created_at
    ? new Date(couple.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 90,
        background: 'rgba(0,0,0,0.35)',
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'stretch',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Profile"
        style={{
          background: tokens.paper,
          width: 380,
          maxWidth: '100vw',
          height: '100%',
          padding: '24px 24px 28px',
          boxShadow: '-10px 0 40px rgba(0,0,0,0.25)',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          overflowY: 'auto',
        }}
      >
        {/* header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontFamily: tokens.serif, fontSize: 22, fontWeight: 500, color: tokens.ink }}>
            Profile
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: tokens.ink2, padding: 4 }}
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        {/* user */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            paddingBottom: 18,
            borderBottom: `1px solid ${tokens.ruleSoft}`,
          }}
        >
          <Avatar name={user?.username || '?'} size={56} scope="user" />
          <div>
            <div style={{ fontFamily: tokens.serif, fontSize: 24, color: tokens.ink }}>{user?.username}</div>
            <div style={{ fontFamily: tokens.sans, fontSize: 12, color: tokens.ink3 }}>{user?.email}</div>
          </div>
        </div>

        {/* your person */}
        <div>
          <div
            style={{
              fontFamily: tokens.serif,
              fontSize: 16,
              fontStyle: 'italic',
              color: tokens.ink2,
              marginBottom: 10,
            }}
          >
            Your person
          </div>

          {/* pending invites received */}
          {pendingInvites.length > 0 && pendingInvites.map((inv) => (
            <div key={inv.id}
              style={{
                padding: '12px 14px',
                border: `1px solid ${tokens.ruleSoft}`,
                borderLeft: `3px solid ${tokens.couple}`,
                borderRadius: 6,
                marginBottom: 8,
              }}
            >
              <div style={{ fontFamily: tokens.serif, fontSize: 18, color: tokens.ink, marginBottom: 4 }}>
                {inv.from_user.username}
              </div>
              <div style={{ fontFamily: tokens.sans, fontSize: 12, color: tokens.ink3, marginBottom: 10 }}>
                invited you to link
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Btn variant="primary" scope="couple" size="sm" disabled={acceptPending}
                  onClick={() => acceptInvite(undefined, { onSuccess: () => { addToast('Linked!', 'success'); refetchCouple(); } })}>
                  Accept
                </Btn>
                <Btn variant="ghost" size="sm" disabled={declinePending}
                  onClick={() => declineInvite(undefined, { onSuccess: () => addToast('Declined', 'info') })}>
                  Decline
                </Btn>
              </div>
            </div>
          ))}

          {/* active couple */}
          {isLinked && partner && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '12px 14px',
                border: `1px solid ${tokens.ruleSoft}`,
                borderLeft: `3px solid ${tokens.couple}`,
                borderRadius: 6,
              }}
            >
              {user && <AvatarPair meName={user.username} partnerName={partner.username} size={32} />}
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: tokens.serif, fontSize: 20, color: tokens.ink }}>{partner.username}</div>
                {linkedSince && (
                  <div style={{ fontFamily: tokens.sans, fontSize: 12, color: tokens.ink3 }}>linked since {linkedSince}</div>
                )}
              </div>
              <Btn variant="danger" size="sm"
                disabled={unlinkPending}
                onClick={() => requestUnlink(undefined, {
                  onSuccess: () => { addToast('Unlink requested. Waiting for partner.', 'info'); refetchCouple(); },
                })}>
                Unlink
              </Btn>
            </div>
          )}

          {/* pending outgoing invite */}
          {isPending && (
            <div
              style={{
                padding: '12px 14px',
                border: `1px solid ${tokens.ruleSoft}`,
                borderRadius: 6,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontFamily: tokens.sans, fontSize: 13, color: tokens.ink2 }}>
                  Waiting for {partner?.username || 'them'} to accept
                </div>
              </div>
              <Btn variant="ghost" size="sm" disabled={declinePending}
                onClick={() => declineInvite(undefined, { onSuccess: () => { addToast('Invite cancelled', 'info'); refetchCouple(); } })}>
                Cancel
              </Btn>
            </div>
          )}

          {/* unlink pending */}
          {isUnlinkPending && partner && (
            <div
              style={{
                padding: '12px 14px',
                border: `1px solid ${tokens.couple}44`,
                borderRadius: 6,
              }}
            >
              <div style={{ fontFamily: tokens.sans, fontSize: 13, color: tokens.ink2, marginBottom: 10 }}>
                Unlink in progress. Waiting for {partner.username}.
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Btn variant="soft" size="sm" disabled={cancelUnlinkPending}
                  onClick={() => cancelUnlink(undefined, { onSuccess: () => { addToast("You're still linked!", 'info'); refetchCouple(); } })}>
                  Cancel unlink
                </Btn>
                <Btn variant="danger" size="sm" disabled={unlinkPending}
                  onClick={() => requestUnlink(undefined, { onSuccess: () => { addToast('Unlink confirmed.', 'success'); refetchCouple(); } })}>
                  Confirm
                </Btn>
              </div>
            </div>
          )}

          {/* not linked */}
          {!isLinked && !isPending && !isUnlinkPending && pendingInvites.length === 0 && (
            <>
              {!showInviteForm ? (
                <div
                  style={{
                    padding: '14px 16px',
                    border: `1px dashed ${tokens.rule}`,
                    borderRadius: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    fontFamily: tokens.sans,
                    fontSize: 13,
                    color: tokens.ink3,
                  }}
                >
                  <span>Not linked yet.</span>
                  <Btn variant="primary" scope="couple" size="sm" icon="heart" onClick={() => setShowInviteForm(true)}>
                    Invite
                  </Btn>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {(['username', 'email'] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setInviteType(t)}
                        style={{
                          flex: 1,
                          padding: '6px 10px',
                          borderRadius: 6,
                          border: `1px solid ${inviteType === t ? tokens.couple : tokens.ruleSoft}`,
                          background: inviteType === t ? tokens.coupleSoft : 'transparent',
                          color: inviteType === t ? tokens.couple : tokens.ink3,
                          fontFamily: tokens.sans,
                          fontSize: 12,
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        {t === 'username' ? 'By username' : 'By email'}
                      </button>
                    ))}
                  </div>
                  <input
                    type={inviteType === 'email' ? 'email' : 'text'}
                    placeholder={inviteType === 'email' ? 'partner@example.com' : 'partner_username'}
                    value={inviteInput}
                    onChange={(e) => setInviteInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleInvite(); }}
                    style={{
                      width: '100%',
                      background: tokens.paper2,
                      border: `1px solid ${tokens.ruleSoft}`,
                      borderRadius: 6,
                      padding: '8px 12px',
                      color: tokens.ink,
                      fontFamily: tokens.sans,
                      fontSize: 14,
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Btn variant="ghost" size="sm" onClick={() => { setShowInviteForm(false); setInviteInput(''); }}>Cancel</Btn>
                    <Btn variant="primary" scope="couple" size="sm" icon="heart" disabled={!inviteInput.trim() || invitePending} onClick={handleInvite}>
                      {invitePending ? 'Sending…' : 'Send invite'}
                    </Btn>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* settings */}
        <div>
          <div
            style={{
              fontFamily: tokens.serif,
              fontSize: 16,
              fontStyle: 'italic',
              color: tokens.ink2,
              marginBottom: 4,
            }}
          >
            Settings
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {[
              { label: 'Notifications', action: undefined },
              { label: 'Privacy', action: undefined },
              { label: 'Sign out', action: handleLogout },
            ].map(({ label, action }) => (
              <button
                key={label}
                onClick={action}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: action ? 'pointer' : 'default',
                  fontFamily: tokens.sans,
                  fontSize: 14,
                  color: label === 'Sign out' ? tokens.couple : tokens.ink,
                  padding: '12px 0',
                  textAlign: 'left',
                  borderBottom: `1px solid ${tokens.ruleSoft}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>{label}</span>
                <Icon name="chev" size={14} stroke={tokens.ink4} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
