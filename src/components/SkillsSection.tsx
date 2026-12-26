import React, { useEffect, useRef, useState } from 'react';
import { LEX_ENDPOINTS, SKILL_BLOCKS } from '../data/portfolioData';
import { TopographicBg } from './TopographicBg';

interface SkillsSectionProps {
  isDark: boolean;
  onJumpToProject: (projectId: string) => void;
}

const DB_TABLES = [
  'Users',
  'Lawyers',
  'Cases',
  'Reviews',
  'Verifications',
  'RoleClaims',
];

export const SkillsSection: React.FC<SkillsSectionProps> = ({ isDark, onJumpToProject }) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const blockRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const elements = blockRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const idx = Number(visible[0].target.getAttribute('data-skill-index'));
          if (!Number.isNaN(idx)) {
            setActiveIndex(idx);
          }
        }
      },
      {
        rootMargin: '-28% 0px -38% 0px',
        threshold: [0.2, 0.5, 0.8],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const isLayerActive = (layerIdx: 0 | 1 | 2) => {
    if (activeIndex === 3) return true;
    return activeIndex === layerIdx;
  };

  return (
    <section
      id="skills"
      aria-label="Skills and technology stack"
      className={`relative py-24 transition-colors duration-400 sm:py-32 ${
        isDark ? 'bg-[#110D24] text-[#F5F3FF]' : 'bg-[#EFEBF8] text-[#120E1F]'
      }`}
    >
      <TopographicBg variant={isDark ? 'dark' : 'light'} />

      <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12">
        <h2
          className={`font-display text-[clamp(2.2rem,4.5vw,3.8rem)] leading-[1.05] font-extrabold tracking-[-0.03em] ${
            isDark ? 'text-white' : 'text-[#120E1F]'
          }`}
        >
          What I work with
        </h2>

        <div className="mt-14 grid grid-cols-1 items-start gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: 4 Scrolling Skill Blocks */}
          <div className="space-y-16 lg:col-span-6 lg:space-y-28 lg:pb-16">
            {SKILL_BLOCKS.map((block, index) => {
              const isSelected = activeIndex === index;
              return (
                <div
                  key={block.id}
                  ref={(el) => {
                    blockRefs.current[index] = el;
                  }}
                  data-skill-index={index}
                  className={`rounded-3xl border p-6 transition-all duration-400 sm:p-7 ${
                    isDark
                      ? isSelected
                        ? 'border-[#A992F5]/30 bg-white/[0.04]'
                        : 'border-white/8 bg-transparent opacity-78 hover:opacity-100'
                      : isSelected
                        ? 'border-[#4B22D6]/30 bg-white shadow-[0_14px_38px_rgba(75,34,214,0.08)]'
                        : 'border-[#120E1F]/10 bg-white/55 opacity-82 hover:bg-white/85 hover:opacity-100'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className="w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4B22D6]"
                  >
                    <h3
                      className={`font-display text-2xl font-bold tracking-tight sm:text-3xl ${
                        isDark ? 'text-white' : 'text-[#120E1F]'
                      }`}
                    >
                      {block.title}
                    </h3>
                    <p
                      className={`mt-2 text-sm sm:text-base ${
                        isDark ? 'text-[#D6CCFF]/72' : 'text-[#120E1F]/65'
                      }`}
                    >
                      {block.subtitle}
                    </p>
                  </button>

                  {/* Tech Chips */}
                  <div className="mt-6 flex flex-wrap gap-2">
                    {block.chips.map((chip) => (
                      <span
                        key={chip.label}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium sm:text-[13px] ${
                          isDark
                            ? 'border-white/12 bg-[#1A1436] text-[#F5F3FF]/92'
                            : 'border-[#120E1F]/10 bg-[#F7F5FC] text-[#120E1F]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`font-mono-tabular flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-semibold ${
                            isDark
                              ? 'bg-[#4B22D6]/40 text-[#D6CCFF]'
                              : 'bg-[#4B22D6]/12 text-[#4B22D6]'
                          }`}
                        >
                          {chip.badge}
                        </span>
                        <span>{chip.label}</span>
                      </span>
                    ))}
                  </div>

                  {/* Extra Skills */}
                  <p
                    className={`mt-5 text-xs leading-relaxed sm:text-[13px] ${
                      isDark ? 'text-[#D6CCFF]/55' : 'text-[#120E1F]/58'
                    }`}
                  >
                    {block.extra}
                  </p>

                  {/* Project Jump Links */}
                  {block.projectLinks.length > 0 && (
                    <div
                      className={`mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-[13px] ${
                        isDark ? 'text-[#D6CCFF]/70' : 'text-[#120E1F]/68'
                      }`}
                    >
                      <span>See it in</span>
                      {block.projectLinks.map((link, linkIdx) => (
                        <React.Fragment key={link.projectId}>
                          <button
                            type="button"
                            onClick={() => onJumpToProject(link.projectId)}
                            className={`font-semibold underline underline-offset-4 transition-colors ${
                              isDark
                                ? 'text-white decoration-[#A992F5]/60 hover:text-[#A992F5]'
                                : 'text-[#4B22D6] decoration-[#4B22D6]/45 hover:text-[#120E1F]'
                            }`}
                          >
                            {link.label}
                          </button>
                          {linkIdx < block.projectLinks.length - 1 && (
                            <span
                              aria-hidden="true"
                              className={isDark ? 'text-white/40' : 'text-[#120E1F]/35'}
                            >
                              ,
                            </span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Column: Sticky 3D Isometric Exploded Architecture Stack */}
          <div className="lg:sticky lg:top-28 lg:col-span-6">
            <div
              data-testid="skills-isometric-stack"
              data-active-layer={SKILL_BLOCKS[activeIndex]?.id ?? 'frontend'}
              className="relative mx-auto flex min-h-[430px] w-full max-w-[540px] flex-col items-center justify-center py-6 sm:min-h-[520px]"
              style={{ perspective: '1200px' }}
            >
              {/* Layer Selector Quick Pills */}
              <div
                className={`mb-8 flex flex-wrap items-center justify-center gap-1.5 rounded-full border p-1 ${
                  isDark
                    ? 'border-white/10 bg-[#171130]/90'
                    : 'border-[#120E1F]/10 bg-white/90 shadow-sm'
                }`}
              >
                {SKILL_BLOCKS.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-pressed={activeIndex === idx}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                      activeIndex === idx
                        ? 'bg-[#4B22D6] text-white shadow-sm'
                        : isDark
                          ? 'text-[#D6CCFF]/70 hover:text-white'
                          : 'text-[#120E1F]/70 hover:text-[#120E1F]'
                    }`}
                  >
                    {b.title}
                  </button>
                ))}
              </div>

              {/* Exploded 3-Layer Stack */}
              <div className="relative h-[340px] w-full max-w-[440px] origin-center scale-[0.88] sm:h-[400px] sm:scale-100">
                {/* LAYER 2 (Bottom): Database Tables */}
                <button
                  type="button"
                  onClick={() => setActiveIndex(2)}
                  aria-label="Highlight Database layer"
                  className="absolute inset-x-4 bottom-0 h-[178px] w-[calc(100%-2rem)] rounded-2xl border text-left transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-[#A992F5]"
                  style={{
                    transform: `rotateX(52deg) rotateZ(-28deg) translate3d(0, ${
                      isLayerActive(2) ? '-14px' : '12px'
                    }, ${isLayerActive(2) ? '18px' : '0px'}) scale(${
                      isLayerActive(2) ? 1.03 : 0.96
                    })`,
                    opacity: isLayerActive(2) ? 1 : 0.36,
                    borderColor: isLayerActive(2)
                      ? 'rgba(169, 146, 245, 0.72)'
                      : 'rgba(255, 255, 255, 0.14)',
                    background: 'linear-gradient(135deg, #1E1644 0%, #130E2B 100%)',
                    boxShadow: isLayerActive(2)
                      ? '0 26px 55px rgba(75, 34, 214, 0.34), 0 0 0 1px rgba(169,146,245,0.28)'
                      : '0 16px 32px rgba(18, 14, 31, 0.25)',
                    zIndex: isLayerActive(2) && activeIndex === 2 ? 30 : 10,
                  }}
                >
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tabular text-[11px] font-semibold text-[#A992F5]">
                        LEX Database · SQL Server
                      </span>
                      <span className="font-mono-tabular text-[10px] text-white/50">
                        EF Core
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {DB_TABLES.map((table) => (
                        <div
                          key={table}
                          className="rounded-lg border border-[#A992F5]/25 bg-[#2A1F5A]/80 px-2.5 py-2 text-center font-mono-tabular text-[11px] font-medium text-[#EFEAFF]"
                        >
                          {table}
                        </div>
                      ))}
                    </div>
                  </div>
                </button>

                {/* LAYER 1 (Middle): API Endpoints */}
                <button
                  type="button"
                  onClick={() => setActiveIndex(1)}
                  aria-label="Highlight Back end API layer"
                  className="absolute inset-x-4 top-[92px] h-[182px] w-[calc(100%-2rem)] rounded-2xl border text-left transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-[#A992F5]"
                  style={{
                    transform: `rotateX(52deg) rotateZ(-28deg) translate3d(0, ${
                      isLayerActive(1) ? '-26px' : '0px'
                    }, ${isLayerActive(1) ? '26px' : '0px'}) scale(${
                      isLayerActive(1) ? 1.03 : 0.96
                    })`,
                    opacity: isLayerActive(1) ? 1 : 0.36,
                    borderColor: isLayerActive(1)
                      ? 'rgba(169, 146, 245, 0.78)'
                      : 'rgba(255, 255, 255, 0.14)',
                    background: 'linear-gradient(135deg, #241954 0%, #161033 100%)',
                    boxShadow: isLayerActive(1)
                      ? '0 28px 58px rgba(75, 34, 214, 0.36), 0 0 0 1px rgba(169,146,245,0.3)'
                      : '0 16px 32px rgba(18, 14, 31, 0.25)',
                    zIndex: isLayerActive(1) && activeIndex === 1 ? 30 : 20,
                  }}
                >
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tabular text-[11px] font-semibold text-[#C4B5FD]">
                        LEX API · ASP.NET Core
                      </span>
                      <span className="font-mono-tabular text-[10px] text-white/50">
                        JWT RBAC
                      </span>
                    </div>
                    <div className="mt-2.5 space-y-1.5">
                      {LEX_ENDPOINTS.slice(0, 4).map((ep) => (
                        <div
                          key={ep.id}
                          className="flex items-center gap-2 rounded-md bg-white/[0.06] px-2 py-1 font-mono-tabular text-[10px] text-[#E9E7F1]"
                        >
                          <span className="w-9 shrink-0 font-semibold text-[#A992F5]">
                            {ep.method}
                          </span>
                          <span className="truncate opacity-85">{ep.path}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </button>

                {/* LAYER 0 (Top): UI Storefront Screenshot */}
                <button
                  type="button"
                  onClick={() => setActiveIndex(0)}
                  aria-label="Highlight Front end UI layer"
                  className="absolute inset-x-4 top-0 h-[184px] w-[calc(100%-2rem)] overflow-hidden rounded-2xl border text-left transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-[#A992F5]"
                  style={{
                    transform: `rotateX(52deg) rotateZ(-28deg) translate3d(0, ${
                      isLayerActive(0) ? '-26px' : '-4px'
                    }, ${isLayerActive(0) ? '34px' : '0px'}) scale(${
                      isLayerActive(0) ? 1.03 : 0.96
                    })`,
                    opacity: isLayerActive(0) ? 1 : 0.36,
                    borderColor: isLayerActive(0)
                      ? 'rgba(75, 34, 214, 0.45)'
                      : 'rgba(18, 14, 31, 0.14)',
                    background: '#FFFFFF',
                    boxShadow: isLayerActive(0)
                      ? '0 30px 64px rgba(75, 34, 214, 0.28), 0 0 0 1px rgba(255,255,255,0.45)'
                      : '0 16px 32px rgba(18, 14, 31, 0.2)',
                    zIndex: isLayerActive(0) && activeIndex === 0 ? 35 : 25,
                  }}
                >
                  <img
                    src="/src/assets/images/project_ecommerce_1798226165670.jpg"
                    alt="Front-end React UI storefront preview layer"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
