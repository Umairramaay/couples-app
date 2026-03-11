import { useState } from 'react';
import {
  useSendLetter,
  useMarkLetterAsRead,
  useArchiveLetter,
  useSentOneTimeLetters,
  useCoupleLetterArchive,
  useLetterDetail,
} from '../hooks/useLetter';
import { useCurrentUser } from '../hooks/useAuth';
import { useCurrentCouple } from '../hooks/useCouple';
import { useToast } from '../context/ToastContext';
import LetterComposeForm from '../components/LetterComposeForm';
import LetterArchiveView from '../components/LetterArchiveView';
import LetterDetailView from '../components/LetterDetailView';
import { Button, GlassmorphicCard, SectionHeader, EmptyState } from '../components/shared-components';
import { componentStyles } from '../styles/tailwind-utils';
import type { CreateLetterRequest, Letter } from '../types/auth';

type ViewMode = 'browse' | 'compose' | 'detail';

export default function LettersPage() {
  const { addToast } = useToast();
  const { data: user } = useCurrentUser();
  const { data: couple } = useCurrentCouple();

  // Queries
  const { data: sentLetters = [], isLoading: loadingSent } = useSentOneTimeLetters();
  const { data: coupleArchive = [], isLoading: loadingArchive } = useCoupleLetterArchive();

  // Mutations
  const { mutate: sendLetter, isPending: sendingLetter } = useSendLetter();
  const { mutate: markAsRead, isPending: markingAsRead } = useMarkLetterAsRead();
  const { mutate: archiveLetter, isPending: archivingLetter } = useArchiveLetter();

  // State
  const [viewMode, setViewMode] = useState<ViewMode>('browse');
  const [selectedLetterId, setSelectedLetterId] = useState<string | null>(null);
  const { data: selectedLetter, isLoading: loadingDetail } = useLetterDetail(selectedLetterId);

  const hasCouple = couple && couple.status === 'active';

  // Determine the recipient (the other user in the couple)
  const otherUserId = user?.id === couple?.user_a?.id ? couple?.user_b?.id : couple?.user_a?.id;
  const otherUserName = user?.id === couple?.user_a?.id ? couple?.user_b?.username : couple?.user_a?.username;

  const handleSendLetter = (letterData: CreateLetterRequest) => {
    if (!user?.id) {
      addToast('User not found', 'error');
      return;
    }

    if (!hasCouple) {
      addToast('You must be in an active couple to send letters', 'error');
      return;
    }

    // Ensure couple is set
    const dataWithCouple = {
      ...letterData,
      couple: couple!.id,
    };

    sendLetter(dataWithCouple, {
      onSuccess: () => {
        addToast('💌 Letter sent successfully!', 'success');
        setViewMode('browse');
      },
      onError: (error: any) => {
        const errorMsg =
          error?.response?.data?.detail ||
          error?.response?.data?.non_field_errors?.[0] ||
          error?.message ||
          'Failed to send letter';
        addToast(errorMsg, 'error');
      },
    });
  };

  const handleLetterClick = (letter: Letter) => {
    setSelectedLetterId(letter.id);
    setViewMode('detail');
  };

  const handleMarkAsRead = (letterId: string) => {
    markAsRead(letterId, {
      onSuccess: () => {
        addToast('✓ Letter marked as read', 'success');
        setViewMode('browse');
        setSelectedLetterId(null);
      },
      onError: () => {
        addToast('Failed to mark letter as read', 'error');
      },
    });
  };

  const handleArchiveLetter = (letterId: string) => {
    archiveLetter(letterId, {
      onSuccess: () => {
        addToast('📦 Letter archived', 'success');
        if (viewMode === 'detail') {
          setViewMode('browse');
          setSelectedLetterId(null);
        }
      },
      onError: () => {
        addToast('Failed to archive letter', 'error');
      },
    });
  };

  const handleReply = (recipientId: number) => {
    setViewMode('compose');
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
        title="💌 Love Letters"
        subtitle="Send beautiful messages to your partner"
      />

      <div className={componentStyles.mainContainer}>
        {!hasCouple && (
          <GlassmorphicCard className="p-6 mb-6 border-yellow-500/30 bg-yellow-500/10">
            <p className="text-yellow-300">
              ⚠️ You need to be in an active couple to use the Letters feature
            </p>
          </GlassmorphicCard>
        )}

        {/* Browse View */}
        {viewMode === 'browse' && (
          <div className="space-y-8">
            {/* Action Buttons */}
            <div className="flex gap-3 flex-wrap">
              {hasCouple && (
                <Button
                  onClick={() => setViewMode('compose')}
                  size="lg"
                >
                  ✍️ Write a Letter
                </Button>
              )}
            </div>

            {/* Archive View */}
            <LetterArchiveView
              sentLetters={sentLetters}
              coupleArchiveLetters={coupleArchive}
              isLoadingSent={loadingSent}
              isLoadingArchive={loadingArchive}
              onLetterClick={handleLetterClick}
              onArchiveLetter={handleArchiveLetter}
              isArchiving={archivingLetter}
            />
          </div>
        )}

        {/* Compose View */}
        {viewMode === 'compose' && (
          <GlassmorphicCard className="p-8">
            <h2 className="text-2xl font-bold text-white mb-6">✍️ Compose Letter</h2>
            {hasCouple && (
              <LetterComposeForm
                onSubmit={handleSendLetter}
                onCancel={() => setViewMode('browse')}
                isLoading={sendingLetter}
                defaultRecipient={otherUserId}
                defaultCouple={couple?.id}
                recipientName={otherUserName}
              />
            )}
          </GlassmorphicCard>
        )}

        {/* Detail View */}
        {viewMode === 'detail' && (
          <GlassmorphicCard className="p-8">
            <LetterDetailView
              letter={selectedLetter}
              isLoading={loadingDetail}
              onClose={() => {
                setViewMode('browse');
                setSelectedLetterId(null);
              }}
              onArchive={handleArchiveLetter}
              onReply={handleReply}
              isArchiving={archivingLetter}
            />
          </GlassmorphicCard>
        )}
      </div>
    </div>
  );
}
