import { useState } from 'react';
import {
  Button,
  Input,
  GlassmorphicCard,
  LoadingSpinner,
} from './shared-components';
import type {
  CreateLetterRequest,
  DeliveryMode,
  Mood,
  Tone,
  FontStyle,
  ColorTheme,
  RevealEmotion,
} from '../types/auth';

interface LetterComposeFormProps {
  onSubmit: (data: CreateLetterRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
  defaultRecipient?: number;
  defaultCouple?: number;
  recipientName?: string;
}

// Enums for dropdowns
const DELIVERY_MODES = [
  { value: 'one_time' as DeliveryMode, label: '📬 One-Time (Surprise)', description: 'Auto-archives after reading' },
  { value: 'always' as DeliveryMode, label: '💕 Always (Archive)', description: 'Stays in couple archive' },
];

const MOODS = [
  { value: 'romantic' as Mood, label: '💕 Romantic' },
  { value: 'playful' as Mood, label: '😄 Playful' },
  { value: 'sincere' as Mood, label: '🤝 Sincere' },
  { value: 'apologetic' as Mood, label: '😔 Apologetic' },
  { value: 'grateful' as Mood, label: '🙏 Grateful' },
  { value: 'adventurous' as Mood, label: '🚀 Adventurous' },
  { value: 'vulnerable' as Mood, label: '💔 Vulnerable' },
  { value: 'humorous' as Mood, label: '😂 Humorous' },
];

const TONES = [
  { value: 'light_hearted' as Tone, label: '😊 Light-hearted' },
  { value: 'serious' as Tone, label: '😐 Serious' },
  { value: 'poetic' as Tone, label: '✍️ Poetic' },
  { value: 'casual' as Tone, label: '👋 Casual' },
  { value: 'formal' as Tone, label: '🎩 Formal' },
];

const FONT_STYLES = [
  { value: 'cursive' as FontStyle, label: '𝒞𝓊𝓇𝓈𝒾𝓋𝑒' },
  { value: 'handwritten' as FontStyle, label: '✍️ Handwritten' },
  { value: 'typewriter' as FontStyle, label: '🔤 Typewriter' },
  { value: 'elegant' as FontStyle, label: '✨ Elegant' },
  { value: 'modern' as FontStyle, label: '📱 Modern' },
];

const COLOR_THEMES = [
  { value: 'romantic_red' as ColorTheme, label: '❤️ Romantic Red', color: 'bg-red-600' },
  { value: 'soft_pink' as ColorTheme, label: '🌸 Soft Pink', color: 'bg-pink-500' },
  { value: 'sunset_orange' as ColorTheme, label: '🌅 Sunset Orange', color: 'bg-orange-500' },
  { value: 'midnight_blue' as ColorTheme, label: '🌙 Midnight Blue', color: 'bg-blue-900' },
  { value: 'golden' as ColorTheme, label: '✨ Golden', color: 'bg-yellow-500' },
  { value: 'lavender' as ColorTheme, label: '💜 Lavender', color: 'bg-purple-500' },
  { value: 'ocean_blue' as ColorTheme, label: '🌊 Ocean Blue', color: 'bg-cyan-500' },
  { value: 'emerald_green' as ColorTheme, label: '💚 Emerald', color: 'bg-emerald-500' },
];

const REVEAL_EMOTIONS = [
  { value: 'i_love_you' as RevealEmotion, label: '❤️ I Love You' },
  { value: 'i_miss_you' as RevealEmotion, label: '💭 I Miss You' },
  { value: 'thinking_of_you' as RevealEmotion, label: '💭 Thinking of You' },
  { value: 'i_appreciate_you' as RevealEmotion, label: '🙏 I Appreciate You' },
  { value: 'i_need_you' as RevealEmotion, label: '🤍 I Need You' },
  { value: 'i_am_sorry' as RevealEmotion, label: '💔 I Am Sorry' },
  { value: 'lets_reconnect' as RevealEmotion, label: '🔄 Let\'s Reconnect' },
  { value: 'custom' as RevealEmotion, label: '✨ Custom Message' },
];

export default function LetterComposeForm({
  onSubmit,
  onCancel,
  isLoading = false,
  defaultRecipient,
  defaultCouple,
  recipientName,
}: LetterComposeFormProps) {
  const [formData, setFormData] = useState<CreateLetterRequest>({
    recipient: defaultRecipient || 0,
    couple: defaultCouple || 0,
    recipient_display_name: recipientName || '',
    subject: '',
    content: '',
    delivery_mode: 'one_time',
    scheduled_for: null,
    mood: 'romantic',
    tone: 'poetic',
    font_style: 'elegant',
    color_theme: 'romantic_red',
    emoji: '💕',
    reveal_emotion: 'i_love_you',
    is_anonymous: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.content.trim()) {
      newErrors.content = 'Letter content is required';
    }
    if (formData.content.length < 10) {
      newErrors.content = 'Letter must be at least 10 characters';
    }
    if (!formData.recipient) {
      newErrors.recipient = 'Please select a recipient';
    }
    if (!formData.couple) {
      newErrors.couple = 'Couple information is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Subject */}
        <div>
          <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-2">
            Subject (Optional)
          </label>
          <Input
            type="text"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            placeholder="What is your letter about?"
            maxLength={200}
          />
        </div>

        {/* Recipient Display Name */}
        <div>
          <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-2">
            How to address your partner (Optional)
          </label>
          <Input
            type="text"
            value={formData.recipient_display_name || ''}
            onChange={(e) => setFormData({ ...formData, recipient_display_name: e.target.value })}
            placeholder="e.g., My Love, Sweetheart, Babe..."
            maxLength={100}
          />
          <p className="text-xs text-gray-400 mt-1">This is how you'll address them in the letter header</p>
        </div>

        {/* Content */}
        <div>
          <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-2">
            Your Message {formData.content.length > 0 && `(${formData.content.length})`}
          </label>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            placeholder="Write your heart out... 💌"
            rows={8}
            className="w-full px-5 py-3 bg-slate-700/50 text-white rounded-xl border border-purple-500/30 focus:border-pink-500 focus:outline-none transition backdrop-blur-sm placeholder-gray-500 font-medium resize-none"
          />
          {errors.content && <p className="text-red-400 text-sm mt-1">{errors.content}</p>}
        </div>

        {/* Delivery Mode */}
        <div>
          <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-3">
            Delivery Mode
          </label>
          <div className="space-y-2">
            {DELIVERY_MODES.map((mode) => (
              <label key={mode.value} className="flex items-center p-3 bg-slate-700/30 rounded-lg border border-purple-500/30 hover:border-pink-500/50 cursor-pointer transition">
                <input
                  type="radio"
                  name="delivery_mode"
                  value={mode.value}
                  checked={formData.delivery_mode === mode.value}
                  onChange={(e) => setFormData({ ...formData, delivery_mode: e.target.value as DeliveryMode })}
                  className="mr-3"
                />
                <div>
                  <p className="font-semibold text-white">{mode.label}</p>
                  <p className="text-sm text-gray-400">{mode.description}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Mood */}
        <div>
          <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-2">
            Mood
          </label>
          <select
            value={formData.mood}
            onChange={(e) => setFormData({ ...formData, mood: e.target.value as Mood })}
            className="w-full px-5 py-3 bg-slate-700/50 text-white rounded-xl border border-purple-500/30 focus:border-pink-500 focus:outline-none transition backdrop-blur-sm font-medium"
          >
            {MOODS.map((mood) => (
              <option key={mood.value} value={mood.value}>
                {mood.label}
              </option>
            ))}
          </select>
        </div>

        {/* Tone */}
        <div>
          <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-2">
            Tone
          </label>
          <select
            value={formData.tone}
            onChange={(e) => setFormData({ ...formData, tone: e.target.value as Tone })}
            className="w-full px-5 py-3 bg-slate-700/50 text-white rounded-xl border border-purple-500/30 focus:border-pink-500 focus:outline-none transition backdrop-blur-sm font-medium"
          >
            {TONES.map((tone) => (
              <option key={tone.value} value={tone.value}>
                {tone.label}
              </option>
            ))}
          </select>
        </div>

        {/* Font Style */}
        <div>
          <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-3">
            Font Style
          </label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {FONT_STYLES.map((style) => (
              <button
                key={style.value}
                type="button"
                onClick={() => setFormData({ ...formData, font_style: style.value })}
                className={`p-3 rounded-lg border transition ${
                  formData.font_style === style.value
                    ? 'bg-purple-600 border-pink-500'
                    : 'bg-slate-700/30 border-purple-500/30 hover:border-pink-500/50'
                }`}
              >
                <p className="text-sm font-semibold text-white">{style.label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Color Theme */}
        <div>
          <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-3">
            Color Theme
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {COLOR_THEMES.map((theme) => (
              <button
                key={theme.value}
                type="button"
                onClick={() => setFormData({ ...formData, color_theme: theme.value })}
                className={`p-4 rounded-lg border-2 transition ${
                  formData.color_theme === theme.value
                    ? 'border-white'
                    : 'border-transparent hover:border-gray-400'
                }`}
              >
                <div className={`${theme.color} w-full h-16 rounded-md mb-2`} />
                <p className="text-xs font-semibold text-white text-center">{theme.label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Emoji */}
        <div>
          <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-2">
            Emoji
          </label>
          <Input
            type="text"
            value={formData.emoji}
            onChange={(e) => setFormData({ ...formData, emoji: e.target.value })}
            placeholder="Choose an emoji 😊"
            maxLength={2}
          />
        </div>

        {/* Reveal Emotion */}
        <div>
          <label className="block text-sm font-semibold text-purple-300 tracking-wide mb-2">
            What does this letter express?
          </label>
          <select
            value={formData.reveal_emotion}
            onChange={(e) => setFormData({ ...formData, reveal_emotion: e.target.value as RevealEmotion })}
            className="w-full px-5 py-3 bg-slate-700/50 text-white rounded-xl border border-purple-500/30 focus:border-pink-500 focus:outline-none transition backdrop-blur-sm font-medium"
          >
            {REVEAL_EMOTIONS.map((emotion) => (
              <option key={emotion.value} value={emotion.value}>
                {emotion.label}
              </option>
            ))}
          </select>
        </div>

        {/* Anonymous */}
        <div className="flex items-center p-3 bg-slate-700/30 rounded-lg border border-purple-500/30">
          <input
            type="checkbox"
            checked={formData.is_anonymous}
            onChange={(e) => setFormData({ ...formData, is_anonymous: e.target.checked })}
            className="mr-3 w-5 h-5 cursor-pointer"
          />
          <label className="flex-1 cursor-pointer">
            <p className="font-semibold text-white">Send as Secret Admirer</p>
            <p className="text-sm text-gray-400">Your name won't be shown</p>
          </label>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 justify-end pt-4 border-t border-purple-500/20">
          <Button variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading}>
            💌 Send Letter
          </Button>
        </div>
      </form>
    </div>
  );
}
