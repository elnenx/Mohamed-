import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Moon, Sun, X } from 'lucide-react';
import { NAV_LINKS, PROFILE, type SectionId } from '../data/portfolioData';

interface NavbarProps {
  activeSection: SectionId;
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (sectionId: SectionId) => void;
}

const CurlyRobotMascot: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'sm' }) => {
  const dims = size === 'md' ? { w: 32, h: 26 } : { w: 26, h: 22 };
  return (
    <svg
      width={dims.w}
      height={dims.h}
      viewBox="0 0 32 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_3px_8px_rgba(75,34,214,0.45)]"
      aria-hidden="true"
    >
      {/* Curly purple hair tuft */}
      <circle cx="11.5" cy="5.5" r="3.4" fill="#6E49E8" />
      <circle cx="16" cy="4.2" r="3.8" fill="#7D58F4" />
      <circle cx="20.5" cy="5.5" r="3.4" fill="#6E49E8" />
      <circle cx="8.8" cy="8.2" r="2.6" fill="#5D39D6" />
      <circle cx="23.2" cy="8.2" r="2.6" fill="#5D39D6" />
      {/* Side ear pods */}
      <rect x="4.2" y="12" width="2.4" height="5" rx="1.2" fill="#9992B0" />
      <rect x="25.4" y="12" width="2.4" height="5" rx="1.2" fill="#9992B0" />
      {/* Metallic silver robot head */}
      <rect x="6.5" y="8.2" width="19" height="13.8" rx="6.5" fill="#D4D2E2" />
      {/* Neck base */}
      <rect x="13" y="21.5" width="6" height="3.2" rx="1.5" fill="#9E9AB2" />
      {/* Dark oval visor */}
      <rect x="9.3" y="11.2" width="13.4" height="7.6" rx="3.8" fill="#141024" />
      {/* Two bright vertical oval eyes */}
      <rect x="12.2" y="13.1" width="2.5" height="3.8" rx="1.25" fill="#FFFFFF" />
      <rect x="17.3" y="13.1" width="2.5" height="3.8" rx="1.25" fill="#FFFFFF" />
    </svg>
  );
};

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  isDark,
  onToggleTheme,
  onNavigate,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });
  const [hopKey, setHopKey] = useState(0);

  const navContainerRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const activeNavId = NAV_LINKS.some((l) => l.id === activeSection) ? activeSection : null;

  useLayoutEffect(() => {
    const measure = () => {
      if (!activeNavId || !navContainerRef.current) {
        setPillStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const el = linkRefs.current[activeNavId];
      if (!el) return;
      const containerRect = navContainerRef.current.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      setPillStyle({
        left: elRect.left - containerRect.left,
        width: elRect.width,
        visible: true,
      });
    };

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [activeNavId, scrolled]);

  useEffect(() => {
    if (activeNavId) {
      setHopKey((k) => k + 1);
    }
  }, [activeNavId]);

  const handleLinkClick = (id: SectionId) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  const isGlassPill = scrolled;
  const barDarkText = isGlassPill ? true : !isDark;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        isGlassPill ? 'px-3 pt-3 sm:px-6 sm:pt-4' : 'px-4 pt-5 sm:px-8 sm:pt-5'
      }`}
    >
      <div
        className={`mx-auto flex items-center justify-between gap-4 transition-all duration-300 ${
          isGlassPill
            ? 'max-w-4xl rounded-full border border-[#120E1F]/10 bg-white/94 px-3.5 py-2 shadow-[0_12px_36px_rgba(18,14,31,0.16)] backdrop-blur-sm sm:px-5'
            : 'max-w-[1360px] rounded-full border border-transparent bg-transparent px-1 py-1.5 sm:px-2 sm:py-2'
        }`}
      >
        {/* Zone 1: Monogram (with curly robot mascot perched above on mobile) + Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('hero')}
          className={`relative flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full py-1 pr-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B22D6] ${
            barDarkText ? 'text-[#120E1F]' : 'text-[#F5F3FF]'
          }`}
          aria-label="Mohamed Ali, back to top"
        >
          <span className="relative inline-flex flex-col items-center">
            {/* Robot mascot perched right above MA on mobile just like reference screenshot */}
            <span className="pointer-events-none absolute -top-[22px] left-1/2 -translate-x-1/2 md:hidden">
              <CurlyRobotMascot size="md" />
            </span>
            <span className="font-hero text-[24px] leading-none font-extrabold tracking-[-0.04em] sm:text-xl">
              {PROFILE.initials}
            </span>
          </span>
          <span className="font-hero text-[15.5px] font-bold tracking-[-0.02em] sm:text-[15px] sm:font-semibold">
            {PROFILE.fullName}
          </span>
        </button>

        {/* Zone 2: Center Nav Links with Sliding Violet Pill & Hopping Robot Mascot (Desktop) */}
        <nav
          aria-label="Primary"
          className="relative hidden items-center md:flex"
        >
          <div ref={navContainerRef} className="relative flex items-center gap-1">
            {/* Sliding active violet pill + curly robot mascot sitting on top */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 rounded-full bg-[#6D4AFF] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `translate3d(${pillStyle.left}px, 0, 0)`,
                width: `${pillStyle.width}px`,
                opacity: pillStyle.visible ? 1 : 0,
              }}
            >
              <div
                key={hopKey}
                className="mascot-hop absolute -top-[20px] left-1/2 -translate-x-1/2"
              >
                <CurlyRobotMascot size="sm" />
              </div>
            </div>

            {NAV_LINKS.map((link) => {
              const isActive = activeNavId === link.id;
              return (
                <button
                  key={link.id}
                  ref={(el) => {
                    linkRefs.current[link.id] = el;
                  }}
                  type="button"
                  onClick={() => handleLinkClick(link.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative z-10 shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B22D6] ${
                    isActive
                      ? 'text-white'
                      : barDarkText
                        ? 'text-[#120E1F]/78 hover:text-[#120E1F]'
                        : 'text-[#F5F3FF]/82 hover:text-white'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Zone 3: Theme Toggle + Start a project CTA (Desktop) / Circular 2-line Menu Button (Mobile) */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            aria-pressed={isDark}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B22D6] ${
              barDarkText
                ? 'text-[#120E1F]/85 hover:bg-[#120E1F]/8 hover:text-[#120E1F]'
                : 'text-white/90 hover:bg-white/12 hover:text-white'
            }`}
          >
            {isDark ? (
              <Moon className="h-[18px] w-[18px] fill-current" />
            ) : (
              <Sun className="h-[18px] w-[18px]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleLinkClick('contact')}
            className={`hidden shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B22D6] md:inline-flex sm:px-5 sm:text-sm ${
              barDarkText
                ? 'bg-[#120E1F] text-white hover:bg-[#4B22D6]'
                : 'bg-white text-[#120E1F] hover:bg-[#E9E7F1]'
            }`}
          >
            Start a project
          </button>

          {/* Mobile sleek circular 2-line (=) menu button matching reference screenshot */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors md:hidden ${
              barDarkText
                ? 'border-[#120E1F]/12 bg-[#120E1F]/8 text-[#120E1F] hover:bg-[#120E1F]/14'
                : 'border-white/14 bg-white/10 text-white hover:bg-white/18'
            }`}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <span className="flex flex-col items-center justify-center gap-[5px]" aria-hidden="true">
                <span className="block h-[2px] w-[17px] rounded-full bg-current" />
                <span className="block h-[2px] w-[17px] rounded-full bg-current" />
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="mx-auto mt-2.5 max-w-4xl rounded-3xl border border-white/12 bg-[#181136]/96 p-4 text-white shadow-2xl backdrop-blur-md md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeNavId === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleLinkClick(link.id)}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-2xl px-4 py-2.5 text-left text-base font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#6D4AFF] text-white'
                      : 'text-white/85 hover:bg-white/10'
                  }`}
                >
                  <span>{link.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="mt-2 flex min-h-[46px] w-full items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#120E1F] transition-colors hover:bg-[#D6CCFF]"
            >
              Start a project
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
