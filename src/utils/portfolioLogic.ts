import type { LexEndpoint, LexRole, SectionId } from '../data/portfolioData';

export interface LexEndpointResult {
  status: 200 | 401 | 403;
  label: 'Allowed' | 'Not your role' | 'No token';
  allowed: boolean;
}

export function evaluateLexEndpoint(
  endpoint: Pick<LexEndpoint, 'allowedRoles'>,
  role: LexRole
): LexEndpointResult {
  if (endpoint.allowedRoles.includes(role)) {
    return { status: 200, label: 'Allowed', allowed: true };
  }
  if (role === 'No token') {
    return { status: 401, label: 'No token', allowed: false };
  }
  return { status: 403, label: 'Not your role', allowed: false };
}

export interface ContactDraft {
  name: string;
  projectType: string;
  timeline: string;
  notes: string;
}

export interface ComposedContact {
  valid: boolean;
  error?: string;
  message: string;
  whatsappUrl: string;
  mailtoUrl: string;
}

export function composeContactMessage(
  draft: ContactDraft,
  recipient: { firstName: string; email: string; whatsappNumber: string }
): ComposedContact {
  const cleanName = draft.name.trim();
  const cleanNotes = draft.notes.trim();

  const baseSentence = `Hi ${recipient.firstName}, I'm ${cleanName || '[your name]'}. I need ${draft.projectType} ${draft.timeline}.`;
  const message = cleanNotes ? `${baseSentence}\n\n${cleanNotes}` : baseSentence;

  const whatsappUrl = `https://wa.me/${recipient.whatsappNumber}?text=${encodeURIComponent(message)}`;
  const subject = `Project inquiry from ${cleanName || 'a new client'} — ${draft.projectType}`;
  const mailtoUrl = `mailto:${recipient.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

  if (!cleanName) {
    return {
      valid: false,
      error: 'Please enter your name first so Mohamed knows who is reaching out.',
      message,
      whatsappUrl,
      mailtoUrl,
    };
  }

  return {
    valid: true,
    message,
    whatsappUrl,
    mailtoUrl,
  };
}

export function computeWordRevealOpacity(
  wordIndex: number,
  totalWords: number,
  scrollProgress: number
): number {
  if (totalWords <= 0) return 1;
  const clamped = Math.max(0, Math.min(1, scrollProgress));
  const wordStart = (wordIndex / totalWords) * 0.78;
  const wordSpan = 0.22;
  const local = (clamped - wordStart) / wordSpan;
  const t = Math.max(0, Math.min(1, local));
  return Number((0.2 + t * 0.8).toFixed(3));
}

export function getActiveSectionFromOffsets(
  scrollY: number,
  sections: { id: SectionId; top: number }[],
  triggerOffset = 220
): SectionId {
  if (sections.length === 0) return 'hero';
  const cursor = scrollY + triggerOffset;
  let active: SectionId = sections[0].id;
  for (const section of sections) {
    if (cursor >= section.top) {
      active = section.id;
    }
  }
  return active;
}

/**
 * Computes soft alpha value (0..255) for a border-connected background pixel
 * during studio white-backdrop cutout extraction.
 */
export function computeBackgroundKeyAlpha(
  r: number,
  g: number,
  b: number,
  thresholdLow = 218,
  thresholdHigh = 246
): number {
  const minChannel = Math.min(r, g, b);
  const maxChannel = Math.max(r, g, b);
  const chroma = maxChannel - minChannel;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;

  // Strongly colorful pixels are foreground even if bright
  if (chroma > 28) return 255;

  if (lum >= thresholdHigh) return 0;
  if (lum <= thresholdLow) return 255;

  const ratio = (thresholdHigh - lum) / (thresholdHigh - thresholdLow);
  return Math.round(Math.max(0, Math.min(1, ratio)) * 255);
}

/**
 * Computes transparent matte alpha and despilled RGB channels for a chroma-key
 * green (#00FF00) background removal pass, preserving white clothing, skin,
 * dark curly hair, and blue accents without green fringe halos.
 */
export function computeChromaGreenKeyPixel(
  r: number,
  g: number,
  b: number
): { r: number; g: number; b: number; alpha: number } {
  const maxRB = Math.max(r, b);
  const greenExcess = g - maxRB;

  let alpha = 255;
  if (greenExcess >= 56 && g > 85) {
    alpha = 0;
  } else if (greenExcess > 16 && g > 55) {
    const t = (greenExcess - 16) / 40;
    alpha = Math.round(Math.max(0, Math.min(1, 1 - t)) * 255);
  }

  // Green spill suppression on semi-transparent hair and white shirt edges
  let outG = g;
  if (greenExcess > 6) {
    outG = Math.min(g, Math.round(maxRB * 0.96 + 3));
  }

  return { r, g: outG, b, alpha };
}

export interface WorkPortalState {
  phase: 'steady' | 'animating';
  scale: number;
  textOpacity: number;
  overlayOpacity: number;
}

/**
 * Keeps the "WORK" display word stationary (scale=1, opacity=1) throughout the
 * initial arrival hold zone (0..0.34), then smoothly triggers the zoom-portal
 * animation and background crossfade as the user scrolls deeper (0.34..1.0).
 */
export function computeWorkPortalState(progress: number): WorkPortalState {
  const p = Math.max(0, Math.min(1, progress));
  const holdEnd = 0.34;

  if (p <= holdEnd) {
    return {
      phase: 'steady',
      scale: 1,
      textOpacity: 1,
      overlayOpacity: 0,
    };
  }

  const animT = (p - holdEnd) / (1 - holdEnd); // 0..1
  const scale = Number((1 + Math.pow(animT, 1.85) * 9.5).toFixed(3));
  const textOpacity =
    animT > 0.68 ? Number(Math.max(0, 1 - (animT - 0.68) / 0.32).toFixed(3)) : 1;
  const overlayOpacity = Number(
    Math.max(0, Math.min(1, (animT - 0.35) / 0.5)).toFixed(3)
  );

  return {
    phase: 'animating',
    scale,
    textOpacity,
    overlayOpacity,
  };
}

export type RobotAssemblyPhase = 'human-hold' | 'assembling' | 'assembled';

export interface RobotAssemblyTiming {
  phase: RobotAssemblyPhase;
  progress: number;
}

/**
 * Computes the current stage of the hero portrait transformation:
 * 1) `human-hold`: shows Mohamed's real photo cleanly on first paint.
 * 2) `assembling`: small cybernetic armor pieces fly in and snap together.
 * 3) `assembled`: full 8K robot settled cleanly with interactive liquid lens.
 */
export function computeRobotAssemblyPhase(
  elapsedMs: number,
  holdMs = 680,
  durationMs = 1850
): RobotAssemblyTiming {
  if (elapsedMs <= holdMs) {
    return { phase: 'human-hold', progress: 0 };
  }
  const activeMs = elapsedMs - holdMs;
  if (activeMs >= durationMs) {
    return { phase: 'assembled', progress: 1 };
  }
  return {
    phase: 'assembling',
    progress: Number(Math.max(0, Math.min(1, activeMs / durationMs)).toFixed(4)),
  };
}

export interface AssemblyPieceState {
  visible: boolean;
  locked: boolean;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  opacity: number;
  flashAlpha: number;
}

/**
 * Pure interpolation for a single flying robot micro-shard during assembly.
 * Uses crisp cubic ease-out motion with subtle magnetic snap-in flash on lock.
 */
export function computeAssemblyPieceState(
  activeMs: number,
  delayMs: number,
  pieceDurationMs: number,
  startX: number,
  startY: number,
  targetX: number,
  targetY: number,
  startRotation: number
): AssemblyPieceState {
  if (activeMs <= delayMs) {
    return {
      visible: false,
      locked: false,
      x: startX,
      y: startY,
      scale: 0.32,
      rotation: startRotation,
      opacity: 0,
      flashAlpha: 0,
    };
  }

  const localMs = activeMs - delayMs;
  if (localMs >= pieceDurationMs) {
    const postFlash = Math.max(0, 1 - (localMs - pieceDurationMs) / 220);
    return {
      visible: true,
      locked: true,
      x: targetX,
      y: targetY,
      scale: 1,
      rotation: 0,
      opacity: 1,
      flashAlpha: Number((postFlash * 0.55).toFixed(3)),
    };
  }

  const rawT = Math.max(0, Math.min(1, localMs / pieceDurationMs));
  // Smooth ease-out quintic for magnetic high-tech snap
  const ease = 1 - Math.pow(1 - rawT, 3.4);
  const x = startX + (targetX - startX) * ease;
  const y = startY + (targetY - startY) * ease;
  const scale = 0.32 + 0.68 * ease;
  const rotation = startRotation * (1 - ease);
  const opacity = Math.min(1, rawT * 2.4);
  const flashAlpha = rawT > 0.78 ? ((rawT - 0.78) / 0.22) * 0.65 : 0.25 * (1 - rawT);

  return {
    visible: true,
    locked: false,
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
    scale: Number(scale.toFixed(3)),
    rotation: Number(rotation.toFixed(4)),
    opacity: Number(opacity.toFixed(3)),
    flashAlpha: Number(flashAlpha.toFixed(3)),
  };
}

