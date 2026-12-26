import React from 'react';
import { PROFILE, type SectionId } from '../data/portfolioData';
import { triggerCvDownload } from '../utils/cvGenerator';
import { CustomHeroWord } from './CustomHeroWord';
import { HeroPortraitXRay } from './HeroPortraitXRay';
import { TopographicBg } from './TopographicBg';

interface HeroSectionProps {
  isDark: boolean;
  onNavigate: (sectionId: SectionId) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ isDark, onNavigate }) => {
  return (
    <section
      id="hero"
      aria-label="Introduction"
      className="relative flex h-[100dvh] min-h-[580px] w-full flex-col justify-end overflow-hidden pt-[70px] transition-colors duration-400 sm:pt-[80px] md:h-auto md:min-h-screen md:pt-20"
      style={{
        background: isDark
          ? 'radial-gradient(ellipse 92% 68% at 46% 52%, #5038A4 0%, #3A2580 50%, #26175A 100%)'
          : 'radial-gradient(ellipse 95% 75% at 48% 52%, #FFFFFF 0%, #F1EDFA 52%, #E1DAF3 100%)',
      }}
    >
      <TopographicBg variant={isDark ? 'hero-dark' : 'hero-light'} />

      {/* Main Split Name (Desktop) / Custom-Programmed Tall + Wide Name (Mobile) + Bottom-Anchored 8K Cutout Portrait */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-end px-5 sm:px-8 lg:px-12">
        <div className="pointer-events-none relative flex flex-1 flex-col items-center justify-end">
          {/* Accessible semantic heading */}
          <h1 className="sr-only">{PROFILE.fullName}</h1>

          {/* Custom-Programmed Equal-Height Tall + Wide Display Name layered behind the portrait for editorial depth */}
          <div className="pointer-events-none absolute inset-x-0 top-5 z-10 flex w-full flex-col items-start text-left sm:top-6 md:top-[23%] md:grid md:grid-cols-[1fr_minmax(220px,18vw)_1fr] md:items-start lg:top-[25%]">
            {/* First Name — exact same tall height as second line */}
            <div className="hero-enter-word-1 flex w-full justify-start md:justify-end md:pr-4">
              <CustomHeroWord
                text={PROFILE.firstName}
                isDark={isDark}
                align="right"
                scaleY={1.74}
                className="h-[clamp(84px,13.2dvh,118px)] w-auto md:h-[clamp(96px,10.4vw,148px)]"
              />
            </div>

            {/* Center spacer aligned with Mohamed ELNENY's face on desktop */}
            <div aria-hidden="true" className="hidden md:block" />

            {/* Last Name — matching tall stature; lower half naturally tucks behind portrait on mobile */}
            <div className="hero-enter-word-2 mt-1 flex w-full flex-col items-start md:mt-0 md:items-start md:pl-4">
              <CustomHeroWord
                text={PROFILE.lastName}
                isDark={isDark}
                align="left"
                scaleY={1.74}
                className="h-[clamp(84px,13.2dvh,118px)] w-auto md:h-[clamp(96px,10.4vw,148px)]"
              />
              <p
                className={`hero-enter-sub mt-2 hidden text-[16.5px] font-medium tracking-[-0.01em] transition-colors duration-400 md:mt-3 md:block ${
                  isDark
                    ? 'text-[#E2D9F8]/88 drop-shadow-[0_2px_10px_rgba(14,7,38,0.45)]'
                    : 'text-[#312361]/78'
                }`}
              >
                {PROFILE.role}
              </p>
            </div>
          </div>

          {/* Mobile role subtitle kept cleanly readable above portrait contour */}
          <p
            className={`hero-enter-sub pointer-events-none absolute left-0 top-[calc(1.25rem+clamp(84px,13.2dvh,118px)*2+0.55rem)] z-30 text-[15.5px] font-medium tracking-[-0.01em] transition-colors duration-400 md:hidden ${
              isDark
                ? 'text-[#F0EBFF]/92 drop-shadow-[0_2px_12px_rgba(14,7,38,0.72)]'
                : 'text-[#24174E]/88 drop-shadow-[0_1px_10px_rgba(255,255,255,0.85)]'
            }`}
          >
            {PROFILE.role}
          </p>

          {/* Center Cut-Out 8K Portrait sits in front (z-20) of lower ELNENY text */}
          <div className="hero-enter-portrait pointer-events-auto relative z-20 -mx-5 flex w-[calc(100%+2.5rem)] items-end justify-center self-center md:mx-0 md:w-full md:max-w-[560px] lg:max-w-[620px]">
            <HeroPortraitXRay isDark={isDark} />
          </div>
        </div>

        {/* Raised Safe-Area Bottom Overlay Actions for all mobile screen heights & gesture bars */}
        <div className="hero-enter-cta pointer-events-none absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+2.25rem)] z-30 flex w-full items-end justify-between px-5 pb-3 sm:px-8 md:bottom-8 md:pb-9 lg:px-12 lg:pb-11">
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
