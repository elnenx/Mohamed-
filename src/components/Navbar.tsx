import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Moon, Sun, X } from 'lucide-react';
import { NAV_LINKS, PROFILE, type SectionId } from '../data/portfolioData';

interface NavbarProps {
  activeSection: SectionId;
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (sectionId: SectionId) => void;
}

const CurlyRobotMascot: React.FC<{ size?: 'sm' | 'md'; idPrefix?: string }> = ({
  size = 'sm',
  idPrefix = 'bot',
}) => {
  const dims = size === 'md' ? { w: 34, h: 28 } : { w: 28, h: 23 };
  return (
    <svg
      width={dims.w}
      height={dims.h}
      viewBox="0 0 36 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_4px_10px_rgba(75,34,214,0.45)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${idPrefix}-head`} x1="18" y1="8" x2="18" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F4F2FF" />
          <stop offset="55%" stopColor="#CFCBE2" />
          <stop offset="100%" stopColor="#9B94B8" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-hair`} x1="18" y1="1" x2="18" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9B7BFF" />
          <stop offset="60%" stopColor="#7248F5" />
          <stop offset="100%" stopColor="#4F26C9" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-visor`} x1="18" y1="12" x2="18" y2="21.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1B1338" />
          <stop offset="100%" stopColor="#090614" />
        </linearGradient>
      </defs>

      {/* Sculpted layered purple curly hair */}
      <circle cx="10.2" cy="8.8" r="3.1" fill={`url(#${idPrefix}-hair)`} />
      <circle cx="25.8" cy="8.8" r="3.1" fill={`url(#${idPrefix}-hair)`} />
      <circle cx="13.2" cy="6" r="3.8" fill={`url(#${idPrefix}-hair)`} />
      <circle cx="22.8" cy="6" r="3.8" fill={`url(#${idPrefix}-hair)`} />
      <circle cx="18" cy="4.7" r="4.3" fill={`url(#${idPrefix}-hair)`} />
      {/* Subtle violet curl sheen */}
      <path
        d="M15.6 3.5 C 16.9 2.6, 19.2 2.6, 20.4 3.6"
        stroke="#DDD6FE"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Sleek side ear pods with purple LED dot */}
      <rect x="4.5" y="13.2" width="2.8" height="5.8" rx="1.4" fill="#A59EC0" />
      <rect x="28.7" y="13.2" width="2.8" height="5.8" rx="1.4" fill="#A59EC0" />
      <circle cx="5.9" cy="16.1" r="0.8" fill="#A992F5" />
      <circle cx="30.1" cy="16.1" r="0.8" fill="#A992F5" />

      {/* Metallic 3D chrome robot head */}
      <rect x="7" y="9.2" width="22" height="15.2" rx="7.2" fill={`url(#${idPrefix}-head)`} />
      <rect
        x="7.4"
        y="9.6"
        width="21.2"
        height="14.4"
        rx="6.8"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="0.8"
      />

      {/* Neck joint */}
      <rect x="14.5" y="24.2" width="7" height="3.6" rx="1.8" fill="#8C85A8" />

      {/* Glossy dark visor */}
      <rect x="10.2" y="12.4" width="15.6" height="8.8" rx="4.4" fill={`url(#${idPrefix}-visor)`} />
      <path
        d="M12.6 13.6 H 23.2"
        stroke="#A992F5"
        strokeOpacity="0.35"
        strokeWidth="0.9"
        strokeLinecap="round"
      />

      {/* Expressive luminous robot eyes */}
      <rect x="13.4" y="14.5" width="3" height="4.4" rx="1.5" fill="#F5F3FF" />
      <rect x="19.6" y="14.5" width="3" height="4.4" rx="1.5" fill="#F5F3FF" />
      <circle cx="14.4" cy="15.7" r="0.7" fill="#C4B5FD" />
      <circle cx="20.6" cy="15.7" r="0.7" fill="#C4B5FD" />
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
  const barDarkText = !isDark;

  return (
    <header
      className={`hero-enter-nav fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        isGlassPill ? 'px-3 pt-4 sm:px-6 sm:pt-4' : 'px-5 pt-6 sm:px-8 sm:pt-5'
      }`}
    >
      <div
        className={`mx-auto flex items-center justify-between gap-4 transition-all duration-300 ${
          isGlassPill
            ? isDark
              ? 'max-w-4xl rounded-full border border-white/14 bg-[#181136]/92 px-4 py-2 shadow-[0_12px_36px_rgba(6,3,18,0.45)] backdrop-blur-sm sm:px-5'
              : 'max-w-4xl rounded-full border border-[#120E1F]/10 bg-white/94 px-4 py-2 shadow-[0_12px_36px_rgba(18,14,31,0.14)] backdrop-blur-sm sm:px-5'
            : 'max-w-[1360px] rounded-full border border-transparent bg-transparent px-0.5 py-1 sm:px-2 sm:py-2'
        }`}
      >
        {/* Zone 1: Monogram Letters ONLY (MA) with refined curly robot mascot perched above */}
        <button
          type="button"
          onClick={() => handleLinkClick('hero')}
          className={`relative flex shrink-0 items-center whitespace-nowrap rounded-full py-1 px-1 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B22D6] ${
            barDarkText ? 'text-[#120E1F]' : 'text-[#F5F3FF]'
          }`}
          aria-label={`${PROFILE.initials}, back to top`}
        >
          <span className="relative inline-flex flex-col items-center">
            <span
              className={`pointer-events-none absolute left-1/2 -translate-x-1/2 transition-all duration-300 md:hidden ${
                isGlassPill ? '-top-[19px] scale-[0.8]' : '-top-[23px] scale-100'
              }`}
            >
              <CurlyRobotMascot size="md" idPrefix="mob-bot" />
            </span>
            <span className="font-brand text-[26px] leading-none font-extrabold tracking-[-0.04em] sm:text-[24px]">
              {PROFILE.initials}
            </span>
          </span>
        </button>

        {/* Zone 2: Center Nav Links with Sliding Violet Pill & Hopping Robot Mascot (Desktop) */}
        <nav aria-label="Primary" className="relative hidden items-center md:flex">
          <div ref={navContainerRef} className="relative flex items-center gap-1">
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
                className="mascot-hop absolute -top-[22px] left-1/2 -translate-x-1/2"
              >
                <CurlyRobotMascot size="sm" idPrefix="desk-bot" />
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
            data-testid="theme-toggle"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B22D6] ${
              barDarkText
                ? 'text-[#120E1F]/85 hover:bg-[#120E1F]/8 hover:text-[#120E1F]'
                : 'text-white/92 hover:bg-white/12 hover:text-white'
            }`}
          >
            {isDark ? (
              <Moon className="h-[19px] w-[19px] fill-current" />
            ) : (
              <Sun className="h-[19px] w-[19px]" />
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

          {/* Mobile sleek circular 2-line (=) menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors md:hidden ${
              barDarkText
                ? 'border-[#120E1F]/14 bg-[#120E1F]/7 text-[#120E1F] hover:bg-[#120E1F]/14'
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

      {/* Mobile Dropdown Drawer — supports both Light and Dark themes */}
      {mobileMenuOpen && (
        <div
          className={`mx-auto mt-2.5 max-w-4xl rounded-3xl border p-4 shadow-2xl backdrop-blur-md md:hidden ${
            isDark
              ? 'border-white/12 bg-[#181136]/96 text-white'
              : 'border-[#120E1F]/10 bg-white/96 text-[#120E1F]'
          }`}
        >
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
                      : isDark
                        ? 'text-white/85 hover:bg-white/10'
                        : 'text-[#120E1F]/85 hover:bg-[#120E1F]/6'
                  }`}
                >
                  <span>{link.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className={`mt-2 flex min-h-[46px] w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition-colors ${
                isDark
                  ? 'bg-white text-[#120E1F] hover:bg-[#D6CCFF]'
                  : 'bg-[#120E1F] text-white hover:bg-[#4B22D6]'
              }`}
            >
              Start a project
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
