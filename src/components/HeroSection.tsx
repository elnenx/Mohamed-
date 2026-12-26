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
      className={`hero-name-metallic hero-name-tall font-hero pointer-events-auto cursor-default select-none font-black leading-[0.84] tracking-[-0.025em] ${
        isDark
          ? 'drop-shadow-[0_6px_22px_rgba(14,7,38,0.45)]'
          : 'drop-shadow-[0_4px_16px_rgba(255,255,255,0.65)]'
      } ${align === 'right' ? 'text-left md:text-right' : 'text-left'}`}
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
      className="relative flex h-[100dvh] min-h-[600px] w-full flex-col justify-end overflow-hidden pt-[68px] transition-colors duration-400 sm:pt-[76px] md:h-auto md:min-h-screen md:pt-20"
      style={{
        background: isDark
          ? 'radial-gradient(ellipse 92% 68% at 46% 52%, #5038A4 0%, #3A2580 50%, #26175A 100%)'
          : 'radial-gradient(ellipse 95% 75% at 48% 52%, #FFFFFF 0%, #F1EDFA 52%, #E1DAF3 100%)',
      }}
    >
      <TopographicBg variant={isDark ? 'hero-dark' : 'hero-light'} />

      {/* Main Split Name (Desktop) / Bold Tall+Wide Left Name Seamlessly Flowing onto Cutout Portrait (Mobile) */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-end px-5 sm:px-8 lg:px-12">
        <div className="pointer-events-none relative flex flex-1 flex-col items-center justify-end">
          {/* Bold Tall + Wide Display Name — shifted lower so it flows seamlessly into/over portrait top with zero gap */}
          <div className="pointer-events-none absolute inset-x-0 top-5 z-20 flex w-full flex-col items-start text-left sm:top-7 md:top-[28%] md:grid md:grid-cols-[1fr_minmax(220px,18vw)_1fr] md:items-start lg:top-[30%]">
            {/* First Name */}
            <h1 className="flex flex-col items-start md:items-end md:pr-4">
              <span className="text-[clamp(3.65rem,16.2vw,5.15rem)] leading-[0.84] md:text-[clamp(3.85rem,6.9vw,6.6rem)]">
                <MetallicWord text={PROFILE.firstName} isDark={isDark} align="right" />
              </span>
            </h1>

            {/* Center spacer aligned with Mohamed Ali's face on desktop */}
            <div aria-hidden="true" className="hidden md:block" />

            {/* Last Name + Subtle Role */}
            <div className="mt-3.5 flex flex-col items-start sm:mt-4 md:mt-0 md:items-start md:pl-4">
              <span className="text-[clamp(3.65rem,16.2vw,5.15rem)] leading-[0.84] md:text-[clamp(3.85rem,6.9vw,6.6rem)]">
                <MetallicWord text={PROFILE.lastName} isDark={isDark} align="left" />
              </span>
              <p
                className={`mt-5 text-[16.5px] font-medium tracking-[-0.01em] transition-colors duration-400 sm:text-base md:mt-6 ${
                  isDark
                    ? 'text-[#E2D9F8]/90 drop-shadow-[0_2px_10px_rgba(14,7,38,0.5)]'
                    : 'text-[#312361]/80'
                }`}
              >
                {PROFILE.role}
              </p>
            </div>
          </div>

          {/* Center Cut-Out 8K Portrait with Exact 1:1 Pixel-Locked X-Ray Android Lens */}
          <div className="pointer-events-auto relative z-10 -mx-5 flex w-[calc(100%+2.5rem)] items-end justify-center self-center pb-5 sm:pb-6 md:mx-0 md:w-full md:max-w-[580px] md:pb-0 lg:max-w-[640px]">
            <HeroPortraitXRay isDark={isDark} />
          </div>
        </div>

        {/* Raised Safe-Area Bottom Overlay Actions for all mobile screen heights & gesture bars */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+2.75rem)] z-30 flex w-full items-end justify-between px-5 pb-3 sm:px-8 md:bottom-8 md:pb-9 lg:px-12 lg:pb-11">
          <div
            className={`pointer-events-auto hidden max-w-[235px] text-sm leading-relaxed font-medium transition-colors duration-400 md:block sm:text-[15px] ${
              isDark ? 'text-[#E9E7F1]/82' : 'text-[#120E1F]/76'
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
              className={`min-h-[54px] whitespace-nowrap rounded-full px-5 py-3 text-[15.5px] font-semibold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B22D6] md:min-h-[44px] md:px-6 md:py-2.5 md:text-sm ${
                isDark
                  ? 'bg-white text-[#120E1F] shadow-[0_14px_32px_rgba(0,0,0,0.34)] hover:bg-[#D6CCFF]'
                  : 'bg-[#120E1F] text-white shadow-[0_12px_28px_rgba(18,14,31,0.22)] hover:bg-[#4B22D6]'
              }`}
            >
              See my work
            </button>
            <button
              type="button"
              onClick={triggerCvDownload}
              className={`min-h-[54px] whitespace-nowrap rounded-full border px-5 py-3 text-[15.5px] font-medium transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B22D6] md:min-h-[44px] md:px-5 md:py-2 md:text-sm ${
                isDark
                  ? 'border-white/34 bg-[#160E33]/72 text-[#F5F3FF] shadow-[0_14px_30px_rgba(10,5,28,0.36)] backdrop-blur-sm hover:border-white/58 hover:bg-[#160E33]/85'
                  : 'border-[#120E1F]/22 bg-white/88 text-[#120E1F] shadow-[0_10px_24px_rgba(18,14,31,0.12)] backdrop-blur-sm hover:border-[#4B22D6]/55 hover:bg-white'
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
