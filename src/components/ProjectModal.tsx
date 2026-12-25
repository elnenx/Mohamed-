import React, { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { SmallBuild, WorkProject } from '../data/portfolioData';

export type ModalProject =
  | { kind: 'flagship'; project: WorkProject }
  | { kind: 'small'; project: SmallBuild };

interface ProjectModalProps {
  selected: ModalProject | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ selected, onClose }) => {
  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected, onClose]);

  if (!selected) return null;

  const isFlagship = selected.kind === 'flagship';
  const title = selected.project.name;
  const subtitle = isFlagship ? selected.project.type : 'Web build';
  const tech = selected.project.tech;
  const href = isFlagship ? selected.project.secondaryHref : selected.project.liveHref;
  const ctaLabel = isFlagship ? selected.project.secondaryButtonLabel : 'Open the site';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#110D24]/75 p-4 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#120E1F]/10 bg-[#F8F7FC] p-6 text-[#120E1F] shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#4B22D6]">{subtitle}</p>
            <h3
              id="project-modal-title"
              className="font-display mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl"
            >
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#120E1F]/12 bg-white text-[#120E1F] transition-colors hover:bg-[#120E1F] hover:text-white focus-visible:outline-2 focus-visible:outline-[#4B22D6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs font-medium text-[#120E1F]/60">{tech}</p>

        {isFlagship ? (
          <div className="mt-6 space-y-6">
            <div>
              <h4 className="text-sm font-bold text-[#120E1F]">Overview</h4>
              <p className="mt-2 text-sm leading-relaxed text-[#120E1F]/80 sm:text-[15px]">
                {selected.project.caseStudy.overview}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#120E1F]">Architecture</h4>
              <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#120E1F]/80">
                {selected.project.caseStudy.architecture.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4B22D6]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#120E1F]">Key highlights</h4>
              <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#120E1F]/80">
                {selected.project.caseStudy.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4B22D6]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {selected.project.image && (
              <div className="overflow-hidden rounded-2xl border border-[#120E1F]/10 bg-white">
                <img
                  src={selected.project.image}
                  alt={selected.project.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-56 w-full object-cover"
                />
              </div>
            )}
            <p className="text-sm leading-relaxed text-[#120E1F]/80 sm:text-[15px]">
              {selected.project.details}
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-[#120E1F]/10 pt-5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-full border border-[#120E1F]/18 px-5 py-2 text-sm font-medium text-[#120E1F] transition-colors hover:bg-[#120E1F]/6"
          >
            Close
          </button>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#120E1F] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4B22D6]"
          >
            <span>{ctaLabel}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
