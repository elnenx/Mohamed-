import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Mail, MessageCircle, Send } from 'lucide-react';
import {
  CONTACT_PROJECT_TYPES,
  CONTACT_TIMELINES,
  NAV_LINKS,
  PROFILE,
  type SectionId,
} from '../data/portfolioData';
import { triggerCvDownload } from '../utils/cvGenerator';
import { composeContactMessage } from '../utils/portfolioLogic';
import { TopographicBg } from './TopographicBg';
import { WavyDivider } from './WavyDivider';

interface ContactFooterSectionProps {
  isDark: boolean;
  onNavigate: (sectionId: SectionId) => void;
}

const SocialGlyph: React.FC<{ icon: 'linkedin' | 'github' | 'telegram' | 'instagram' }> = ({
  icon,
}) => {
  switch (icon) {
    case 'linkedin':
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
        </svg>
      );
    case 'github':
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
        </svg>
      );
    case 'telegram':
      return <Send className="h-4 w-4" aria-hidden="true" />;
    case 'instagram':
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
  }
};

export const ContactFooterSection: React.FC<ContactFooterSectionProps> = ({
  isDark,
  onNavigate,
}) => {
  const [name, setName] = useState('');
  const [projectType, setProjectType] = useState<string>(CONTACT_PROJECT_TYPES[0]);
  const [timeline, setTimeline] = useState<string>(CONTACT_TIMELINES[0]);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [sentChannel, setSentChannel] = useState<'whatsapp' | 'email' | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wordmarkRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setFooterVisible(true);
        }
      },
      { rootMargin: '0px 0px 240px 0px', threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const composed = composeContactMessage(
    { name, projectType, timeline, notes },
    {
      firstName: PROFILE.firstName,
      email: PROFILE.email,
      whatsappNumber: PROFILE.whatsappNumber,
    }
  );

  const handleDispatch = (channel: 'whatsapp' | 'email') => {
    if (!composed.valid) {
      setFormError(composed.error ?? 'Please enter your name first.');
      setSentChannel(null);
      nameInputRef.current?.focus();
      return;
    }

    setFormError(null);
    setSentChannel(channel);

    const link = document.createElement('a');
    link.href = channel === 'whatsapp' ? composed.whatsappUrl : composed.mailtoUrl;
    if (channel === 'whatsapp') {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      const temp = document.createElement('input');
      temp.value = PROFILE.email;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    }
  };

  return (
    <div
      id="contact"
      className={`relative transition-colors duration-400 ${
        isDark ? 'bg-[#110D24] text-[#F5F3FF]' : 'bg-[#EAE6F6] text-[#120E1F]'
      }`}
    >
      <WavyDivider
        topColor={isDark ? '#150F2E' : '#F6F5FB'}
        bottomColor={isDark ? '#110D24' : '#EAE6F6'}
      />

      <section
        aria-label="Start a project"
        className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-24"
      >
        <TopographicBg variant={isDark ? 'dark' : 'light'} />

        <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12">
          <h2
            className={`font-display text-[clamp(2.4rem,5.2vw,4.3rem)] leading-[1.02] font-extrabold tracking-[-0.03em] ${
              isDark ? 'text-white' : 'text-[#120E1F]'
            }`}
          >
            Start a project
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-14 lg:mt-16 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Fill-in-the-blank project brief */}
            <div className="lg:col-span-7">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleDispatch('whatsapp');
                }}
                noValidate
              >
                <div
                  className={`text-[clamp(1.45rem,2.7vw,2.15rem)] leading-[1.52] font-medium ${
                    isDark ? 'text-[#F5F3FF]/92' : 'text-[#120E1F]/92'
                  }`}
                >
                  <span>Hi {PROFILE.firstName}, I&apos;m </span>
                  <label htmlFor="contact-name" className="sr-only">
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    ref={nameInputRef}
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (formError) setFormError(null);
                      if (sentChannel) setSentChannel(null);
                    }}
                    placeholder="your name"
                    autoComplete="name"
                    aria-invalid={Boolean(formError)}
                    className={`mx-1 inline-block w-44 border-b-2 bg-transparent pb-0.5 focus:outline-none sm:w-56 ${
                      isDark
                        ? 'border-[#A992F5]/65 text-white placeholder:text-white/35 focus:border-white'
                        : 'border-[#4B22D6]/55 text-[#120E1F] placeholder:text-[#120E1F]/35 focus:border-[#4B22D6]'
                    }`}
                  />
                  <span>. I need </span>

                  <label htmlFor="contact-project-type" className="sr-only">
                    Project type
                  </label>
                  <select
                    id="contact-project-type"
                    value={projectType}
                    onChange={(e) => {
                      setProjectType(e.target.value);
                      if (sentChannel) setSentChannel(null);
                    }}
                    className={`mx-1 inline-block cursor-pointer border-b-2 pb-0.5 pr-2 focus:outline-none ${
                      isDark
                        ? 'border-[#A992F5]/65 bg-[#110D24] text-white focus:border-white'
                        : 'border-[#4B22D6]/55 bg-[#EAE6F6] text-[#120E1F] focus:border-[#4B22D6]'
                    }`}
                  >
                    {CONTACT_PROJECT_TYPES.map((option) => (
                      <option
                        key={option}
                        value={option}
                        className={isDark ? 'bg-[#181236] text-white' : 'bg-white text-[#120E1F]'}
                      >
                        {option}
                      </option>
                    ))}
                  </select>

                  <span> </span>
                  <label htmlFor="contact-timeline" className="sr-only">
                    Preferred timeline
                  </label>
                  <select
                    id="contact-timeline"
                    value={timeline}
                    onChange={(e) => {
                      setTimeline(e.target.value);
                      if (sentChannel) setSentChannel(null);
                    }}
                    className={`mx-1 inline-block cursor-pointer border-b-2 pb-0.5 pr-2 focus:outline-none ${
                      isDark
                        ? 'border-[#A992F5]/65 bg-[#110D24] text-white focus:border-white'
                        : 'border-[#4B22D6]/55 bg-[#EAE6F6] text-[#120E1F] focus:border-[#4B22D6]'
                    }`}
                  >
                    {CONTACT_TIMELINES.map((option) => (
                      <option
                        key={option}
                        value={option}
                        className={isDark ? 'bg-[#181236] text-white' : 'bg-white text-[#120E1F]'}
                      >
                        {option}
                      </option>
                    ))}
                  </select>
                  <span>.</span>
                </div>

                {formError && (
                  <p
                    role="alert"
                    className={`mt-4 rounded-xl border px-4 py-2.5 text-sm font-medium ${
                      isDark
                        ? 'border-rose-400/35 bg-rose-500/12 text-rose-200'
                        : 'border-rose-500/35 bg-rose-50 text-rose-800'
                    }`}
                  >
                    {formError}
                  </p>
                )}

                <div className="mt-8">
                  <label
                    htmlFor="contact-notes"
                    className={`block text-xs font-medium ${
                      isDark ? 'text-[#D6CCFF]/65' : 'text-[#120E1F]/65'
                    }`}
                  >
                    Anything else I should know (optional)
                  </label>
                  <textarea
                    id="contact-notes"
                    rows={4}
                    value={notes}
                    onChange={(e) => {
                      setNotes(e.target.value);
                      if (sentChannel) setSentChannel(null);
                    }}
                    placeholder="Share a link, rough scope, or stack requirements..."
                    className={`mt-2.5 w-full resize-y rounded-2xl border px-4 py-3 text-sm focus:outline-none ${
                      isDark
                        ? 'border-white/14 bg-[#181234]/85 text-white placeholder:text-white/32 focus:border-[#A992F5]'
                        : 'border-[#120E1F]/14 bg-white/90 text-[#120E1F] placeholder:text-[#120E1F]/40 focus:border-[#4B22D6]'
                    }`}
                  />
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleDispatch('whatsapp')}
                    className={`inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full px-6 py-2.5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B22D6] ${
                      isDark
                        ? 'bg-white text-[#120E1F] hover:bg-[#D6CCFF]'
                        : 'bg-[#120E1F] text-white hover:bg-[#4B22D6]'
                    }`}
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Send on WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDispatch('email')}
                    className={`inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border px-6 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4B22D6] ${
                      isDark
                        ? 'border-white/22 bg-white/5 text-white hover:border-white/50 hover:bg-white/12'
                        : 'border-[#120E1F]/20 bg-white/85 text-[#120E1F] hover:border-[#4B22D6] hover:bg-white'
                    }`}
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Send by email</span>
                  </button>
                </div>

                {sentChannel && (
                  <div
                    role="status"
                    className={`mt-4 rounded-2xl border p-4 text-sm ${
                      isDark
                        ? 'border-[#A992F5]/35 bg-[#22184C]/90 text-[#EFEAFF]'
                        : 'border-[#4B22D6]/25 bg-white text-[#120E1F]'
                    }`}
                  >
                    <p className="font-semibold">
                      Message prepared for {sentChannel === 'whatsapp' ? 'WhatsApp' : 'Email'}.
                    </p>
                    <p
                      className={`mt-1 whitespace-pre-line text-xs leading-relaxed ${
                        isDark ? 'text-[#D6CCFF]/82' : 'text-[#120E1F]/72'
                      }`}
                    >
                      {composed.message}
                    </p>
                  </div>
                )}

                <p
                  className={`mt-4 text-xs leading-relaxed ${
                    isDark ? 'text-[#D6CCFF]/52' : 'text-[#120E1F]/58'
                  }`}
                >
                  Your message opens in WhatsApp or your mail app, ready to send.
                  <br />
                  This site keeps nothing.
                </p>
              </form>
            </div>

            {/* Right Column: Availability, Email Copy & Socials */}
            <div className="flex flex-col justify-between gap-8 lg:col-span-5 lg:pl-8">
              <div>
                <p
                  className={`max-w-sm text-sm leading-relaxed sm:text-[15px] ${
                    isDark ? 'text-[#D6CCFF]/75' : 'text-[#120E1F]/72'
                  }`}
                >
                  {PROFILE.availability}
                </p>

                <div className="mt-6">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className={`block break-all text-lg font-semibold underline-offset-4 hover:underline sm:text-xl ${
                      isDark ? 'text-white' : 'text-[#120E1F]'
                    }`}
                  >
                    {PROFILE.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className={`mt-3 inline-flex min-h-[38px] items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#4B22D6] ${
                      isDark
                        ? 'border-white/18 bg-white/6 text-[#F5F3FF] hover:border-[#A992F5] hover:bg-white/12'
                        : 'border-[#120E1F]/16 bg-white/85 text-[#120E1F] hover:border-[#4B22D6] hover:bg-white'
                    }`}
                  >
                    {copiedEmail ? (
                      <>
                        <Check
                          className={`h-3.5 w-3.5 ${isDark ? 'text-[#86EFAC]' : 'text-emerald-600'}`}
                          aria-hidden="true"
                        />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy email</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div
                className={`divide-y border-t ${
                  isDark
                    ? 'divide-white/10 border-white/10'
                    : 'divide-[#120E1F]/12 border-[#120E1F]/12'
                }`}
              >
                {PROFILE.socials.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group flex min-h-[52px] items-center justify-between gap-4 py-3 text-sm transition-colors ${
                      isDark ? 'hover:text-[#A992F5]' : 'hover:text-[#4B22D6]'
                    }`}
                  >
                    <span
                      className={`flex items-center gap-3 font-medium ${
                        isDark
                          ? 'text-white group-hover:text-[#A992F5]'
                          : 'text-[#120E1F] group-hover:text-[#4B22D6]'
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                          isDark
                            ? 'bg-white/8 text-[#D6CCFF] group-hover:bg-[#4B22D6]/50 group-hover:text-white'
                            : 'bg-white/90 text-[#4B22D6] group-hover:bg-[#4B22D6] group-hover:text-white'
                        }`}
                      >
                        <SocialGlyph icon={social.icon} />
                      </span>
                      <span>{social.name}</span>
                    </span>
                    <span
                      className={`text-xs sm:text-sm ${
                        isDark
                          ? 'text-[#D6CCFF]/62 group-hover:text-white/90'
                          : 'text-[#120E1F]/62 group-hover:text-[#120E1F]'
                      }`}
                    >
                      {social.handle}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className={`relative overflow-hidden border-t pt-10 ${
          isDark ? 'border-white/10' : 'border-[#120E1F]/12'
        }`}
      >
        <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12">
          <div
            className={`flex flex-col items-start justify-between gap-4 text-xs sm:flex-row sm:items-center sm:text-sm ${
              isDark ? 'text-[#D6CCFF]/62' : 'text-[#120E1F]/65'
            }`}
          >
            <p>
              {PROFILE.fullName}, {PROFILE.locationFull}
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className={isDark ? 'transition-colors hover:text-white' : 'transition-colors hover:text-[#4B22D6]'}
                >
                  {link.label}
                </button>
              ))}
              <button
                type="button"
                onClick={triggerCvDownload}
                className={`font-medium transition-colors ${
                  isDark ? 'text-white hover:text-[#A992F5]' : 'text-[#120E1F] hover:text-[#4B22D6]'
                }`}
              >
                Download CV
              </button>
            </div>
          </div>
        </div>

        {/* Giant Full-Width 3D Gradient Wordmark rising into view */}
        <div
          ref={wordmarkRef}
          className="relative z-10 mt-8 w-full overflow-hidden px-2 pb-2 sm:mt-10 sm:px-4"
        >
          <p
            className="footer-wordmark-3d font-hero w-full text-center text-[clamp(4.4rem,19vw,16.5rem)] leading-[0.86] font-extrabold tracking-[-0.02em] whitespace-nowrap select-none transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transform: footerVisible ? 'translateY(0)' : 'translateY(14%)',
              opacity: footerVisible ? 1 : 0.78,
            }}
          >
            {PROFILE.fullName}
          </p>
        </div>
      </footer>
    </div>
  );
};
