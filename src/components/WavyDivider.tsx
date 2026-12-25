import React from 'react';

interface WavyDividerProps {
  topColor: string;
  bottomColor: string;
  flip?: boolean;
  className?: string;
}

export const WavyDivider: React.FC<WavyDividerProps> = ({
  topColor,
  bottomColor,
  flip = false,
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`relative -my-px w-full overflow-hidden leading-none ${className}`}
      style={{ backgroundColor: topColor }}
    >
      <svg
        viewBox="0 0 1440 84"
        preserveAspectRatio="none"
        className={`block h-10 w-full sm:h-14 md:h-16 ${flip ? 'scale-x-[-1]' : ''}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0,48 C110,16 218,64 360,44 C495,25 605,7 752,32 C898,57 1015,72 1170,42 C1288,19 1368,30 1440,46 L1440,84 L0,84 Z"
          fill={bottomColor}
        />
      </svg>
    </div>
  );
};
