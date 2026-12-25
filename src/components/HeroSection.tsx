import React, { useRef } from 'react';
import { PROFILE, type SectionId } from '../data/portfolioData';
import { triggerCvDownload } from '../utils/cvGenerator';
import { HeroPortraitXRay } from './HeroPortraitXRay';
import { TopographicBg } from './TopographicBg';

interface HeroSectionProps {
  isDark: boolean;
  onNavigate: (sectionId: SectionId) => void;
}

const MetallicWord: React.FC<{ text: string; isDark: boolean; align?: 'left' | 'right' }> = ({
  text,
  isDark,
  align = 'left',
}) => {
  const ref = useRef<HTMLSpanElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    el.style.setProperty('--hover-opacity', '1');
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--hover-opacity', '0');
  };

  return (
    <span
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`hero-name-metallic font-hero cursor-default select-none font-extrabold leading-[0.94] tracking-[-0.035em] ${
        align === 'right' ? 'text-left md:text-right' : 'text-left'
      }`}
      style={
        {
          '--hero-ink': isDark ? '#F5F3FF' : '#120E1F',
        } as React.CSSProperties
      }
    >
      {text}
      <span aria-hidden="true" className="hero-name-metallic-overlay">
        {text}
      </span>
    </span>
  );
};

export const HeroSection: React.FC<HeroSectionProps> = ({ isDark, onNavigate }) => {
  return (
    <section
      id="hero"
      aria-label="Introduction"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden pt-[84px] transition-colors duration-500 md:min-h-screen md:pt-20"
      style={{
        background: isDark
          ? 'radial-gradient(ellipse 92% 68% at 46% 52%, #5038A4 0%, #3A2580 50%, #26175A 100%)'
          : '#E9E7F1',
      }}
    >
      <TopographicBg variant={isDark ? 'hero-dark' : 'hero-light'} />

      {/* Main Split Name (Desktop) / Stacked Left Name (Mobile) + Cutout Portrait Composition */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-between px-5 sm:px-8 md:justify-end lg:px-12">
        <div className="pointer-events-none relative flex flex-1 flex-col justify-between md:items-center md:justify-end">
          {/* Split Display Name: Left-aligned bold stack on mobile, 3-track left/right around portrait on desktop */}
          <div className="pointer-events-auto relative z-10 mt-0.5 flex w-full flex-col items-start text-left md:absolute md:inset-x-0 md:top-[28%] md:mt-0 md:grid md:grid-cols-[1fr_minmax(195px,15.5vw)_1fr] md:items-start lg:top-[30%]">
            {/* First Name */}
            <h1 className="flex flex-col items-start md:items-end md:pr-2">
              <span className="text-[clamp(3.15rem,14.6vw,4.45rem)] leading-[0.95] md:text-[clamp(2.9rem,5.4vw,5.4rem)]">
                <MetallicWord text={PROFILE.firstName} isDark={isDark} align="right" />
              </span>
            </h1>

            {/* Center spacer aligned with Mohamed Ali's face on desktop */}
            <div aria-hidden="true" className="hidden md:block" />

            {/* Last Name + Subtle Role */}
            <div className="flex flex-col items-start md:items-start md:pl-2">
              <span className="text-[clamp(3.15rem,14.6vw,4.45rem)] leading-[0.95] md:text-[clamp(2.9rem,5.4vw,5.4rem)]">
                <MetallicWord text={PROFILE.lastName} isDark={isDark} align="left" />
              </span>
              <p
                className={`mt-2.5 text-[17px] font-normal tracking-[-0.01em] transition-colors duration-500 sm:text-base md:mt-2 md:font-medium ${
                  isDark ? 'text-[#C8BBE8]/78' : 'text-[#120E1F]/58'
                }`}
              >
                {PROFILE.role}
              </p>
            </div>
          </div>

          {/* Center Cut-Out Portrait with Pose-Locked X-Ray Android Lens */}
          <div className="pointer-events-auto relative z-20 -mx-5 mt-auto flex w-[calc(100%+2.5rem)] items-end justify-center self-center md:mx-0 md:mt-0 md:w-full md:max-w-[540px] lg:max-w-[600px]">
            <HeroPortraitXRay isDark={isDark} />
          </div>
        </div>

        {/* Bottom Overlay Actions: Floating side-by-side pills over portrait on mobile; left blurb + right buttons on desktop */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex w-full items-end justify-between px-5 pb-5 sm:px-8 md:pb-8 lg:px-12 lg:pb-10">
          <div
            className={`pointer-events-auto hidden max-w-[235px] text-sm leading-relaxed font-medium transition-colors duration-500 md:block sm:text-[15px] ${
              isDark ? 'text-[#E9E7F1]/82' : 'text-[#120E1F]/72'
            }`}
          >
            {PROFILE.heroLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>

          <div className="pointer-events-auto grid w-full grid-cols-2 gap-3 md:flex md:w-auto md:flex-col md:items-end md:gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('work')}
              className={`min-h-[54px] whitespace-nowrap rounded-full px-5 py-3 text-[15.5px] font-semibold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B22D6] md:min-h-[42px] md:px-6 md:py-2.5 md:text-sm ${
                isDark
                  ? 'bg-white text-[#120E1F] shadow-[0_14px_32px_rgba(0,0,0,0.3)] hover:bg-[#D6CCFF]'
                  : 'bg-[#120E1F] text-white shadow-[0_10px_24px_rgba(18,14,31,0.18)] hover:bg-[#4B22D6]'
              }`}
            >
              See my work
            </button>
            <button
              type="button"
              onClick={triggerCvDownload}
              className={`min-h-[54px] whitespace-nowrap rounded-full border px-5 py-3 text-[15.5px] font-medium transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B22D6] md:min-h-[42px] md:px-5 md:py-2 md:text-sm ${
                isDark
                  ? 'border-white/32 bg-[#160E33]/64 text-[#F5F3FF] shadow-[0_12px_28px_rgba(12,6,32,0.32)] backdrop-blur-sm hover:border-white/55 hover:bg-[#160E33]/78'
                  : 'border-[#120E1F]/22 bg-white/78 text-[#120E1F] backdrop-blur-sm hover:border-[#4B22D6]/50 hover:bg-white'
              }`}
            >
              Download CV
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
