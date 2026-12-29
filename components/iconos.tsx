type Red = "instagram" | "facebook" | "whatsapp" | "tiktok";

const TRAZOS: Record<Red, React.ReactNode> = {
  instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r=".7" fill="currentColor" />
    </g>
  ),
  facebook: <path fill="currentColor" d="M13.6 22v-8.2h2.8l.45-3.3H13.6V8.4c0-.95.27-1.6 1.65-1.6H17V3.86A23 23 0 0 0 14.4 3.7c-2.6 0-4.3 1.55-4.3 4.4v2.4H7.3v3.3h2.8V22Z" />,
  tiktok: <path fill="currentColor" d="M16.2 2.5h-3.4v13.1a2.75 2.75 0 1 1-2.1-2.67V9.45a6.2 6.2 0 1 0 5.5 6.16V9a8 8 0 0 0 4.5 1.4V7a4.6 4.6 0 0 1-4.5-4.5Z" />,
  whatsapp: (
    <>
      <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" d="M3.5 20.5l1.3-4.6A8.6 8.6 0 1 1 8.2 19.2Z" />
      <path fill="currentColor" d="M9 7.4c-.3 0-.7.1-1 .5-.4.4-1 1-1 2.3s1 2.7 1.2 2.900c.1.2 2 3.1 4.9 4.2 2.4.9 2.9.7 3.4.7.5-.1 1.6-.7 1.9-1.3.2-.6.2-1.2.2-1.3-.1-.1-.3-.2-.6-.4l-1.9-.9c-.3-.1-.5-.1-.7.2l-.8 1c-.2.2-.3.2-.6.1-1.6-.7-2.8-1.7-3.7-3.3-.2-.3 0-.4.1-.6l.6-.7c.1-.2.1-.4 0-.6l-.8-2c-.2-.5-.5-.6-.7-.6Z" />
    </>
  ),
};

export function IconoRed({ red, className = "size-6" }: { red: Red; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {TRAZOS[red]}
    </svg>
  );
}
