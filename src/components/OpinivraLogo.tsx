interface OpinivraLogoProps {
  onClick?: () => void;
}

export function OpinivraLogo({ onClick }: OpinivraLogoProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Opinivra PayZap UPI home"
      className="flex items-center gap-gutter-md px-gutter-sm py-gutter-xs text-left rounded hover:bg-surface-container-low transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary-container"
    >
      <div
        className="w-8 h-8 rounded bg-primary-container flex items-center justify-center shrink-0"
        role="img"
        aria-label="Opinivra favicon"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="3" fill="#EEEFFF" />
          <path
            d="M12 5C15.866 5 19 8.13401 19 12"
            stroke="#EEEFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12 2C17.5228 2 22 6.47715 22 12"
            stroke="#B4C5FF"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M12 19C8.13401 19 5 15.866 5 12"
            stroke="#EEEFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className="font-title text-title-lg text-on-surface leading-none">Opinivra</span>
        <span className="font-label text-label-sm text-outline mt-1">PayZap UPI</span>
      </div>
    </button>
  );
}
