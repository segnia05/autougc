/**
 * Tikreels Logo Component
 * 
 * Reaction Signal logo with wordmark
 */

interface LogoProps {
  className?: string;
  variant?: 'default' | 'white';
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({ className = '', variant = 'default', size = 'md' }: LogoProps) {
  const height = size === 'sm' ? 24 : size === 'lg' ? 40 : 32;
  const textColor = variant === 'white' ? '#FFFFFF' : '#26221F';
  const accentColor = '#B9573B';

  return (
    <svg
      height={height}
      viewBox="0 0 150 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Tikreels"
    >
      {/* Signal Icon - Three curved waves */}
      <g>
        {/* Wave 1 */}
        <path
          d="M8 8C8 8 10 12 10 16C10 20 8 24 8 24"
          stroke={accentColor}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        {/* Wave 2 */}
        <path
          d="M14 4C14 4 18 10 18 16C18 22 14 28 14 28"
          stroke={accentColor}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        {/* Wave 3 */}
        <path
          d="M20 2C20 2 26 8 26 16C26 24 20 30 20 30"
          stroke={accentColor}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* Wordmark: Tikreels */}
      <text
        x="36"
        y="22"
        fill={textColor}
        fontFamily="Inter, system-ui, sans-serif"
        fontSize="18"
        fontWeight="600"
        letterSpacing="-0.02em"
      >
        Tikreels
      </text>
    </svg>
  );
}
