import React, { useEffect, useRef, useState } from 'react';
import { PROFILE, type SectionId } from '../data/portfolioData';
import { triggerCvDownload } from '../utils/cvGenerator';
import { computeWordRevealOpacity } from '../utils/portfolioLogic';
import { TopographicBg } from './TopographicBg';

interface AboutSectionProps {
  onNavigate: (sectionId: SectionId) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onNavigate }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0.15);

  const words = PROFILE.aboutStatement.split(' ');

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgress(1);
      return;
    }

    const updateProgress = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Start illuminating as soon as section enters lower viewport; reach 100% by center
      const raw = (vh * 0.85 - rect.top) / (vh * 0.72);
      setProgress(Math.max(0.05, Math.min(1, raw)));
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-label="About Mohamed Ali"
      className="relative overflow-hidden bg-[#110D24] py-24 text-[#F5F3FF] sm:py-32 lg:py-40"
    >
      <TopographicBg variant="dark" />

      <div className="relative z-10 mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
        <p className="font-display max-w-[1040px] text-[clamp(2rem,4.3vw,3.6rem)] leading-[1.16] font-bold tracking-[-0.025em] [text-wrap:balance]">
          {words.map((word, idx) => {
            const opacity = computeWordRevealOpacity(idx, words.length, progress);
            return (
              <span
                key={`${word}-${idx}`}
                className="inline-block transition-opacity duration-150"
                style={{ opacity }}
              >
                {word}
                {idx < words.length - 1 ? '\u00A0' : ''}
              </span>
            );
          })}
        </p>

        <div className="mt-16 flex flex-col justify-between gap-10 border-t border-white/12 pt-10 lg:mt-20 lg:flex-row lg:items-end">
          <dl className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-10">
            <div>
              <dt className="text-xs font-medium tracking-wide text-[#A992F5]/75">Studied</dt>
              <dd className="mt-2 max-w-[210px] text-sm leading-relaxed font-medium text-[#F5F3FF]/92">
                {PROFILE.aboutMeta.studied}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-wide text-[#A992F5]/75">Languages</dt>
              <dd className="mt-2 max-w-[220px] text-sm leading-relaxed font-medium text-[#F5F3FF]/92">
                {PROFILE.aboutMeta.languages}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-wide text-[#A992F5]/75">Looking for</dt>
              <dd className="mt-2 max-w-[190px] text-sm leading-relaxed font-medium text-[#F5F3FF]/92">
                {PROFILE.aboutMeta.lookingFor}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="min-h-[44px] whitespace-nowrap rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#120E1F] transition-colors duration-200 hover:bg-[#D6CCFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A992F5]"
            >
              Get in touch
            </button>
            <button
              type="button"
              onClick={triggerCvDownload}
              className="min-h-[44px] whitespace-nowrap rounded-full border border-white/22 bg-white/5 px-6 py-2.5 text-sm font-medium text-[#F5F3FF] transition-colors duration-200 hover:border-white/45 hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A992F5]"
            >
              Download CV
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
