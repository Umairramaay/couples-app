/**
 * Project Romance — design tokens (TypeScript / JS).
 *
 * Drop this into Frontend/src/styles/tokens.ts. It mirrors tokens.css
 * for use in inline styles, React Native StyleSheet, and any logic
 * (e.g. selecting a tone for a letter). Keep tokens.css and tokens.ts
 * in sync — they are the source of truth.
 */

export const tokens = {
  paper:       'oklch(0.17 0.018 250)',
  paper2:      'oklch(0.14 0.020 250)',
  surface:     'oklch(0.22 0.018 250)',
  surfaceAlt:  'oklch(0.25 0.018 250)',

  ink:         'oklch(0.94 0.012 80)',
  ink2:        'oklch(0.78 0.012 80)',
  ink3:        'oklch(0.60 0.010 80)',
  ink4:        'oklch(0.42 0.010 80)',

  rule:        'oklch(0.30 0.018 250)',
  ruleSoft:    'oklch(0.26 0.018 250)',

  personal:      'oklch(0.74 0.10 145)',
  personalSoft:  'oklch(0.28 0.04 145)',
  couple:        'oklch(0.74 0.13 25)',
  coupleSoft:    'oklch(0.30 0.05 25)',

  serif: '"Newsreader", "Source Serif Pro", Georgia, serif',
  sans:  '"Instrument Sans", system-ui, -apple-system, sans-serif',
} as const;

/**
 * Letter tones — pick by letter.tone (one of 'wine'|'sage'|'ink'|'amber').
 * Each tone is the trio used for the envelope and the opened letter:
 *   ink   — the letter text colour
 *   paper — the letter paper colour
 *   seal  — the wax seal / sign-off colour
 */
export const letterTones = {
  wine:  { ink: 'oklch(0.92 0.012 80)', paper: 'oklch(0.19 0.045 22)',  seal: 'oklch(0.72 0.16 22)' },
  sage:  { ink: 'oklch(0.92 0.012 80)', paper: 'oklch(0.19 0.030 150)', seal: 'oklch(0.70 0.13 150)' },
  ink:   { ink: 'oklch(0.92 0.012 80)', paper: 'oklch(0.18 0.018 250)', seal: 'oklch(0.78 0.012 80)' },
  amber: { ink: 'oklch(0.92 0.012 80)', paper: 'oklch(0.19 0.040 65)',  seal: 'oklch(0.75 0.14 65)' },
} as const;

export type LetterTone = keyof typeof letterTones;

export const radii = { sm: 6, md: 8, lg: 10 } as const;

export const categoryColors = {
  food:      'oklch(0.62 0.13 60)',
  outdoors:  'oklch(0.55 0.10 145)',
  culture:   'oklch(0.55 0.08 270)',
  romantic:  'oklch(0.58 0.13 20)',
  nightlife: 'oklch(0.50 0.10 300)',
  wellness:  'oklch(0.62 0.08 170)',
  active:    'oklch(0.62 0.12 230)',
  family:    'oklch(0.62 0.10 90)',
} as const;

export type CategorySlug = keyof typeof categoryColors;

export const motion = {
  durFast: 120,
  durBase: 180,
  durSlow: 400,
  easeOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
} as const;
