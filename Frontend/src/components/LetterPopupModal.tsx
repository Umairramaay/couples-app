import { useState } from 'react';
import { Button, GlassmorphicCard } from './shared-components';
import type { Letter } from '../types/auth';

interface LetterPopupModalProps {
  letter: Letter;
  onRead: (letterId: string) => void;
  isLoading?: boolean;
}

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

// Font style mapping
const fontStyleMap: Record<string, string> = {
  cursive: 'font-cursive',
  handwritten: 'font-handwritten',
  typewriter: 'font-mono',
  elegant: 'font-serif',
  modern: 'font-sans',
};

// Reveal emotion emoji map
const revealEmotionMap: Record<string, string> = {
  i_love_you: '❤️',
  i_miss_you: '💭',
  thinking_of_you: '💭',
  i_appreciate_you: '🙏',
  i_need_you: '🤍',
  i_am_sorry: '💔',
  lets_reconnect: '🔄',
  custom: '✨',
};

export default function LetterPopupModal({
  letter,
  onRead,
  isLoading = false,
}: LetterPopupModalProps) {
  const [isConfirming, setIsConfirming] = useState(false);

  const theme = colorThemeMap[letter.color_theme] || colorThemeMap.romantic_red;
  const fontClass = fontStyleMap[letter.font_style] || 'font-serif';
  const senderName = letter.is_anonymous 
    ? 'Secret Admirer' 
    : letter.sender_first_name || letter.sender_name || 'Your Partner';
  const emoji = letter.emoji || revealEmotionMap[letter.reveal_emotion] || '💌';

  // Debug log
  console.log('📬 Displaying letter popup:', {
    id: letter.id,
    subject: letter.subject,
    content: letter.content ? `${letter.content.substring(0, 50)}...` : 'NO CONTENT',
    contentLength: letter.content?.length,
    senderName,
    emoji,
    isAnonymous: letter.is_anonymous,
  });

  const handleRead = () => {
    setIsConfirming(true);
    console.log('⏳ Sending mark as read request to backend...');
    onRead(letter.id);
    // Modal will close automatically when backend confirms
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <GlassmorphicCard
        className={`w-full max-w-2xl my-8 flex flex-col max-h-[90vh] ${theme.bg} border ${theme.border} relative`}
      >
        {/* Decorative background elements */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-pink-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl" />

        {/* Content wrapper with proper scrolling */}
        <div className="relative z-10 flex flex-col h-full overflow-hidden">
          {/* Header - Fixed */}
          <div className="flex-shrink-0 px-8 pt-8 pb-4 text-center">
            <div className="text-6xl mb-3 animate-bounce">{emoji}</div>
            <p className="text-sm text-gray-400 mb-1">Letter from</p>
            <h2 className="text-2xl font-bold text-white mb-2">{senderName}</h2>
            {letter.subject && (
              <p className={`text-xl font-semibold ${theme.text}`}>{letter.subject}</p>
            )}
          </div>

          {/* Divider */}
          <div className="flex-shrink-0 h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent mx-8" />

          {/* Letter content - Scrollable area */}
          <div className="flex-1 overflow-y-auto px-8 py-6">
            <div
              className={`${fontClass} ${theme.text} text-lg leading-relaxed whitespace-pre-wrap text-left`}
            >
              {letter.content ? (
                letter.content
              ) : (
                <p className="text-gray-400 italic text-center">✨ A special message awaits...</p>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="flex-shrink-0 h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent mx-8" />

          {/* Metadata - Fixed */}
          <div className="flex-shrink-0 px-8 py-4 text-center text-sm text-gray-400 space-y-1">
            <p>Sent {new Date(letter.sent_at).toLocaleDateString()}</p>
            <p className="text-xs capitalize">
              Mood: {letter.mood} • Tone: {letter.tone.replace(/_/g, ' ')}
            </p>
          </div>

          {/* Button - Fixed at bottom */}
          <div className="flex-shrink-0 px-8 pb-8">
            <Button
              size="lg"
              onClick={handleRead}
              isLoading={isConfirming || isLoading}
              className="w-full"
            >
              💌 Mark as Read
            </Button>
          </div>
        </div>
      </GlassmorphicCard>
    </div>
  );
}
