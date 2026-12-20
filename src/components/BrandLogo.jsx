export function BrandLogo({ darkText = true, size = 34 }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill="#173D2B" />
        <path d="M17 27C17 18.8 23.7 12.5 32 12.5C40.3 12.5 47 18.8 47 27H17Z" fill="#F26B38" />
        <rect x="13" y="29.5" width="38" height="5" rx="2.5" fill="#FAF8F3" />
        <path d="M17 37.5H47C45.3 45.8 39.2 50.5 32 50.5C24.8 50.5 18.7 45.8 17 37.5Z" fill="#27834A" />
        <circle cx="47" cy="17" r="8" fill="#FAF8F3" />
        <path
          d="M44.2 14.3H49.8M44.2 16.8H49.8M45.8 14.3C47.7 14.3 48.2 16.8 46.2 17.8L49 20.6"
          stroke="#173D2B"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '1.25rem',
          letterSpacing: '-0.03em',
          color: darkText ? '#173D2B' : '#FFFFFF',
        }}
      >
        Budget<span style={{ color: '#F26B38' }}>Bite</span>
      </span>
    </span>
  );
}
