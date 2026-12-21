/**
 * Bespoke squircle app icons for each card in the deck.
 * Kept self-contained as crisp inline SVGs with zero network fetches.
 */
type Props = {
  slug?: string;
  className?: string;
};

export function AppIcon({ slug, className }: Props) {
  switch (slug) {
    case "hike-messenger":
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#0071e3" />
          <rect x="0.5" y="0.5" width="39" height="39" rx="9.5" stroke="rgba(255,255,255,0.22)" />
          <path
            d="M12.5 13.5h15a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H18l-4.5 3.5v-3.5h-1a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3Z"
            fill="#f5f5f7"
          />
          <circle cx="16.5" cy="20.5" r="1.4" fill="#0071e3" />
          <circle cx="20" cy="20.5" r="1.4" fill="#0071e3" />
          <circle cx="23.5" cy="20.5" r="1.4" fill="#0071e3" />
        </svg>
      );

    case "alinma-bank":
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#162623" />
          <rect x="0.5" y="0.5" width="39" height="39" rx="9.5" stroke="rgba(229,169,92,0.32)" />
          <path
            d="M12 27.5V18a8 8 0 0 1 16 0v9.5"
            stroke="#e5a95c"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M16.5 27.5V19a3.5 3.5 0 0 1 7 0v8.5"
            stroke="#f5f5f7"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M10.5 27.5h19" stroke="#e5a95c" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case "reliablii":
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#291a14" />
          <rect x="0.5" y="0.5" width="39" height="39" rx="9.5" stroke="rgba(255,138,80,0.32)" />
          <path
            d="M11 21h4.2l2.2-5 3.6 9.5 2.4-4.5H29"
            stroke="#ff8a50"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "persuasion-without-manipulation":
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#1d1e33" />
          <rect x="0.5" y="0.5" width="39" height="39" rx="9.5" stroke="rgba(160,164,255,0.28)" />
          <circle cx="17.5" cy="20" r="6" stroke="#a0a4ff" strokeWidth="2" />
          <circle cx="22.5" cy="20" r="6" stroke="#f5f5f7" strokeWidth="2" opacity="0.85" />
        </svg>
      );

    default:
      return (
        <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <rect width="40" height="40" rx="10" fill="#232326" />
          <rect x="0.5" y="0.5" width="39" height="39" rx="9.5" stroke="rgba(255,255,255,0.12)" />
          <path
            d="M20 14.5v11M14.5 20h11"
            stroke="#86868b"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
