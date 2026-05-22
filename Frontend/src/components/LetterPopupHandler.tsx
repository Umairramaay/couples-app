import { useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useUnreadLetterPopups, useMarkLetterAsRead } from '../hooks/useLetter';
import { useCurrentUser } from '../hooks/useAuth';
import { LetterViewer } from './LetterViewer';
import type { Letter } from '../types/auth';

export default function LetterPopupHandler() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const scope = searchParams.get('scope') || 'couple';
  const pollingEnabled = scope !== 'user' || location.pathname.startsWith('/letters');

  const { data: unreadPopups = [] } = useUnreadLetterPopups({ enabled: pollingEnabled });
  const { mutate: markRead } = useMarkLetterAsRead();
  const { data: user } = useCurrentUser();

  // IDs already queued/shown so we don't re-queue on each poll
  const queuedIdsRef = useRef<Set<string>>(new Set());
  const [queue, setQueue] = useState<Letter[]>([]);

  useEffect(() => {
    if (!pollingEnabled) return;

    const unread = unreadPopups.filter((l) => !l.is_read);
    const newOnes = unread.filter((l) => !queuedIdsRef.current.has(l.id));

    if (newOnes.length > 0) {
      newOnes.forEach((l) => queuedIdsRef.current.add(l.id));
      setQueue((prev) => [...prev, ...newOnes]);
    }
  }, [unreadPopups, pollingEnabled]);

  const current = queue[0] ?? null;

  const handleClose = () => {
    if (current) {
      markRead(current.id);
      setQueue((prev) => prev.slice(1));
    }
  };

  if (!current || !user) return null;

  return (
    <LetterViewer
      letter={current}
      currentUserId={user.id}
      onClose={handleClose}
    />
  );
}
