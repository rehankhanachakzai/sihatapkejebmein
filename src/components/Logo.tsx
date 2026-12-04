import React from 'react';

interface LogoProps {
  className?: string;
  inverted?: boolean;
}

export const LogoMark: React.FC<LogoProps> = ({ className = 'w-9 h-9', inverted = false }) => {
  const heartStroke = inverted ? '#FFFFFF' : '#0B2545';
  const crossFill = inverted ? '#2DD4BF' : '#0D9488';
  const ringStroke = inverted ? 'rgba(255,255,255,0.22)' : '#CBD5E1';

  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="1.5"
        width="41"
        height="41"
        rx="10"
        stroke={ringStroke}
        strokeWidth="1.5"
        fill={inverted ? 'rgba(255,255,255,0.06)' : '#F8FAFC'}
      />
      {/* Heart Outline */}
      <path
        d="M22 34.5C22 34.5 9.5 26.6 9.5 17.6C9.5 13.7 12.6 10.6 16.4 10.6C18.8 10.6 20.9 11.8 22 13.6C23.1 11.8 25.2 10.6 27.6 10.6C31.4 10.6 34.5 13.7 34.5 17.6C34.5 26.6 22 34.5 22 34.5Z"
        stroke={heartStroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Medical Cross centered inside Heart */}
      <rect x="20.2" y="16.2" width="3.6" height="10.4" rx="1" fill={crossFill} />
      <rect x="16.8" y="19.6" width="10.4" height="3.6" rx="1" fill={crossFill} />
    </svg>
  );
};
