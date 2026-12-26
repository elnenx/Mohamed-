import React, { useEffect, useRef, useState } from 'react';
import { EDUCATION_ITEMS } from '../data/portfolioData';
import { TopographicBg } from './TopographicBg';

interface EducationSectionProps {
  isDark: boolean;
}

export const EducationSection: React.FC<EducationSectionProps> = ({ isDark }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setRevealed(true);
      return;
    }

    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px 240px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="education"
      ref={sectionRef}
      aria-label="Education"
      className={`relative overflow-hidden py-24 transition-colors duration-400 sm:py-32 ${
        isDark ? 'bg-[#150F2E] text-[#F5F3FF]' : 'bg-[#F6F5FB] text-[#120E1F]'
      }`}
    >
      <TopographicBg variant={isDark ? 'dark' : 'light'} />

      <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12">
        <h2
          className={`font-display text-[clamp(2.2rem,4.5vw,3.8rem)] leading-[1.05] font-extrabold tracking-[-0.03em] ${
            isDark ? 'text-white' : 'text-[#120E1F]'
          }`}
        >
          Education
        </h2>

        <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {EDUCATION_ITEMS.map((item, cardIdx) => {
            const isDiploma = item.kind === 'Diploma';
            return (
              <article
                key={item.id}
                className={`flex flex-col justify-between rounded-[28px] border p-7 transition-colors duration-400 sm:p-9 ${
                  isDiploma ? 'lg:col-span-7' : 'lg:col-span-5'
                } ${
                  isDark
                    ? 'border-white/10 bg-[#1D1540]/92 shadow-[0_18px_48px_rgba(6,3,18,0.4)]'
                    : 'border-[#120E1F]/8 bg-white shadow-[0_18px_48px_rgba(18,14,31,0.08)]'
                }`}
              >
                <div>
                  <p
                    className={`text-xs font-semibold ${
                      isDark ? 'text-[#A992F5]/80' : 'text-[#4B22D6]/85'
                    }`}
                  >
                    {item.kind}
                  </p>
                  <h3
                    className={`font-display mt-3 text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.08] font-extrabold tracking-[-0.025em] ${
                      isDark ? 'text-white' : 'text-[#120E1F]'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`mt-3 text-sm leading-relaxed sm:text-[15px] ${
                      isDark ? 'text-[#D6CCFF]/75' : 'text-[#120E1F]/68'
                    }`}
                  >
                    {item.institution}
                  </p>

                  {item.bullets && item.bullets.length > 0 && (
                    <ul
                      className={`mt-5 space-y-2.5 text-sm leading-relaxed ${
                        isDark ? 'text-[#F5F3FF]/82' : 'text-[#120E1F]/74'
                      }`}
                    >
                      {item.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-10 pt-4">
                  <p
                    className={`font-mono-tabular text-xs font-medium sm:text-sm ${
                      isDark ? 'text-[#D6CCFF]/70' : 'text-[#120E1F]/62'
                    }`}
                  >
                    {item.period}
                  </p>

                  <div
                    className="mt-3.5 grid gap-1.5 sm:gap-2"
                    style={{
                      gridTemplateColumns: `repeat(${item.segments.total}, minmax(0, 1fr))`,
                    }}
                    aria-label={`${item.segments.primaryLabel}${
                      item.segments.secondaryLabel ? `, ${item.segments.secondaryLabel}` : ''
                    }`}
                  >
                    {Array.from({ length: item.segments.total }).map((_, segIdx) => {
                      const isPrimary = segIdx < item.segments.primaryCount;
                      const delayMs = cardIdx * 180 + segIdx * 85;
                      return (
                        <div
                          key={segIdx}
                          className={`h-5 overflow-hidden rounded-md sm:h-6 ${
                            isDark ? 'bg-white/10' : 'bg-[#E9E7F1]'
                          }`}
                        >
                          <div
                            className="h-full w-full origin-left rounded-md transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                            style={{
                              backgroundColor: isPrimary
                                ? isDark
                                  ? '#7C5CFF'
                                  : '#5B37E5'
                                : '#A992F5',
                              transform: revealed ? 'scaleX(1)' : 'scaleX(0)',
                              transitionDelay: `${delayMs}ms`,
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div
                    className={`mt-2.5 flex items-center justify-between gap-4 text-[11px] font-medium sm:text-xs ${
                      isDark ? 'text-[#D6CCFF]/65' : 'text-[#120E1F]/58'
                    }`}
                  >
                    <span>{item.segments.primaryLabel}</span>
                    {item.segments.secondaryLabel && (
                      <span>{item.segments.secondaryLabel}</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
