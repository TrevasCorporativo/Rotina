interface BrandLogoProps {
  variant?: 'default' | 'light';
  size?: number;
}

export function BrandLogo({ variant = 'default', size = 36 }: BrandLogoProps) {
  const isLight = variant === 'light';

  return (
    <span
      className="brand-mark"
      style={{
        width: size,
        height: size,
        display: 'inline-grid',
        placeItems: 'center',
        flex: 'none',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="forjaBg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1e1612" />
            <stop offset="100%" stopColor="#0b0807" />
          </linearGradient>
          <linearGradient id="forjaFlameOuter" x1="20" y1="7.5" x2="20" y2="32.5" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="52%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#9a3412" />
          </linearGradient>
          <linearGradient id="forjaFlameInner" x1="20" y1="16" x2="20" y2="30.6" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>

        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="11"
          fill={isLight ? '#18110e' : 'url(#forjaBg)'}
          stroke="rgba(234, 88, 12, 0.32)"
          strokeWidth="1.2"
        />

        <path
          d="M20.8 7.5C20.8 7.5 28.4 13.8 28.4 22C28.4 27.8 24.6 32.5 20 32.5C15.4 32.5 11.6 27.8 11.6 22C11.6 17.8 13.8 14.4 15.8 12.2C15.6 14.5 16.7 16.1 18.1 16.7C17.5 13 19.1 9.5 20.8 7.5Z"
          fill="url(#forjaFlameOuter)"
        />
        <path
          d="M20.2 16.4C20.2 16.4 24.2 19.8 24.2 24.4C24.2 27.8 22.3 30.6 20 30.6C17.7 30.6 15.8 27.8 15.8 24.4C15.8 21.9 17.1 20 18.3 18.9C18.1 20.3 18.8 21.2 19.5 21.5C19.2 19.4 19.5 17.6 20.2 16.4Z"
          fill="url(#forjaFlameInner)"
        />
      </svg>
    </span>
  );
}
