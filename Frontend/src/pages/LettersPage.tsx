import { useState } from 'react';
import { tokens } from '../styles/tokens';
import { useCurrentUser } from '../hooks/useAuth';
import { useCurrentCouple } from '../hooks/useCouple';
import {
  useAllLetters,
  useSendLetter,
  useMarkLetterAsRead,
  useArchiveLetter,
} from '../hooks/useLetter';
import { useToast } from '../context/ToastContext';

import { SectionHead } from '../components/ui/SectionHead';
import { SubTabs } from '../components/ui/SubTabs';
import { Empty } from '../components/ui/Empty';
import { Btn } from '../components/ui/Btn';
import { Envelope } from '../components/Envelope';
import { LetterViewer } from '../components/LetterViewer';
import { ComposeLetter } from '../components/ComposeLetter';

import type { Letter } from '../types/auth';

export default function LettersPage() {
  const { data: user } = useCurrentUser();
  const { data: couple } = useCurrentCouple();
  const { addToast } = useToast();

  const { data: letters = [], isLoading } = useAllLetters();
  const { mutate: sendLetter, isPending: sending } = useSendLetter();
  const { mutate: markAsRead } = useMarkLetterAsRead();
  const { mutate: archiveLetter } = useArchiveLetter();

  const [mailboxTab, setMailboxTab] = useState<'inbox' | 'sent'>('inbox');
  const [composing, setComposing] = useState(false);
  const [openedLetter, setOpenedLetter] = useState<Letter | null>(null);

  if (!user) return null;

  const isLinked = couple?.status === 'active';
  const partner = user && couple
    ? user.id === couple.user_a?.id ? couple.user_b : couple.user_a
    : null;

  const inbox = letters.filter((l) => l.recipient === user.id);
  const sent  = letters.filter((l) => l.sender  === user.id);
  const list  = mailboxTab === 'inbox' ? inbox : sent;

  const handleOpen = (letter: Letter) => {
    setOpenedLetter(letter);
    if (!letter.is_read && letter.recipient === user.id) {
      markAsRead(letter.id, {
        onError: () => addToast('Failed to mark as read', 'error'),
      });
    }
  };

  const handleSend = (data: any) => {
    if (!couple?.id || !partner?.id) {
      addToast('You need to be linked to send letters.', 'error');
      return;
    }
    sendLetter(
      { ...data, recipient: partner.id, couple: couple.id },
      {
        onSuccess: () => { setComposing(false); addToast('Letter sent.', 'success'); },
        onError: (err: any) => {
          const msg = err?.response?.data?.detail || err?.message || 'Failed to send letter';
          addToast(msg, 'error');
        },
      }
    );
  };

  const handleArchive = (id: string) => {
    archiveLetter(id, {
      onSuccess: () => { setOpenedLetter(null); addToast('Letter archived.', 'success'); },
      onError: () => addToast('Failed to archive', 'error'),
    });
  };

  return (
    <div
      style={{
        background: tokens.paper,
        minHeight: '100%',
        padding: '32px 48px 80px',
        maxWidth: 1100,
        margin: '0 auto',
      }}
    >
      <SectionHead
        title="Letters"
        as="h1"
        size="lg"
        action={
          isLinked ? (
            <Btn variant="primary" scope="couple" size="sm" icon="pen" onClick={() => setComposing(true)}>
              Write a letter
            </Btn>
          ) : undefined
        }
      />

      {!isLinked ? (
        <div style={{ marginTop: 32 }}>
          <Empty
            title="Letters need a partner."
            sub="Invite your person to start exchanging letters."
          />
        </div>
      ) : (
        <>
          <div style={{ marginTop: 20, marginBottom: 28 }}>
            <SubTabs
              value={mailboxTab}
              onChange={(v) => setMailboxTab(v as 'inbox' | 'sent')}
              items={[
                { v: 'inbox', label: `From ${partner?.username || 'partner'}`, count: inbox.length },
                { v: 'sent',  label: 'Sent', count: sent.length },
              ]}
            />
          </div>

          {isLoading ? (
            <div style={{ fontFamily: tokens.sans, fontSize: 14, color: tokens.ink3, padding: '24px 0' }}>
              Loading letters…
            </div>
          ) : list.length > 0 ? (
            <div
              style={{
                display: 'grid',
                gap: 16,
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              }}
            >
              {list.map((l) => (
                <Envelope key={l.id} letter={l} currentUserId={user.id} onOpen={handleOpen} />
              ))}
            </div>
          ) : (
            <Empty
              title="No letters yet."
              sub="Letters are slow. They land like a small surprise."
              action={
                <Btn variant="primary" scope="couple" size="sm" icon="pen" onClick={() => setComposing(true)}>
                  Write the first one
                </Btn>
              }
            />
          )}
        </>
      )}

      {/* modals */}
      {openedLetter && (
        <LetterViewer
          letter={openedLetter}
          currentUserId={user.id}
          onClose={() => setOpenedLetter(null)}
          onArchive={handleArchive}
          onReply={() => { setOpenedLetter(null); setComposing(true); }}
        />
      )}

      {composing && (
        <ComposeLetter
          onClose={() => setComposing(false)}
          onSend={handleSend}
          partnerName={partner?.username || 'partner'}
          isSending={sending}
        />
      )}
    </div>
  );
}
