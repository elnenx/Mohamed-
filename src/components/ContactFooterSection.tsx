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

export const ContactFooterSection: React.FC<ContactFooterSectionProps> = ({ onNavigate }) => {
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
      { threshold: 0.15 }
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

    // Open via synthetic anchor so no window.open popup blocking occurs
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
      // Fallback copy via temporary input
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
    <div id="contact" className="relative bg-[#110D24] text-[#F5F3FF]">
      <WavyDivider topColor="#E9E7F1" bottomColor="#110D24" />

      <section aria-label="Start a project" className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-24">
        <TopographicBg variant="dark" />

        <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12">
          <h2 className="font-display text-[clamp(2.4rem,5.2vw,4.3rem)] leading-[1.02] font-extrabold tracking-[-0.03em] text-white">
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
                <div className="text-[clamp(1.45rem,2.7vw,2.15rem)] leading-[1.52] font-medium text-[#F5F3FF]/92">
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
                    className="mx-1 inline-block w-44 border-b-2 border-[#A992F5]/65 bg-transparent pb-0.5 text-white placeholder:text-white/35 focus:border-white focus:outline-none sm:w-56"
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
                    className="mx-1 inline-block cursor-pointer border-b-2 border-[#A992F5]/65 bg-[#110D24] pb-0.5 pr-2 text-white focus:border-white focus:outline-none"
                  >
                    {CONTACT_PROJECT_TYPES.map((option) => (
                      <option key={option} value={option} className="bg-[#181236] text-white">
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
                    className="mx-1 inline-block cursor-pointer border-b-2 border-[#A992F5]/65 bg-[#110D24] pb-0.5 pr-2 text-white focus:border-white focus:outline-none"
                  >
                    {CONTACT_TIMELINES.map((option) => (
                      <option key={option} value={option} className="bg-[#181236] text-white">
                        {option}
                      </option>
                    ))}
                  </select>
                  <span>.</span>
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl border border-rose-400/35 bg-rose-500/12 px-4 py-2.5 text-sm font-medium text-rose-200"
                  >
                    {formError}
                  </p>
                )}

                <div className="mt-8">
                  <label
                    htmlFor="contact-notes"
                    className="block text-xs font-medium text-[#D6CCFF]/65"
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
                    className="mt-2.5 w-full resize-y rounded-2xl border border-white/14 bg-[#181234]/85 px-4 py-3 text-sm text-white placeholder:text-white/32 focus:border-[#A992F5] focus:outline-none"
                  />
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleDispatch('whatsapp')}
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#120E1F] transition-colors duration-200 hover:bg-[#D6CCFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A992F5]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Send on WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDispatch('email')}
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border border-white/22 bg-white/5 px-6 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:border-white/50 hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A992F5]"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Send by email</span>
                  </button>
                </div>

                {sentChannel && (
                  <div
                    role="status"
                    className="mt-4 rounded-2xl border border-[#A992F5]/35 bg-[#22184C]/90 p-4 text-sm text-[#EFEAFF]"
                  >
                    <p className="font-semibold text-white">
                      Message prepared for {sentChannel === 'whatsapp' ? 'WhatsApp' : 'Email'}.
                    </p>
                    <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[#D6CCFF]/82">
                      {composed.message}
                    </p>
                  </div>
                )}

                <p className="mt-4 text-xs leading-relaxed text-[#D6CCFF]/52">
                  Your message opens in WhatsApp or your mail app, ready to send.
                  <br />
                  This site keeps nothing.
                </p>
              </form>
            </div>

            {/* Right Column: Availability, Email Copy & Socials */}
            <div className="flex flex-col justify-between gap-8 lg:col-span-5 lg:pl-8">
              <div>
                <p className="max-w-sm text-sm leading-relaxed text-[#D6CCFF]/75 sm:text-[15px]">
                  {PROFILE.availability}
                </p>

                <div className="mt-6">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="block break-all text-lg font-semibold text-white underline-offset-4 hover:underline sm:text-xl"
                  >
                    {PROFILE.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="mt-3 inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/18 bg-white/6 px-4 py-1.5 text-xs font-medium text-[#F5F3FF] transition-colors hover:border-[#A992F5] hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-[#A992F5]"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#86EFAC]" aria-hidden="true" />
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

              <div className="divide-y divide-white/10 border-t border-white/10">
                {PROFILE.socials.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-[52px] items-center justify-between gap-4 py-3 text-sm transition-colors hover:text-[#A992F5]"
                  >
                    <span className="flex items-center gap-3 font-medium text-white group-hover:text-[#A992F5]">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/8 text-[#D6CCFF] transition-colors group-hover:bg-[#4B22D6]/50 group-hover:text-white">
                        <SocialGlyph icon={social.icon} />
                      </span>
                      <span>{social.name}</span>
                    </span>
                    <span className="text-xs text-[#D6CCFF]/62 group-hover:text-white/90 sm:text-sm">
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
      <footer className="relative overflow-hidden border-t border-white/10 pt-10">
        <div className="relative z-10 mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-4 text-xs text-[#D6CCFF]/62 sm:flex-row sm:items-center sm:text-sm">
            <p>
              {PROFILE.fullName}, {PROFILE.locationFull}
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className="transition-colors hover:text-white"
                >
                  {link.label}
                </button>
              ))}
              <button
                type="button"
                onClick={triggerCvDownload}
                className="font-medium text-white transition-colors hover:text-[#A992F5]"
              >
                Download CV
              </button>
            </div>
          </div>
        </div>

        {/* Giant Full-Width 3D Gradient Lilac Wordmark rising into view */}
        <div
          ref={wordmarkRef}
          className="relative z-10 mt-8 w-full overflow-hidden px-2 pb-2 sm:mt-10 sm:px-4"
        >
          <p
            className="footer-wordmark-3d font-display w-full text-center text-[clamp(3.3rem,13.6vw,13.4rem)] leading-[0.88] font-extrabold tracking-[-0.04em] whitespace-nowrap select-none transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transform: footerVisible ? 'translateY(0)' : 'translateY(42%)',
              opacity: footerVisible ? 1 : 0.2,
            }}
          >
            {PROFILE.fullName}
          </p>
        </div>
      </footer>
    </div>
  );
};
