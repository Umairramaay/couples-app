import { useState } from 'react';
import { Button, GlassmorphicCard, LoadingSpinner, EmptyState } from './shared-components';
import type { Letter } from '../types/auth';

interface LetterArchiveViewProps {
  sentLetters: Letter[];
  coupleArchiveLetters: Letter[];
  isLoadingSent?: boolean;
  isLoadingArchive?: boolean;
  onLetterClick: (letter: Letter) => void;
  onArchiveLetter?: (letterId: string) => void;
  isArchiving?: boolean;
}

type TabType = 'sent' | 'archive';

export default function LetterArchiveView({
  sentLetters,
  coupleArchiveLetters,
  isLoadingSent = false,
  isLoadingArchive = false,
  onLetterClick,
  onArchiveLetter,
  isArchiving = false,
}: LetterArchiveViewProps) {
  const [activeTab, setActiveTab] = useState<TabType>('sent');
  const [sortBy, setSortBy] = useState<'recent' | 'oldest'>('recent');

  // Sort letters
  const sortLetters = (letters: Letter[]) => {
    return [...letters].sort((a, b) => {
      const aDate = new Date(a.sent_at).getTime();
      const bDate = new Date(b.sent_at).getTime();
      return sortBy === 'recent' ? bDate - aDate : aDate - bDate;
    });
  };

  const displayedLetters = activeTab === 'sent'
    ? sortLetters(sentLetters)
    : sortLetters(coupleArchiveLetters);

  const isLoading = activeTab === 'sent' ? isLoadingSent : isLoadingArchive;

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex gap-3 mb-6 flex-wrap items-center">
        <button
          onClick={() => setActiveTab('sent')}
          className={`px-6 py-3 rounded-xl font-semibold transition ${
            activeTab === 'sent'
              ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg'
              : 'bg-slate-800/40 backdrop-blur border border-purple-500/30 text-gray-300 hover:border-pink-500/30'
          }`}
        >
          📬 My Sent ({sentLetters.length})
        </button>
        <button
          onClick={() => setActiveTab('archive')}
          className={`px-6 py-3 rounded-xl font-semibold transition ${
            activeTab === 'archive'
              ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg'
              : 'bg-slate-800/40 backdrop-blur border border-purple-500/30 text-gray-300 hover:border-pink-500/30'
          }`}
        >
          💕 Couple Archive ({coupleArchiveLetters.length})
        </button>
        <div className="ml-auto">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'oldest')}
            className="px-4 py-2 bg-slate-700/50 text-white rounded-lg border border-purple-500/30 focus:border-pink-500 focus:outline-none transition text-sm"
          >
            <option value="recent">Most Recent</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <GlassmorphicCard className="p-12 text-center">
          <LoadingSpinner className="mx-auto mb-4" />
          <p className="text-gray-300">Loading letters...</p>
        </GlassmorphicCard>
      )}

      {/* Empty State */}
      {!isLoading && displayedLetters.length === 0 && (
        <EmptyState
          icon={activeTab === 'sent' ? '📬' : '💕'}
          title={activeTab === 'sent' ? 'No Sent Letters Yet' : 'Empty Archive'}
          description={activeTab === 'sent'
            ? 'Letters you send will appear here'
            : 'No letters in your couple archive yet'
          }
        />
      )}

      {/* Letters List */}
      {!isLoading && displayedLetters.length > 0 && (
        <div className="space-y-4">
          {displayedLetters.map((letter) => (
          <div
            key={letter.id}
            className="p-5 hover:bg-slate-700/40 transition cursor-pointer group border-l-4 border-l-purple-500 rounded-xl bg-slate-700/20 border border-purple-500/20 backdrop-blur-sm"
            onClick={() => onLetterClick(letter)}
          >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-3xl">{letter.emoji}</span>
                    <div className="flex-1">
                      {letter.subject && (
                        <h3 className="text-lg font-bold text-white group-hover:text-pink-300 transition">
                          {letter.subject}
                        </h3>
                      )}
                      <p className="text-sm text-gray-400">
                        {activeTab === 'sent' ? 'To' : 'From'}{' '}
                        <span className="text-white font-semibold">
                          {letter.is_anonymous && activeTab !== 'sent'
                            ? 'Secret Admirer'
                            : activeTab === 'sent'
                            ? (letter.recipient_first_name || letter.recipient_display_name || 'Your Partner')
                            : (letter.sender_first_name || letter.sender_name || 'Your Partner')}
                        </span>
                      </p>
                    </div>
                  </div>
                  {letter.content && letter.content.length > 0 && (
                    <p className="text-gray-300 text-sm line-clamp-2">
                      {letter.content}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-end gap-3">
                  <span className="text-xs text-gray-400 font-medium">
                    {formatDate(letter.sent_at)}
                  </span>
                  <div className="flex items-center gap-2">
                    {letter.is_read && (
                      <span className="px-2 py-1 bg-green-500/20 border border-green-500/50 text-green-300 text-xs font-semibold rounded-full">
                        ✓ Read
                      </span>
                    )}
                    {!letter.is_read && activeTab === 'sent' && (
                      <span className="px-2 py-1 bg-yellow-500/20 border border-yellow-500/50 text-yellow-300 text-xs font-semibold rounded-full">
                        ⏳ Pending
                      </span>
                    )}
                    {letter.delivery_mode === 'always' && (
                      <span className="px-2 py-1 bg-purple-500/20 border border-purple-500/50 text-purple-300 text-xs font-semibold rounded-full">
                        💕 Archive
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Details on hover */}
              <div className="mt-3 pt-3 border-t border-purple-500/20 opacity-0 group-hover:opacity-100 transition space-y-2">
                <div className="flex gap-4 text-xs text-gray-400">
                  <span>Mood: {letter.mood}</span>
                  <span>Tone: {letter.tone.replace(/_/g, ' ')}</span>
                </div>
                {onArchiveLetter && (
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onArchiveLetter(letter.id);
                      }}
                      isLoading={isArchiving}
                      className="flex-1 text-xs py-1 px-2 h-auto"
                    >
                      Archive
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
