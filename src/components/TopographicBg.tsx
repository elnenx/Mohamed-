import React from 'react';

interface TopographicBgProps {
  variant: 'hero-light' | 'hero-dark' | 'dark' | 'light' | 'tinted';
  tintColor?: string;
  className?: string;
}

export const TopographicBg: React.FC<TopographicBgProps> = ({
  variant,
  tintColor,
  className = '',
}) => {
  const palette = (() => {
    switch (variant) {
      case 'hero-dark':
        return {
          blob1: 'rgba(98, 72, 198, 0.28)',
          blob2: 'rgba(41, 24, 96, 0.44)',
          blob3: 'rgba(136, 108, 232, 0.16)',
          stroke: 'rgba(196, 180, 255, 0.16)',
          ridgeDark: 'rgba(20, 10, 54, 0.36)',
          shadow: 'rgba(14, 7, 38, 0.34)',
        };
      case 'dark':
        return {
          blob1: 'rgba(35, 25, 74, 0.55)',
          blob2: 'rgba(26, 18, 56, 0.68)',
          blob3: 'rgba(54, 38, 108, 0.34)',
          stroke: 'rgba(169, 146, 245, 0.11)',
          ridgeDark: 'rgba(8, 4, 24, 0.42)',
          shadow: 'rgba(6, 3, 18, 0.5)',
        };
      case 'tinted':
        return {
          blob1: 'rgba(255, 255, 255, 0.38)',
          blob2: 'rgba(18, 14, 31, 0.045)',
          blob3: 'rgba(255, 255, 255, 0.28)',
          stroke: 'rgba(18, 14, 31, 0.09)',
          ridgeDark: 'rgba(18, 14, 31, 0.06)',
          shadow: 'rgba(18, 14, 31, 0.08)',
        };
      case 'hero-light':
      case 'light':
      default:
        return {
          blob1: 'rgba(255, 255, 255, 0.56)',
          blob2: 'rgba(219, 215, 236, 0.62)',
          blob3: 'rgba(246, 244, 252, 0.65)',
          stroke: 'rgba(120, 108, 165, 0.14)',
          ridgeDark: 'rgba(75, 58, 130, 0.07)',
          shadow: 'rgba(75, 58, 130, 0.08)',
        };
    }
  })();

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-colors duration-700 ${className}`}
      style={tintColor ? { backgroundColor: tintColor } : undefined}
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer desktop topographic terraces */}
        <g className="topo-drift-a">
          <path
            d="M-120 180 C 60 70, 290 40, 410 175 C 530 310, 420 510, 260 610 C 110 705, -80 650, -140 500 Z"
            fill={palette.shadow}
            transform="translate(0 7)"
          />
          <path
            d="M-120 180 C 60 70, 290 40, 410 175 C 530 310, 420 510, 260 610 C 110 705, -80 650, -140 500 Z"
            fill={palette.blob1}
            stroke={palette.stroke}
            strokeWidth="1.2"
          />

          {/* Center-Right Sculpted Wave Terrace — prominently visible on BOTH mobile (x=510..930) & desktop */}
          <path
            d="M845 -40 C 785 65, 760 155, 825 225 C 895 300, 990 340, 965 495 C 940 645, 865 735, 920 940 L 1480 940 L 1480 -40 Z"
            fill={palette.shadow}
            transform="translate(-8 6)"
          />
          <path
            d="M845 -40 C 785 65, 760 155, 825 225 C 895 300, 990 340, 965 495 C 940 645, 865 735, 920 940 L 1480 940 L 1480 -40 Z"
            fill={palette.blob2}
            stroke={palette.stroke}
            strokeWidth="1.35"
          />
          <path
            d="M910 -40 C 855 58, 845 142, 905 212 C 975 292, 1065 348, 1035 505 C 1005 655, 938 740, 985 940 L 1480 940 L 1480 -40 Z"
            fill={palette.blob1}
            stroke={palette.stroke}
            strokeWidth="1.15"
          />
        </g>

        {/* Sculpted Left & Lower Concentric Contours — visible behind subtitle and shoulders on mobile & desktop */}
        <g className="topo-drift-b">
          <path
            d="M-60 350 C 160 285, 395 275, 560 335 C 725 395, 740 545, 625 655 C 510 765, 250 795, -60 735 Z"
            fill={palette.shadow}
            transform="translate(0 7)"
          />
          <path
            d="M-60 350 C 160 285, 395 275, 560 335 C 725 395, 740 545, 625 655 C 510 765, 250 795, -60 735 Z"
            fill={palette.blob1}
            stroke={palette.stroke}
            strokeWidth="1.2"
          />
          <path
            d="M-40 420 C 155 370, 355 365, 495 420 C 625 472, 640 585, 540 675 C 440 765, 225 780, -40 725 Z"
            fill={palette.blob3}
            stroke={palette.stroke}
            strokeWidth="1"
          />

          {/* Lower royal terrace curving behind shoulders & bottom CTA zone */}
          <path
            d="M420 675 C 585 590, 840 590, 995 695 C 1150 800, 1110 965, 885 1005 C 660 1045, 395 975, 350 845 C 312 735, 355 710, 420 675 Z"
            fill={palette.shadow}
            transform="translate(0 8)"
          />
          <path
            d="M420 675 C 585 590, 840 590, 995 695 C 1150 800, 1110 965, 885 1005 C 660 1045, 395 975, 350 845 C 312 735, 355 710, 420 675 Z"
            fill={palette.blob2}
            stroke={palette.stroke}
            strokeWidth="1.25"
          />
          <path
            d="M525 745 C 660 682, 835 690, 928 770 C 1020 850, 975 952, 825 965 C 675 978, 505 925, 488 842 C 475 782, 485 765, 525 745 Z"
            fill={palette.blob3}
            stroke={palette.stroke}
            strokeWidth="1"
          />
        </g>

        {/* Smooth parallel non-intersecting elevation rim contours */}
        <path
          d="M785 -40 C 718 72, 692 170, 760 250 C 836 338, 925 385, 902 530 C 878 682, 815 765, 862 940"
          stroke={palette.ridgeDark}
          strokeWidth="2"
          strokeLinecap="round"
          transform="translate(-3 2)"
        />
        <path
          d="M785 -40 C 718 72, 692 170, 760 250 C 836 338, 925 385, 902 530 C 878 682, 815 765, 862 940"
          stroke={palette.stroke}
          strokeWidth="1.15"
          strokeLinecap="round"
        />

        <path
          d="M-60 295 C 175 235, 425 225, 608 292 C 775 352, 795 520, 675 645 C 555 770, 275 810, -60 755"
          stroke={palette.ridgeDark}
          strokeWidth="1.8"
          strokeLinecap="round"
          transform="translate(0 2)"
        />
        <path
          d="M-60 295 C 175 235, 425 225, 608 292 C 775 352, 795 520, 675 645 C 555 770, 275 810, -60 755"
          stroke={palette.stroke}
          strokeWidth="1.05"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
