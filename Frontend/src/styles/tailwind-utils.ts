/**
 * Tailwind CSS Utility Classes
 * Centralized design system for consistent styling across the app
 */

export const tailwindUtils = {
  // ==================== Backgrounds ====================
  gradientBg: {
    primary: 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900',
    secondary: 'bg-gradient-to-br from-slate-800/50 to-purple-900/20',
    card: 'bg-slate-800/40',
  },

  // ==================== Borders ====================
  border: {
    primary: 'border border-purple-500/30',
    secondary: 'border border-purple-500/20',
    highlight: 'border border-pink-500/30',
  },

  // ==================== Cards ====================
  card: {
    base: 'bg-slate-800/40 backdrop-blur-2xl rounded-2xl border border-purple-500/30 shadow-xl',
    large: 'bg-slate-800/40 backdrop-blur-2xl rounded-3xl border border-purple-500/30 shadow-2xl p-8',
    hover: 'hover:shadow-2xl hover:border-pink-500/50 transition-all',
  },

  // ==================== Buttons ====================
  button: {
    primary: 'bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-3.5 rounded-xl transition transform hover:scale-[1.02] disabled:scale-100 shadow-lg hover:shadow-xl',
    secondary: 'bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/50 text-purple-200 hover:text-purple-100 font-semibold py-3 rounded-xl transition',
    outline: 'border-2 border-purple-500/50 hover:border-pink-500 text-gray-300 hover:text-white font-semibold py-3.5 rounded-xl transition backdrop-blur-sm hover:bg-purple-500/10',
    danger: 'bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-200 hover:text-red-100 font-semibold py-2 px-4 rounded-lg transition',
    small: 'px-3 py-1.5 text-sm font-medium rounded-lg transition',
  },

  // ==================== Input Fields ====================
  input: {
    base: 'w-full px-5 py-3.5 bg-slate-700/50 text-white rounded-xl border border-purple-500/30 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/30 focus:outline-none transition backdrop-blur-sm placeholder-gray-500 font-medium',
    small: 'w-full px-4 py-2.5 bg-slate-700/50 text-white rounded-lg border border-purple-500/30 focus:border-pink-500 focus:outline-none transition',
  },

  // ==================== Text ====================
  text: {
    headingLg: 'text-5xl font-bold',
    headingMd: 'text-3xl font-bold',
    headingSm: 'text-2xl font-bold',
    bodySm: 'text-sm text-gray-300',
    muted: 'text-gray-400',
  },

  // ==================== Gradients ====================
  gradientText: {
    primary: 'bg-gradient-to-r from-pink-400 via-purple-400 to-pink-400 bg-clip-text text-transparent',
    secondary: 'bg-gradient-to-r from-pink-300 to-purple-300 bg-clip-text text-transparent',
  },

  // ==================== Status Badges ====================
  badge: {
    success: 'bg-green-500/20 text-green-300 border border-green-500/50 px-3 py-1 rounded-lg text-xs font-semibold',
    warning: 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/50 px-3 py-1 rounded-lg text-xs font-semibold',
    error: 'bg-red-500/20 text-red-300 border border-red-500/50 px-3 py-1 rounded-lg text-xs font-semibold',
    info: 'bg-blue-500/20 text-blue-300 border border-blue-500/50 px-3 py-1 rounded-lg text-xs font-semibold',
    neutral: 'bg-slate-600/50 text-slate-200 border border-slate-500/50 px-3 py-1 rounded-lg text-xs font-semibold',
  },

  // ==================== Modals ====================
  modal: {
    overlay: 'fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50',
    container: 'bg-slate-800/80 backdrop-blur-xl rounded-2xl border border-purple-500/30 shadow-2xl p-8 max-w-md w-full max-h-96 overflow-y-auto',
  },

  // ==================== Sections ====================
  section: {
    header: 'bg-gradient-to-r from-pink-600/20 to-purple-600/20 backdrop-blur-md border-b border-purple-500/20 sticky top-0 z-40',
    headerContent: 'max-w-7xl mx-auto px-4 py-6',
  },

  // ==================== Empty States ====================
  emptyState: {
    container: 'text-center py-12 bg-slate-800/50 rounded-2xl border border-purple-500/20 backdrop-blur-sm',
    icon: 'text-6xl mb-4',
    title: 'text-2xl font-bold text-white mb-2',
    description: 'text-gray-400 mb-6',
  },

  // ==================== Grid & Layout ====================
  grid: {
    twoCol: 'grid grid-cols-2 gap-4',
    threeCol: 'grid grid-cols-3 gap-4',
    responsive: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6',
  },

  // ==================== Animations ====================
  animation: {
    pulse: 'animate-pulse',
    spin: 'animate-spin',
    bounce: 'animate-bounce',
    shimmer: 'animate-shimmer',
  },

  // ==================== Tooltips & Helpers ====================
  loading: 'w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin',
  divider: 'h-px bg-gradient-to-r from-purple-500/0 via-purple-500/30 to-purple-500/0',
};

/**
 * Combines multiple utility classes
 */
export function combineClasses(...classes: (string | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

/**
 * Quick component style combinations
 */
export const componentStyles = {
  // Card with hover effect
  hoverCard: combineClasses(tailwindUtils.card.base, tailwindUtils.card.hover),

  // Full-width button styles
  buttonPrimary: tailwindUtils.button.primary,
  buttonSecondary: tailwindUtils.button.secondary,
  buttonOutline: tailwindUtils.button.outline,

  // Page wrapper
  pageWrapper: combineClasses(
    'min-h-screen',
    tailwindUtils.gradientBg.primary,
    'relative overflow-hidden'
  ),

  // Main container
  mainContainer: 'max-w-7xl mx-auto px-4 py-8',

  // Form group
  formGroup: 'space-y-5',

  // Grid cards
  gridCards: tailwindUtils.grid.responsive,
};
