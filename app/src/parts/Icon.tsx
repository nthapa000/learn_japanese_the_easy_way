// one small set of line icons, so nothing is loaded from elsewhere
const D = {
  play: 'M8 5.5v13l11-6.5z',
  slow: 'M4 15a6 6 0 0 1 12 0zM16 15h2.5a2 2 0 1 0-2-3M6 15v2.5M14 15v2.5',
  close: 'M6 6l12 12M18 6L6 18',
  back: 'M14 5l-7 7 7 7',
  next: 'M10 5l7 7-7 7',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  cross: 'M7 7l10 10M17 7L7 17',
  star: 'M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7l5.6-.7z',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v8H6z',
  find: 'M10.5 17a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13zM15.5 15.5L20 20',
  cog: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8',
  mic: 'M12 4a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-5 0v-5A2.5 2.5 0 0 1 12 4zM6 11.5a6 6 0 0 0 12 0M12 17.5V21',
  home: 'M4 11.5L12 5l8 6.5M6 10v9h12v-9',
  cards: 'M7 8h12v11H7zM5 16V5h11',
  chat: 'M4 5h16v11h-9l-4.5 4v-4H4z',
  chart: 'M5 19V11M12 19V5M19 19v-5',
  hint: 'M9.5 17.5h5M10 20.5h4M12 3.5a6 6 0 0 0-3.5 10.9c.6.5 1 1.1 1 1.8h5c0-.700.4-1.3 1-1.8A6 6 0 0 0 12 3.5z',
  flame: 'M12 3c4 3.5 1.5 6 4.5 8.5A6.5 6.5 0 1 1 7 12c1 .8 1.8.8 2.3.2C8.5 8.5 9.5 5.5 12 3z',
  exam: 'M7 4h10v16H7zM10 8.5h4M10 12h4M10 15.5h2.5',
} as const
export type IconName = keyof typeof D

export function Icon({ n, size = 24, fill = false }: { n: IconName; size?: number; fill?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={D[n]} />
    </svg>
  )
}
