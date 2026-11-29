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
          {/* Background gradient — dark iron to ember */}
          <linearGradient id="forjaBg" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1a0f08" />
            <stop offset="100%" stopColor="#2d1407" />
          </linearGradient>
          {/* Flame gradient — amber to ember orange */}
          <linearGradient id="forjaFlame" x1="20" y1="28" x2="20" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#c2410c" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
        </defs>

        {/* Background rounded square — dark iron */}
        <rect
          x="1" y="1" width="38" height="38" rx="11"
          fill={isLight ? '#1a0f08' : 'url(#forjaBg)'}
          stroke="rgba(234,88,12,0.35)"
          strokeWidth="1.2"
        />

        {/* Anvil body */}
        <rect
          x="10" y="26" width="20" height="6" rx="2"
          fill={isLight ? '#c2410c' : '#7c3600'}
          opacity="0.95"
        />
        {/* Anvil top (horn + flat face) */}
        <path
          d="M12 26 C12 22 14 21 20 21 C26 21 28.5 22 29 24 L29 26 Z"
          fill={isLight ? '#ea580c' : '#9a4500'}
        />
        {/* Anvil left horn */}
        <path
          d="M12 26 L10 23 C10 22 11 21 12 22 L14 26 Z"
          fill={isLight ? '#c2410c' : '#7c3600'}
        />

        {/* Flame — main body */}
        <path
          d="M20 28 C17 26 15 23 16 20 C17 17 18 16 17.5 13 C19 15 19.5 16 19 18 C20.5 16 21 13 20.5 10 C23 13 24 16 23 20 C22.5 22 21 24 22 26 C22.5 24 23.5 23 24 21 C25 23 25 26 23 28 Z"
          fill="url(#forjaFlame)"
        />
      </svg>
    </span>
  );
}

