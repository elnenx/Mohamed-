import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import {
  LEX_ENDPOINTS,
  LEX_ROLES,
  MORE_BUILDS,
  WORK_PROJECTS,
  type LexRole,
  type WorkProject,
} from '../data/portfolioData';
import { computeWorkPortalState, evaluateLexEndpoint } from '../utils/portfolioLogic';
import { ProjectModal, type ModalProject } from './ProjectModal';
import { TopographicBg } from './TopographicBg';

const HOODIE_SWATCHES = [
  { name: 'Butter', hex: '#F4DF8F', filter: 'hue-rotate(0deg) saturate(1)' },
  { name: 'Lilac', hex: '#A992F5', filter: 'hue-rotate(215deg) saturate(1.12)' },
  { name: 'Mint', hex: '#8EE4C1', filter: 'hue-rotate(96deg) saturate(1.05)' },
  { name: 'Coral', hex: '#F3A08E', filter: 'hue-rotate(-36deg) saturate(1.15)' },
];

export const WorkSection: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const [activeLexRole, setActiveLexRole] = useState<LexRole>('Lawyer');
  const [activeCardIdx, setActiveCardIdx] = useState<number>(0);
  const [pausedCards, setPausedCards] = useState<Record<string, boolean>>({});
  const [hoodieSwatchIdx, setHoodieSwatchIdx] = useState<number>(0);
  const [modalProject, setModalProject] = useState<ModalProject | null>(null);
  const [zoomProgress, setZoomProgress] = useState<number>(0);

  const portalRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Scroll-driven giant "WORK" portal scale transition
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setZoomProgress(0.25);
      return;
    }

    const handleScroll = () => {
      const portal = portalRef.current;
      if (!portal) return;
      const rect = portal.getBoundingClientRect();
      const total = Math.max(1, portal.offsetHeight - window.innerHeight);
      const passed = -rect.top;
      const p = Math.max(0, Math.min(1, passed / total));
      setZoomProgress(p);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // Track active sticky card to smoothly shift Work background tint
  useEffect(() => {
    const nodes = cardRefs.current.filter((n): n is HTMLDivElement => Boolean(n));
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const idx = Number(visible[0].target.getAttribute('data-card-index'));
          if (!Number.isNaN(idx)) setActiveCardIdx(idx);
        }
      },
      { rootMargin: '-25% 0px -35% 0px', threshold: [0.25, 0.55, 0.85] }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);

  const togglePause = (id: string) => {
    setPausedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const lightTint = WORK_PROJECTS[activeCardIdx]?.pageTint ?? '#EFEBF8';
  const activeBg = isDark ? '#150F2E' : lightTint;

  // Stationary-then-zooming portal state: holds steady on arrival (0..0.34), animates cleanly on scroll
  const portal = computeWorkPortalState(zoomProgress);

  const renderCardRight = (project: WorkProject) => {
    if (project.interactive === 'lex-rbac') {
      return (
        <div
          data-testid="lex-rbac-panel"
          className="flex h-full flex-col justify-between rounded-2xl border border-white/12 bg-[#160F36]/92 p-4 sm:p-6"
        >
          <div>
            <p className="text-xs font-medium text-[#C4B5FD]/85">Who is calling?</p>
            <div
              role="tablist"
              aria-label="LEX API caller role"
              className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#0D0824] p-1 sm:grid-cols-4"
            >
              {LEX_ROLES.map((role) => {
                const selected = activeLexRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveLexRole(role)}
                    className={`min-h-[38px] whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#A992F5] ${
                      selected
                        ? 'bg-white text-[#120E1F] shadow-sm'
                        : 'text-[#D6CCFF]/75 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    {role}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 divide-y divide-white/8" role="tabpanel">
              {LEX_ENDPOINTS.map((endpoint) => {
                const result = evaluateLexEndpoint(endpoint, activeLexRole);
                return (
                  <div
                    key={endpoint.id}
                    data-testid={`lex-endpoint-${endpoint.id}`}
                    data-status={result.status}
                    className="flex items-center justify-between gap-3 py-2.5 sm:py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">
                        {endpoint.title}
                      </p>
                      <p className="font-mono-tabular mt-0.5 truncate text-[11px] text-[#C4B5FD]/62">
                        {endpoint.method} {endpoint.path}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5 text-right">
                      <span
                        className={`font-mono-tabular text-xs font-bold ${
                          result.allowed ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'
                        }`}
                      >
                        {result.status}
                      </span>
                      <span
                        className={`w-[88px] text-xs font-medium ${
                          result.allowed ? 'text-[#E9E7F1]' : 'text-[#D6CCFF]/58'
                        }`}
                      >
                        {result.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    const isPaused = Boolean(pausedCards[project.id]);
    const isHoodis = project.id === 'hoodis3d';
    const currentSwatch = HOODIE_SWATCHES[hoodieSwatchIdx];

    return (
      <div className="relative flex h-full min-h-[260px] flex-col overflow-hidden rounded-2xl border border-black/10 bg-black/15 sm:min-h-[340px] lg:min-h-[410px]">
        {project.image ? (
          <img
            src={project.image}
            alt={project.imageAlt ?? `${project.name} preview`}
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className={`h-full w-full flex-1 object-cover transition-[filter] duration-500 showcase-motion-playing ${
              isPaused ? 'showcase-motion-paused' : ''
            }`}
            style={isHoodis ? { filter: currentSwatch.filter } : undefined}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center p-8 text-center">
            <span className="font-display text-3xl font-extrabold opacity-70">
              {project.name}
            </span>
          </div>
        )}

        {/* Interactive hoodie palette switcher for Hoodis3D */}
        {isHoodis && (
          <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1.5 shadow-md backdrop-blur-md">
            <span className="pr-1 text-[11px] font-semibold text-[#120E1F]">Color</span>
            {HOODIE_SWATCHES.map((swatch, sIdx) => (
              <button
                key={swatch.name}
                type="button"
                aria-label={`Switch hoodie color to ${swatch.name}`}
                aria-pressed={hoodieSwatchIdx === sIdx}
                onClick={() => setHoodieSwatchIdx(sIdx)}
                className={`h-5 w-5 rounded-full border transition-transform ${
                  hoodieSwatchIdx === sIdx
                    ? 'scale-110 border-[#120E1F] ring-2 ring-[#4B22D6]/40'
                    : 'border-black/20 hover:scale-105'
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            ))}
          </div>
        )}

        {/* Motion Pause / Play Toggle Button */}
        <button
          type="button"
          onClick={() => togglePause(project.id)}
          aria-label={isPaused ? `Play ${project.name} preview motion` : `Pause ${project.name} preview motion`}
          aria-pressed={isPaused}
          className="absolute right-3 bottom-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#120E1F]/78 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#4B22D6] focus-visible:outline-2 focus-visible:outline-white"
        >
          {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
        </button>
      </div>
    );
  };

  return (
    <section id="work" aria-label="Selected work">
      {/* Stationary-on-Arrival then Scroll-Animated "WORK" Portal */}
      <div
        ref={portalRef}
        data-testid="work-portal"
        data-work-phase={portal.phase}
        className={`relative h-[155vh] transition-colors duration-400 sm:h-[170vh] ${
          isDark ? 'bg-[#110D24]' : 'bg-[#EFEBF8]'
        }`}
      >
        <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
          <TopographicBg variant={isDark ? 'dark' : 'light'} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-150"
            style={{
              backgroundColor: activeBg,
              opacity: portal.overlayOpacity,
            }}
          />
          <h2
            className={`font-hero relative z-10 select-none text-[clamp(6.2rem,28vw,22rem)] leading-none font-black tracking-[-0.025em] will-change-transform ${
              isDark ? 'text-white' : 'text-[#120E1F]'
            }`}
            style={{
              transform: `scale(${portal.scale})`,
              opacity: portal.textOpacity,
            }}
          >
            WORK
          </h2>
        </div>
      </div>

      {/* Main Sticky Stacking Project Cards Area */}
      <div
        className="relative pb-24 pt-6 transition-colors duration-700 sm:pb-32"
        style={{ backgroundColor: activeBg }}
      >
        <TopographicBg variant={isDark ? 'dark' : 'tinted'} tintColor={activeBg} />

        <div className="relative z-10 mx-auto max-w-[1260px] px-4 sm:px-8 lg:px-10">
          <div className="space-y-10 sm:space-y-14">
            {WORK_PROJECTS.map((project, idx) => {
              const isPassed = idx < activeCardIdx;
              const isLight = project.isLightCard;

              return (
                <div
                  key={project.id}
                  id={`project-${project.id}`}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  data-card-index={idx}
                  className="sticky top-20 sm:top-24"
                  style={{ zIndex: 10 + idx }}
                >
                  <article
                    className="overflow-hidden rounded-[28px] p-6 shadow-[0_24px_65px_rgba(18,14,31,0.18)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:rounded-[34px] sm:p-8 lg:p-10"
                    style={{
                      backgroundColor: project.bgColor,
                      color: isLight ? '#120E1F' : '#F5F3FF',
                      transform: isPassed ? 'scale(0.96)' : 'scale(1)',
                      filter: isPassed ? 'brightness(0.86)' : 'brightness(1)',
                    }}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h3 className="font-display text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.02] font-extrabold tracking-[-0.03em]">
                        {project.name}
                      </h3>
                      <span
                        className={`text-xs font-medium sm:text-sm ${
                          isLight ? 'text-[#120E1F]/68' : 'text-white/70'
                        }`}
                      >
                        {project.type}
                      </span>
                    </div>

                    <div className="mt-7 grid grid-cols-1 items-stretch gap-7 lg:mt-9 lg:grid-cols-12 lg:gap-10">
                      <div className="flex flex-col justify-between gap-6 lg:col-span-4">
                        <div>
                          <p
                            className={`text-sm leading-relaxed sm:text-[15px] ${
                              isLight ? 'text-[#120E1F]/85' : 'text-white/82'
                            }`}
                          >
                            {project.description}
                          </p>
                          <p
                            className={`mt-5 text-xs leading-relaxed ${
                              isLight ? 'text-[#120E1F]/60' : 'text-white/55'
                            }`}
                          >
                            {project.tech}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() =>
                              setModalProject({ kind: 'flagship', project })
                            }
                            className={`min-h-[42px] whitespace-nowrap rounded-full px-5 py-2 text-xs font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-sm ${
                              isLight
                                ? 'bg-[#120E1F] text-white hover:bg-[#4B22D6] focus-visible:outline-[#120E1F]'
                                : 'bg-white text-[#120E1F] hover:bg-[#D6CCFF] focus-visible:outline-white'
                            }`}
                          >
                            {project.primaryButtonLabel}
                          </button>

                          <a
                            href={project.secondaryHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-full border px-5 py-2 text-xs font-medium transition-colors duration-200 sm:text-sm ${
                              isLight
                                ? 'border-[#120E1F]/25 text-[#120E1F] hover:border-[#120E1F] hover:bg-black/5'
                                : 'border-white/25 text-white hover:border-white/60 hover:bg-white/10'
                            }`}
                          >
                            <span>{project.secondaryButtonLabel}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>

                      <div className="lg:col-span-8">{renderCardRight(project)}</div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>

          {/* More Builds Section */}
          <div className="mt-24 sm:mt-28">
            <h3
              className={`font-display text-[clamp(2rem,4vw,3.1rem)] font-extrabold tracking-[-0.03em] ${
                isDark ? 'text-white' : 'text-[#120E1F]'
              }`}
            >
              More builds
            </h3>

            <div
              className={`mt-8 divide-y border-y ${
                isDark
                  ? 'divide-white/12 border-white/12'
                  : 'divide-[#120E1F]/12 border-[#120E1F]/12'
              }`}
            >
              {MORE_BUILDS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setModalProject({ kind: 'small', project: item })}
                  className="group flex w-full flex-col items-start justify-between gap-5 py-6 text-left transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-x-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4B22D6] sm:flex-row sm:items-center sm:py-7"
                >
                  <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-10">
                    <span
                      className={`font-display w-48 shrink-0 text-2xl font-extrabold tracking-tight transition-colors duration-200 sm:text-3xl ${
                        isDark
                          ? 'text-white group-hover:text-[#A992F5]'
                          : 'text-[#120E1F] group-hover:text-[#4B22D6]'
                      }`}
                    >
                      {item.name}
                    </span>
                    <span
                      className={`text-sm sm:text-[15px] ${
                        isDark ? 'text-[#D6CCFF]/72' : 'text-[#120E1F]/68'
                      }`}
                    >
                      {item.summary}
                    </span>
                  </div>

                  {/* Thumbnail Preview */}
                  <div
                    className={`h-20 w-36 shrink-0 overflow-hidden rounded-xl border bg-white shadow-sm transition-transform duration-300 group-hover:scale-[1.03] sm:h-22 sm:w-40 ${
                      isDark ? 'border-white/15' : 'border-[#120E1F]/12'
                    }`}
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        loading="eager"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#12131A] p-3 text-center text-white">
                        <span className="text-[9px] font-medium tracking-widest text-white/60">
                          Hello
                        </span>
                        <span className="font-display mt-0.5 text-xs font-bold tracking-tight text-white">
                          I Am Designer
                        </span>
                        <span className="mt-2 h-0.5 w-8 rounded-full bg-white/40" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ProjectModal
        selected={modalProject}
        isDark={isDark}
        onClose={() => setModalProject(null)}
      />
    </section>
  );
};
