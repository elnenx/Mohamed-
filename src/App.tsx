import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { AboutSection } from './components/AboutSection';
import { ContactFooterSection } from './components/ContactFooterSection';
import { EducationSection } from './components/EducationSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { SkillsSection } from './components/SkillsSection';
import { WavyDivider } from './components/WavyDivider';
import { WorkSection } from './components/WorkSection';
import { MORE_BUILDS, WORK_PROJECTS, type SectionId } from './data/portfolioData';
import { getActiveSectionFromOffsets } from './utils/portfolioLogic';

const TRACKED_SECTIONS: SectionId[] = [
  'hero',
  'about',
  'skills',
  'work',
  'education',
  'contact',
];

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [activeSection, setActiveSection] = useState<SectionId>('hero');
  const lenisRef = useRef<Lenis | null>(null);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Eagerly preload and decode below-the-fold project assets right after hero entrance finishes
  useEffect(() => {
    let imgs: HTMLImageElement[] = [];
    const timer = window.setTimeout(() => {
      const srcs = [
        ...WORK_PROJECTS.map((p) => p.image),
        ...MORE_BUILDS.map((b) => b.image),
      ].filter((s): s is string => Boolean(s));

      imgs = srcs.map((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.referrerPolicy = 'no-referrer';
        img.src = src;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
        return img;
      });
    }, 2200);

    return () => {
      window.clearTimeout(timer);
      imgs.length = 0;
    };
  }, []);

  // Lenis smooth scrolling on-demand RAF (zero idle CPU, respects prefers-reduced-motion)
  const wakeLenisRef = useRef<() => void>(() => {});

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.0,
      smoothWheel: true,
      touchMultiplier: 1.35,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    let activeUntil = 0;

    const loop = (time: number) => {
      lenis.raf(time);
      if (time < activeUntil || lenis.isScrolling) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      activeUntil = performance.now() + 1200;
      if (!rafId) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    wakeLenisRef.current = wake;
    window.addEventListener('wheel', wake, { passive: true });
    window.addEventListener('touchmove', wake, { passive: true });
    window.addEventListener('scroll', wake, { passive: true });

    return () => {
      window.removeEventListener('wheel', wake);
      window.removeEventListener('touchmove', wake);
      window.removeEventListener('scroll', wake);
      if (rafId) window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Deterministic scrollspy for active navbar pill & hopping mascot
  useEffect(() => {
    const updateActive = () => {
      const offsets: { id: SectionId; top: number }[] = [];
      for (const id of TRACKED_SECTIONS) {
        const el = document.getElementById(id);
        if (el) {
          offsets.push({
            id,
            top: el.getBoundingClientRect().top + window.scrollY,
          });
        }
      }
      setActiveSection(getActiveSectionFromOffsets(window.scrollY, offsets, 240));
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive);
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  const scrollToElement = useCallback((el: HTMLElement | null, offset = -20) => {
    if (!el) return;
    if (lenisRef.current) {
      wakeLenisRef.current();
      lenisRef.current.scrollTo(el, { offset });
    } else {
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  const handleNavigate = useCallback(
    (sectionId: SectionId) => {
      if (sectionId === 'hero') {
        if (lenisRef.current) {
          wakeLenisRef.current();
          lenisRef.current.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
      const target = document.getElementById(sectionId);
      scrollToElement(target, sectionId === 'work' ? 0 : -12);
    },
    [scrollToElement]
  );

  const handleJumpToProject = useCallback(
    (projectId: string) => {
      const target = document.getElementById(`project-${projectId}`);
      scrollToElement(target, -96);
    },
    [scrollToElement]
  );

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-400 ${
        isDark ? 'bg-[#110D24] text-[#F5F3FF]' : 'bg-[#F5F3FB] text-[#120E1F]'
      }`}
    >
      <Navbar
        activeSection={activeSection}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onNavigate={handleNavigate}
      />

      <main>
        <HeroSection isDark={isDark} onNavigate={handleNavigate} />

        {/* Organic hand-drawn wavy edge overlaid cleanly on Hero bottom with zero seam */}
        <WavyDivider
          topColor="transparent"
          bottomColor={isDark ? '#110D24' : '#F6F5FB'}
          className="z-30 -mt-10 sm:-mt-14 md:-mt-16"
        />

        <AboutSection isDark={isDark} onNavigate={handleNavigate} />
        <SkillsSection isDark={isDark} onJumpToProject={handleJumpToProject} />
        <WorkSection isDark={isDark} />
        <EducationSection isDark={isDark} />
        <ContactFooterSection isDark={isDark} onNavigate={handleNavigate} />
      </main>
    </div>
  );
}
