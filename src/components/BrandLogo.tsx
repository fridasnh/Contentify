import React from 'react';

interface BrandLogoProps {
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  showTagline = false,
  size = 'md',
}) => {
  const sizeClass =
    size === 'lg'
      ? 'text-3xl tracking-wider'
      : size === 'sm'
      ? 'text-xl tracking-wide'
      : 'text-2xl tracking-wider';

  return (
    <div className="inline-flex flex-col select-none">
      <span
        className={`font-pixel font-bold leading-none text-[#6CA6E8] drop-shadow-[0_1px_0_rgba(40,53,122,0.12)] ${sizeClass}`}
        style={{ fontFamily: 'var(--font-pixel)' }}
      >
        CONTENTIFY
      </span>
      {showTagline && (
        <span className="mt-1 text-[11px] font-medium text-[#28357A]/70 tracking-tight">
          Smart Content Strategy Assistant
        </span>
      )}
    </div>
  );
};

export const SocialCreatorIllustration: React.FC<{ className?: string }> = ({
  className = 'w-28 h-24',
}) => (
  <svg
    viewBox="0 0 160 130"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Soft pastel background halo */}
    <circle cx="92" cy="60" r="46" fill="#FCE4F0" opacity="0.9" />
    <circle cx="118" cy="40" r="22" fill="#DCE9FF" opacity="0.85" />

    {/* Floating content cards */}
    <rect
      x="20"
      y="20"
      width="44"
      height="32"
      rx="8"
      fill="#FFFFFF"
      stroke="#E9DDFB"
      strokeWidth="2"
    />
    <rect x="27" y="28" width="18" height="4" rx="2" fill="#6CA6E8" />
    <rect x="27" y="36" width="28" height="4" rx="2" fill="#F4A3CE" />
    <rect x="27" y="43" width="20" height="3" rx="1.5" fill="#D4DCF5" />

    {/* Play card */}
    <rect
      x="104"
      y="16"
      width="42"
      height="30"
      rx="8"
      fill="#28357A"
    />
    <path d="M122 25L131 31L122 37V25Z" fill="#FCE4F0" />

    {/* Smartphone frame */}
    <g transform="rotate(-10 86 68)">
      <rect
        x="62"
        y="24"
        width="48"
        height="84"
        rx="11"
        fill="#1E285C"
      />
      <rect
        x="66"
        y="30"
        width="40"
        height="72"
        rx="7"
        fill="#FFFFFF"
      />
      {/* Screen content */}
      <rect x="71" y="36" width="30" height="18" rx="4" fill="#FCE4F0" />
      <circle cx="80" cy="45" r="4" fill="#EB7AB7" />
      <rect x="87" y="42" width="10" height="3" rx="1.5" fill="#28357A" />
      <rect x="87" y="47" width="7" height="2.5" rx="1.25" fill="#6CA6E8" />
      <rect x="71" y="59" width="30" height="5" rx="2.5" fill="#6CA6E8" opacity="0.7" />
      <rect x="71" y="68" width="22" height="5" rx="2.5" fill="#E9E2FA" />
      <rect x="71" y="79" width="30" height="14" rx="4" fill="#28357A" />
      <rect x="77" y="84.5" width="18" height="3" rx="1.5" fill="#FFFFFF" />
    </g>

    {/* Hand silhouette */}
    <path
      d="M108 82C116 78 124 84 128 94L142 122H102L96 100C95 93 101 85 108 82Z"
      fill="#F5C3A8"
    />
    <circle cx="42" cy="78" r="10" fill="#EB7AB7" opacity="0.25" />
    <circle cx="42" cy="78" r="5" fill="#EB7AB7" />
  </svg>
);

export const ProfileAvatarBadge: React.FC<{
  name: string;
  avatarId?: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ name, avatarId = 'creator-1', size = 'md' }) => {
  const paletteMap: Record<string, { bg: string; ring: string; fg: string }> = {
    'creator-1': { bg: '#FCE4F0', ring: '#28357A', fg: '#28357A' },
    'creator-2': { bg: '#DCE9FF', ring: '#28357A', fg: '#1E285C' },
    'creator-3': { bg: '#E9E2FA', ring: '#5A4A9E', fg: '#3E307A' },
    'creator-4': { bg: '#28357A', ring: '#EB7AB7', fg: '#FFFFFF' },
  };
  const colors = paletteMap[avatarId] || paletteMap['creator-1'];
  const initials = name
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase())
    .slice(0, 2)
    .join('') || 'C';

  const dims =
    size === 'lg'
      ? 'w-20 h-20 text-2xl'
      : size === 'sm'
      ? 'w-9 h-9 text-xs'
      : 'w-12 h-12 text-base';

  return (
    <div
      className={`${dims} rounded-full flex items-center justify-center font-display font-bold shrink-0 border-2 transition-transform`}
      style={{
        backgroundColor: colors.bg,
        borderColor: colors.ring,
        color: colors.fg,
      }}
    >
      {initials}
    </div>
  );
};
