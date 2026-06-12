const PATHS: Record<string, string> = {
  heart:    'M12 20s-7-4.5-9.2-9.1C1.3 7.6 3.2 4 6.7 4c2 0 3.5 1.1 4.3 2.6h1c.8-1.5 2.3-2.6 4.3-2.6 3.5 0 5.4 3.6 3.9 6.9C19 15.5 12 20 12 20Z',
  plus:     'M12 5v14M5 12h14',
  check:    'M5 12.5 10 17 19 7',
  x:        'M6 6l12 12M18 6 6 18',
  pin:      'M12 3c2.5 0 4 1.5 4 3.5 0 1.5-1 2.5-1 4 0 1 .5 1.7.5 3.5H8.5c0-1.8.5-2.5.5-3.5 0-1.5-1-2.5-1-4C8 4.5 9.5 3 12 3ZM12 14v7',
  cal:      'M4 7h16M7 4v4M17 4v4M4 7v13h16V7Z',
  chev:     'M9 6l6 6-6 6',
  chevDown: 'M6 9l6 6 6-6',
  pen:      'M4 20h4l11-11-4-4L4 16v4ZM13.5 6.5l4 4',
  envelope: 'M3 6h18v12H3zM3 6l9 7 9-7',
  archive:  'M3 6h18v3H3zM5 9v11h14V9M10 13h4',
  arrRight: 'M5 12h14m-6-6 6 6-6 6',
  user:     'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c0-4 4-7 8-7s8 3 8 7',
  edit:     'M14 4l6 6-10 10H4v-6L14 4Z',
  trash:    'M5 7h14M9 7V5h6v2M7 7v13h10V7',
  map:      'M9 4 4 6v14l5-2 6 2 5-2V4l-5 2-6-2Z M9 4v14 M15 6v14',
  bell:     'M6 16V11a6 6 0 0 1 12 0v5l1.5 2H4.5L6 16ZM10 20a2 2 0 0 0 4 0',
  link:     'M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7L12 18.5',
  refresh:  'M4 11a8 8 0 0 1 13.9-4.5M20 5v4h-4M20 13a8 8 0 0 1-13.9 4.5M4 19v-4h4',
  sparkle:  'M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z',
};

interface IconProps {
  name: keyof typeof PATHS;
  size?: number;
  stroke?: string;
  strokeWidth?: number;
  className?: string;
}

export function Icon({ name, size = 16, stroke = 'currentColor', strokeWidth = 1.4, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
      className={className}
    >
      <path d={PATHS[name] || ''} />
    </svg>
  );
}
