import { Button, GlassmorphicCard, LoadingSpinner } from './shared-components';
import type { Letter } from '../types/auth';

interface LetterDetailViewProps {
  letter: Letter | null;
  isLoading?: boolean;
  onClose: () => void;
  onArchive?: (letterId: string) => void;
  onReply?: (recipientId: number) => void;
  isArchiving?: boolean;
}

// Font style mapping
const fontStyleMap: Record<string, string> = {
  cursive: 'font-cursive',
  handwritten: 'font-handwritten',
  typewriter: 'font-mono',
  elegant: 'font-serif',
  modern: 'font-sans',
};

// Color theme mapping
const colorThemeMap: Record<string, { bg: string; border: string; text: string }> = {
  romantic_red: { bg: 'bg-red-900/30', border: 'border-red-500/50', text: 'text-red-200' },
  soft_pink: { bg: 'bg-pink-900/30', border: 'border-pink-500/50', text: 'text-pink-200' },
  sunset_orange: { bg: 'bg-orange-900/30', border: 'border-orange-500/50', text: 'text-orange-200' },
  midnight_blue: { bg: 'bg-blue-900/30', border: 'border-blue-500/50', text: 'text-blue-200' },
  golden: { bg: 'bg-yellow-900/30', border: 'border-yellow-500/50', text: 'text-yellow-200' },
  lavender: { bg: 'bg-purple-900/30', border: 'border-purple-500/50', text: 'text-purple-200' },
  ocean_blue: { bg: 'bg-cyan-900/30', border: 'border-cyan-500/50', text: 'text-cyan-200' },
  emerald_green: { bg: 'bg-emerald-900/30', border: 'border-emerald-500/50', text: 'text-emerald-200' },
};

export default function LetterDetailView({
  letter,
  isLoading = false,
  onClose,
  onArchive,
  onReply,
  isArchiving = false,
}: LetterDetailViewProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <LoadingSpinner className="mx-auto mb-4" />
          <p className="text-gray-300">Loading letter...</p>
        </div>
      </div>
    );
  }

  if (!letter) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-400">Letter not found</p>
        <Button onClick={onClose} className="mt-4">
          Back
        </Button>
      </div>
    );
  }

  const theme = colorThemeMap[letter.color_theme] || colorThemeMap.romantic_red;
  const fontClass = fontStyleMap[letter.font_style] || 'font-serif';
  const senderName = letter.is_anonymous 
    ? 'Secret Admirer' 
    : letter.sender_first_name || letter.sender_name || 'Your Partner';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white text-2xl"
        >
          ← Back
        </button>
        <div className="flex gap-2">
          {letter.is_read && (
            <span className="px-3 py-1 bg-green-500/20 border border-green-500/50 text-green-300 text-xs font-semibold rounded-full">
              ✓ Read
            </span>
          )}
          {letter.delivery_mode === 'always' && (
            <span className="px-3 py-1 bg-purple-500/20 border border-purple-500/50 text-purple-300 text-xs font-semibold rounded-full">
              💕 Archive
            </span>
          )}
        </div>
      </div>

      {/* Letter Content */}
      <GlassmorphicCard
        className={`p-8 ${theme.bg} border ${theme.border} relative overflow-hidden`}
      >
        {/* Decorative background */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-pink-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl" />

        {/* Content */}
        <div className="relative z-10">
          {/* Emoji and Sender */}
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">{letter.emoji}</div>
            <p className="text-sm text-gray-400 mb-2">From</p>
            <h2 className="text-3xl font-bold text-white mb-2">{senderName}</h2>
            {letter.subject && (
              <p className={`text-2xl font-semibold ${theme.text}`}>{letter.subject}</p>
            )}
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent mb-6" />

          {/* Letter Content */}
          <div
            className={`${fontClass} ${theme.text} text-lg leading-relaxed whitespace-pre-wrap mb-8`}
          >
            {letter.content}
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent mb-6" />

          {/* Metadata */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-sm">
            <div>
              <p className="text-gray-500 text-xs mb-1">SENT</p>
              <p className="text-white font-semibold">
                {new Date(letter.sent_at).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-xs mb-1">MOOD</p>
              <p className="text-white font-semibold capitalize">{letter.mood}</p>
            </div>
            <div>
              <p className="text-gray-500 text-xs mb-1">TONE</p>
              <p className="text-white font-semibold capitalize">
                {letter.tone.replace(/_/g, ' ')}
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-xs mb-1">STYLE</p>
              <p className="text-white font-semibold capitalize">
                {letter.font_style.replace(/_/g, ' ')}
              </p>
            </div>
          </div>

          {letter.is_read && letter.read_at && (
            <div className="mt-6 text-center text-sm text-gray-400">
              <p>✓ Read on {new Date(letter.read_at).toLocaleDateString()}</p>
            </div>
          )}
        </div>
      </GlassmorphicCard>

      {/* Action Buttons */}
      <div className="flex gap-3 justify-end flex-wrap">
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
        {onReply && (
          <Button variant="secondary" onClick={() => onReply(letter.sender)}>
            💌 Reply
          </Button>
        )}
        {onArchive && (
          <Button
            variant="secondary"
            onClick={() => onArchive(letter.id)}
            isLoading={isArchiving}
          >
            Archive
          </Button>
        )}
      </div>
    </div>
  );
}
