import React, { useEffect, useId, useRef, useState } from 'react';

interface CustomHeroWordProps {
  text: string;
  isDark: boolean;
  align?: 'left' | 'right';
  scaleY?: number;
  className?: string;
}

// Programmatic sleek tall + wide glyph proportions with thinner, cleaner strokes
const GLYPH_SCALE_X = 1.24;
const DEFAULT_SCALE_Y = 1.56;
const BASE_FONT_SIZE = 100;

/**
 * Custom-programmed vector display wordmark that renders sleek, ultra-tall AND
 * wide lettering with thinner refined strokes and an interactive metallic chrome
 * cursor spotlight. Dynamically calibrates viewBox bounds to exact glyph metrics.
 */
export const CustomHeroWord: React.FC<CustomHeroWordProps> = ({
  text,
  isDark,
  align = 'left',
  scaleY = DEFAULT_SCALE_Y,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement>(null);
  const textRef = useRef<SVGTextElement>(null);

  const viewBoxH = Math.ceil(82 * scaleY);

  // Sensible initial width estimate before font metrics resolve
  const [vbWidth, setVbWidth] = useState<number>(() =>
    Math.max(120, Math.round(text.length * 48 * GLYPH_SCALE_X + 12))
  );
  const [spot, setSpot] = useState({ x: -200, y: -200, active: false });

  useEffect(() => {
    let active = true;

    const measure = () => {
      if (!active || !textRef.current) return;
      try {
        const bbox = textRef.current.getBBox();
        if (bbox.width > 10) {
          const scaledW = Math.ceil((bbox.x + bbox.width) * GLYPH_SCALE_X + 8);
          setVbWidth(scaledW);
        }
      } catch {
        // Ignore if element is temporarily detached
      }
    };

    measure();
    if (document.fonts && typeof document.fonts.ready?.then === 'function') {
      document.fonts.ready.then(measure);
    }
    window.addEventListener('resize', measure);
    return () => {
      active = false;
      window.removeEventListener('resize', measure);
    };
  }, [text]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * vbWidth;
    const ny = ((e.clientY - rect.top) / rect.height) * viewBoxH;
    setSpot({ x: nx, y: ny, active: true });
  };

  const handlePointerLeave = () => {
    setSpot((prev) => ({ ...prev, active: false }));
  };

  const ink = isDark ? '#F5F3FF' : '#120E1F';
  const gradId = `hero-chrome-${uid}`;

  return (
    <span
      className={`pointer-events-auto inline-flex max-w-full select-none ${
        align === 'right' ? 'justify-start md:justify-end' : 'justify-start'
      }`}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbWidth} ${viewBoxH}`}
        preserveAspectRatio={align === 'right' ? 'xMaxYMid meet' : 'xMinYMid meet'}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        aria-hidden="true"
        className={`block max-w-full overflow-visible cursor-default ${
          isDark
            ? 'drop-shadow-[0_6px_20px_rgba(14,7,38,0.42)]'
            : 'drop-shadow-[0_4px_14px_rgba(255,255,255,0.6)]'
        } ${className}`}
      >
        <defs>
          <radialGradient
            id={gradId}
            gradientUnits="userSpaceOnUse"
            cx={spot.x}
            cy={spot.y}
            r={130}
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="30%" stopColor="#C4B5FD" stopOpacity="0.95" />
            <stop offset="62%" stopColor="#6D4AFF" stopOpacity="0.88" />
            <stop offset="100%" stopColor={ink} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Base sleek tall + wide vector glyphs (reduced thickness, crisp stems) */}
        <g transform={`scale(${GLYPH_SCALE_X}, ${scaleY})`}>
          <text
            ref={textRef}
            x="2"
            y="76"
            fill={ink}
            style={{
              fontFamily: '"Barlow Condensed", "Barlow", ui-sans-serif, system-ui, sans-serif',
              fontWeight: 700,
              fontSize: `${BASE_FONT_SIZE}px`,
              letterSpacing: '1.2px',
            }}
          >
            {text}
          </text>

          {/* Interactive liquid chrome sheen overlay */}
          <text
            x="2"
            y="76"
            fill={`url(#${gradId})`}
            style={{
              fontFamily: '"Barlow Condensed", "Barlow", ui-sans-serif, system-ui, sans-serif',
              fontWeight: 700,
              fontSize: `${BASE_FONT_SIZE}px`,
              letterSpacing: '1.2px',
              opacity: spot.active ? 1 : 0,
              transition: 'opacity 220ms ease',
              pointerEvents: 'none',
            }}
          >
            {text}
          </text>
        </g>
      </svg>
    </span>
  );
};
