import React, { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolioData';
import {
  computeAssemblyPieceState,
  computeChromaGreenKeyPixel,
  computeRobotAssemblyPhase,
  type RobotAssemblyPhase,
} from '../utils/portfolioLogic';

interface HeroPortraitXRayProps {
  isDark: boolean;
}

// High-DPI 675x900 backing resolution for crisp 8K retina sharpness with fast initialization
const CANVAS_W = 675;
const CANVAS_H = 900;

// Timing constants for initial real-photo hold + cybernetic piece-by-piece assembly
const ASSEMBLY_HOLD_MS = 1150;
const ASSEMBLY_DURATION_MS = 2100;
const COMPLETION_SWEEP_MS = 380;
const SHARD_TILE_SIZE = 24;

interface RobotShard {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  startX: number;
  startY: number;
  startRotation: number;
  delayMs: number;
  durationMs: number;
  blitted: boolean;
}

/**
 * Deterministic hash in [0, 1) so shard scatter trajectories are repeatable and jitter-free.
 */
function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Slices the active silhouette of Mohamed's cutout into ~280 small cybernetic armor shards
 * with bottom-to-top + radial convergence trajectories.
 */
function buildRobotShards(humanCutout: HTMLCanvasElement): RobotShard[] {
  const ctx = humanCutout.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  const imgData = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
  const shards: RobotShard[] = [];
  const centerX = CANVAS_W * 0.5;
  const centerY = CANVAS_H * 0.48;

  const cols = Math.ceil(CANVAS_W / SHARD_TILE_SIZE);
  const rows = Math.ceil(CANVAS_H / SHARD_TILE_SIZE);

  for (let row = 0; row < rows; row++) {
    const sy = row * SHARD_TILE_SIZE;
    const sh = Math.min(SHARD_TILE_SIZE, CANVAS_H - sy);
    for (let col = 0; col < cols; col++) {
      const sx = col * SHARD_TILE_SIZE;
      const sw = Math.min(SHARD_TILE_SIZE, CANVAS_W - sx);

      // Sample 5 points inside the tile to check if this cell belongs to the portrait silhouette
      const samplePts = [
        [sx + (sw >> 1), sy + (sh >> 1)],
        [sx + 4, sy + 4],
        [sx + sw - 4, sy + 4],
        [sx + 4, sy + sh - 4],
        [sx + sw - 4, sy + sh - 4],
      ];

      let hasSolidPixel = false;
      for (let i = 0; i < samplePts.length; i++) {
        const px = Math.max(0, Math.min(CANVAS_W - 1, samplePts[i][0]));
        const py = Math.max(0, Math.min(CANVAS_H - 1, samplePts[i][1]));
        if (imgData[(py * CANVAS_W + px) * 4 + 3] > 28) {
          hasSolidPixel = true;
          break;
        }
      }
      if (!hasSolidPixel) continue;

      const seed = row * 131 + col * 37 + 17;
      const r1 = seededUnit(seed);
      const r2 = seededUnit(seed + 19);
      const r3 = seededUnit(seed + 43);

      const tileCx = sx + sw * 0.5;
      const tileCy = sy + sh * 0.5;
      const baseAngle = Math.atan2(tileCy - centerY, tileCx - centerX);
      const scatterAngle = baseAngle + (r1 - 0.5) * 1.15;
      const scatterDist = 115 + r2 * 195;

      const startX = sx + Math.cos(scatterAngle) * scatterDist;
      const startY = sy + Math.sin(scatterAngle) * scatterDist - 24 + (r3 - 0.5) * 70;
      const startRotation = (r1 - 0.5) * 1.65;

      // Cascade smoothly from lower torso/shoulders up through face & curly hair
      const verticalNorm = 1 - Math.max(0, Math.min(1, tileCy / CANVAS_H)); // 0 at bottom, 1 at top
      const radialNorm = Math.min(1, Math.hypot(tileCx - centerX, tileCy - centerY) / 420);
      const durationMs = Math.round(500 + r2 * 200);
      const maxDelay = Math.max(0, ASSEMBLY_DURATION_MS - durationMs);
      const rawDelay = (verticalNorm * 0.72 + radialNorm * 0.16 + r3 * 0.12) * maxDelay;
      const delayMs = Math.max(0, Math.min(maxDelay, Math.round(rawDelay)));

      shards.push({
        sx,
        sy,
        sw,
        sh,
        startX,
        startY,
        startRotation,
        delayMs,
        durationMs,
        blitted: false,
      });
    }
  }

  return shards;
}

/**
 * Tighter waist-up 3:4 crop on Mohamed's 8K enhanced real photo:
 * removes empty headroom above hair AND trims the lower trouser/hem area
 * so Mohamed fills the hero larger and closer on every mobile & desktop screen.
 */
function getHumanCrop(img: HTMLImageElement) {
  const w = img.naturalWidth || CANVAS_W;
  const h = img.naturalHeight || CANVAS_H;
  const scale = 0.715;
  return {
    sx: w * 0.095,
    sy: h * 0.165,
    sw: w * scale,
    sh: h * scale,
  };
}

/**
 * Extracts a crisp transparent cutout from Mohamed's 8K chroma-keyed photo
 * while preserving 100% of his real face, curly hair, white graphic t-shirt,
 * watch, hand, and iPhone with green-spill suppression on fine hair edges.
 */
function buildCutoutCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = CANVAS_W;
  off.height = CANVAS_H;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return off;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const crop = getHumanCrop(img);
  ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, CANVAS_W, CANVAS_H);

  const imageData = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
  const data = imageData.data;
  const total = CANVAS_W * CANVAS_H;
  const alphaCopy = new Uint8Array(total);

  for (let i = 0; i < total; i++) {
    const p = i * 4;
    const keyed = computeChromaGreenKeyPixel(data[p], data[p + 1], data[p + 2]);
    data[p] = keyed.r;
    data[p + 1] = keyed.g;
    data[p + 2] = keyed.b;
    data[p + 3] = keyed.alpha;
    alphaCopy[i] = keyed.alpha;
  }

  // Smooth 1px boundary despill & feather on foreground pixels touching transparent backdrop
  for (let y = 1; y < CANVAS_H - 1; y++) {
    const row = y * CANVAS_W;
    for (let x = 1; x < CANVAS_W - 1; x++) {
      const idx = row + x;
      const a = alphaCopy[idx];
      if (a === 0) continue;
      if (
        alphaCopy[idx - 1] < 40 ||
        alphaCopy[idx + 1] < 40 ||
        alphaCopy[idx - CANVAS_W] < 40 ||
        alphaCopy[idx + CANVAS_W] < 40
      ) {
        const p = idx * 4;
        const maxRB = Math.max(data[p], data[p + 2]);
        if (data[p + 1] > maxRB) {
          data[p + 1] = Math.round(maxRB * 0.94);
        }
        data[p + 3] = Math.min(a, 220);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return off;
}

/**
 * Builds the 8K obsidian-titanium & carbon-weave android canvas using the EXACT
 * SAME crop and chroma-key matte as Mohamed's real photo, then locks pixels
 * strictly inside his exact silhouette for 1:1 pixel-for-pixel X-Ray registration.
 */
function buildAndroidCompositeCanvas(
  humanCutout: HTMLCanvasElement,
  androidImg: HTMLImageElement | null
): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = CANVAS_W;
  out.height = CANVAS_H;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  if (!ctx) return out;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (androidImg && androidImg.naturalWidth > 0) {
    const androidCutout = buildCutoutCanvas(androidImg);
    ctx.drawImage(androidCutout, 0, 0);
  } else {
    ctx.drawImage(humanCutout, 0, 0);
  }

  // Lock android pixels strictly inside Mohamed's exact real silhouette
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(humanCutout, 0, 0);
  ctx.globalCompositeOperation = 'source-over';

  return out;
}

export const HeroPortraitXRay: React.FC<HeroPortraitXRayProps> = ({ isDark }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const humanRef = useRef<HTMLCanvasElement | null>(null);
  const androidRef = useRef<HTMLCanvasElement | null>(null);
  const lockedLayerRef = useRef<HTMLCanvasElement | null>(null);
  const shardsRef = useRef<RobotShard[]>([]);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [lensActive, setLensActive] = useState(false);
  const [assemblyPhase, setAssemblyPhase] = useState<RobotAssemblyPhase>('human-hold');
  const assemblyPhaseRef = useRef<RobotAssemblyPhase>('human-hold');

  const stateRef = useRef({
    targetX: CANVAS_W / 2,
    targetY: CANVAS_H * 0.34,
    currX: CANVAS_W / 2,
    currY: CANVAS_H * 0.34,
    trailX: CANVAS_W / 2,
    trailY: CANVAS_H * 0.34,
    radius: 0,
    targetRadius: 0,
    lastMoveAt: 0,
    pointerInside: false,
    rafId: 0,
    running: false,
    time: 0,
    lastFrameMs: 0,
    assemblyElapsedMs: 0,
    assemblyFinished: false,
  });

  const drawFrameRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.decoding = 'async';
        img.fetchPriority = 'high';
        img.referrerPolicy = 'no-referrer';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    Promise.allSettled([loadImg(PROFILE.portraitSrc), loadImg(PROFILE.androidSrc)]).then(
      ([portraitRes, androidRes]) => {
        if (cancelled) return;
        if (portraitRes.status !== 'fulfilled') {
          setFailed(true);
          return;
        }
        const humanCutout = buildCutoutCanvas(portraitRes.value);
        const androidImg = androidRes.status === 'fulfilled' ? androidRes.value : null;
        const androidComposite = buildAndroidCompositeCanvas(humanCutout, androidImg);

        humanRef.current = humanCutout;
        androidRef.current = androidComposite;
        const lockedCanvas = document.createElement('canvas');
        lockedCanvas.width = CANVAS_W;
        lockedCanvas.height = CANVAS_H;
        lockedLayerRef.current = lockedCanvas;
        shardsRef.current = buildRobotShards(humanCutout);
        stateRef.current.lastFrameMs = 0;
        stateRef.current.assemblyElapsedMs = 0;
        setReady(true);
        drawFrameRef.current?.();
      }
    );

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const skipIntro =
      reducedMotion || new URLSearchParams(window.location.search).get('autostart') === '1';

    if (skipIntro) {
      stateRef.current.assemblyFinished = true;
      assemblyPhaseRef.current = 'assembled';
      setAssemblyPhase('assembled');
    }

    const traceLiquidBlob = (
      ctx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      r: number,
      t: number,
      vx: number,
      vy: number
    ) => {
      const steps = 44;
      const speed = Math.min(38, Math.hypot(vx, vy));
      const angleVel = Math.atan2(vy, vx);
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const wobble =
          Math.sin(a * 3 + t * 2.6) * 0.08 +
          Math.cos(a * 5 - t * 3.4) * 0.055 +
          Math.sin(a * 2 + t * 1.7) * 0.04;
        const align = Math.cos(a - angleVel);
        const trailStretch = align < 0 ? -align * speed * 0.72 : align * speed * 0.18;
        const rad = Math.max(6, r * (1 + wobble) + trailStretch);
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const render = () => {
      const canvas = canvasRef.current;
      const human = humanRef.current;
      const android = androidRef.current;
      if (!canvas || !human) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const s = stateRef.current;
      const now = performance.now();

      if (!s.pointerInside || now - s.lastMoveAt > 2800) {
        s.targetRadius = 0;
      }

      const lerpPos = reducedMotion ? 0.5 : 0.24;
      const lerpTrail = 0.12;
      const lerpRad = s.targetRadius > s.radius ? 0.28 : 0.14;

      s.currX += (s.targetX - s.currX) * lerpPos;
      s.currY += (s.targetY - s.currY) * lerpPos;
      s.trailX += (s.currX - s.trailX) * lerpTrail;
      s.trailY += (s.currY - s.trailY) * lerpTrail;
      s.radius += (s.targetRadius - s.radius) * lerpRad;
      s.time += 0.032;

      const vx = s.currX - s.trailX;
      const vy = s.currY - s.trailY;

      if (!s.assemblyFinished) {
        if (s.lastFrameMs === 0) {
          s.lastFrameMs = now;
        } else {
          // Clamp frame delta to 48ms so startup font/image stalls never skip the real photo or shard assembly
          const dt = Math.min(48, Math.max(0, now - s.lastFrameMs));
          s.assemblyElapsedMs += dt;
          s.lastFrameMs = now;
        }
      }

      const elapsedMs = s.assemblyFinished
        ? ASSEMBLY_HOLD_MS + ASSEMBLY_DURATION_MS + COMPLETION_SWEEP_MS + 10
        : s.assemblyElapsedMs;

      const timing = computeRobotAssemblyPhase(elapsedMs, ASSEMBLY_HOLD_MS, ASSEMBLY_DURATION_MS);
      if (timing.phase !== assemblyPhaseRef.current) {
        assemblyPhaseRef.current = timing.phase;
        setAssemblyPhase(timing.phase);
      }

      const totalIntroMs = ASSEMBLY_HOLD_MS + ASSEMBLY_DURATION_MS + COMPLETION_SWEEP_MS;
      const introActive = !s.assemblyFinished && elapsedMs < totalIntroMs;
      if (!introActive && !s.assemblyFinished) {
        s.assemblyFinished = true;
      }

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      if (timing.phase === 'human-hold' || !android) {
        // Phase 1: Mohamed's real 8K photo displayed clearly on arrival
        ctx.drawImage(human, 0, 0);

        // Subtle anticipatory energy pulse sweeping upward just before robot shards engage
        if (elapsedMs > ASSEMBLY_HOLD_MS * 0.45 && android) {
          const scanT = (elapsedMs - ASSEMBLY_HOLD_MS * 0.45) / (ASSEMBLY_HOLD_MS * 0.55);
          const scanY = CANVAS_H * (1 - scanT * 0.85);
          const grad = ctx.createLinearGradient(0, scanY - 46, 0, scanY + 46);
          grad.addColorStop(0, 'rgba(169, 146, 245, 0)');
          grad.addColorStop(0.5, 'rgba(196, 181, 253, 0.34)');
          grad.addColorStop(1, 'rgba(169, 146, 245, 0)');
          ctx.save();
          ctx.globalCompositeOperation = 'source-atop';
          ctx.fillStyle = grad;
          ctx.fillRect(0, scanY - 46, CANVAS_W, 92);
          ctx.restore();
        }
      } else if (timing.phase === 'assembling') {
        // Phase 2: Real 8K photo stays underneath while small cybernetic pieces fly in & assemble
        ctx.drawImage(human, 0, 0);

        const activeMs = elapsedMs - ASSEMBLY_HOLD_MS;
        const shards = shardsRef.current;
        const lockedCanvas = lockedLayerRef.current;
        const lockedCtx = lockedCanvas ? lockedCanvas.getContext('2d') : null;

        // Blit newly locked shards ONCE to persistent offscreen layer (eliminates O(N) redraws)
        if (lockedCanvas && lockedCtx) {
          for (let i = 0; i < shards.length; i++) {
            const sh = shards[i];
            if (sh.blitted) continue;
            if (activeMs >= sh.delayMs + sh.durationMs) {
              const bleedW = Math.min(CANVAS_W - sh.sx, sh.sw + 1);
              const bleedH = Math.min(CANVAS_H - sh.sy, sh.sh + 1);
              lockedCtx.drawImage(
                android,
                sh.sx,
                sh.sy,
                bleedW,
                bleedH,
                sh.sx,
                sh.sy,
                bleedW,
                bleedH
              );
              sh.blitted = true;
            }
          }
          ctx.drawImage(lockedCanvas, 0, 0);
        }

        // Draw ONLY currently active in-flight micro-shards + recent lock-in flash
        for (let i = 0; i < shards.length; i++) {
          const sh = shards[i];
          if (activeMs <= sh.delayMs) continue;

          if (sh.blitted) {
            const sinceLock = activeMs - (sh.delayMs + sh.durationMs);
            if (sinceLock < 180) {
              const flash = (1 - sinceLock / 180) * 0.28;
              ctx.fillStyle = `rgba(196, 181, 253, ${flash.toFixed(3)})`;
              ctx.fillRect(sh.sx, sh.sy, sh.sw, sh.sh);
            }
            continue;
          }

          const st = computeAssemblyPieceState(
            activeMs,
            sh.delayMs,
            sh.durationMs,
            sh.startX,
            sh.startY,
            sh.sx,
            sh.sy,
            sh.startRotation
          );
          if (!st.visible) continue;

          ctx.save();
          ctx.globalAlpha = st.opacity;
          ctx.translate(st.x + sh.sw * 0.5, st.y + sh.sh * 0.5);
          ctx.rotate(st.rotation);
          ctx.scale(st.scale, st.scale);

          ctx.drawImage(
            android,
            sh.sx,
            sh.sy,
            sh.sw,
            sh.sh,
            -sh.sw * 0.5,
            -sh.sh * 0.5,
            sh.sw,
            sh.sh
          );

          // Crisp luminous violet-white micro-fragment border while assembling
          ctx.strokeStyle = `rgba(224, 212, 255, ${(0.5 + st.flashAlpha * 0.5).toFixed(3)})`;
          ctx.lineWidth = 1.85;
          ctx.strokeRect(-sh.sw * 0.5, -sh.sh * 0.5, sh.sw, sh.sh);
          ctx.restore();
        }
      } else {
        // Phase 3: Seamless full 8K cybernetic robot settled cleanly
        ctx.drawImage(android, 0, 0);

        // Brief high-craft completion energy sheen right after final shard locks
        const sweepMs = elapsedMs - (ASSEMBLY_HOLD_MS + ASSEMBLY_DURATION_MS);
        if (sweepMs >= 0 && sweepMs < COMPLETION_SWEEP_MS) {
          const t = sweepMs / COMPLETION_SWEEP_MS;
          const sheenY = CANVAS_H * (1 - t);
          const grad = ctx.createLinearGradient(0, sheenY - 70, 0, sheenY + 70);
          grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          grad.addColorStop(0.5, `rgba(216, 204, 255, ${((1 - t) * 0.36).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.save();
          ctx.globalCompositeOperation = 'source-atop';
          ctx.fillStyle = grad;
          ctx.fillRect(0, sheenY - 70, CANVAS_W, 140);
          ctx.restore();
        }
      }

      // Interactive glowing violet liquid lens reveals Mohamed's real 8K photo on touch/hover
      if (s.radius > 1.8 && android) {
        ctx.save();
        traceLiquidBlob(ctx, s.currX, s.currY, s.radius, s.time, vx, vy);
        ctx.clip();

        ctx.drawImage(human, 0, 0);

        ctx.fillStyle = 'rgba(169, 146, 245, 0.05)';
        ctx.fillRect(
          s.currX - s.radius * 1.4,
          s.currY - s.radius * 1.4,
          s.radius * 2.8,
          s.radius * 2.8
        );
        ctx.restore();

        // Crisp electric violet multi-pass rim glow (zero expensive shadowBlur)
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        traceLiquidBlob(ctx, s.currX, s.currY, s.radius, s.time, vx, vy);
        ctx.strokeStyle = 'rgba(124, 58, 237, 0.2)';
        ctx.lineWidth = 24;
        ctx.stroke();

        ctx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
        ctx.lineWidth = 12;
        ctx.stroke();

        ctx.strokeStyle = 'rgba(169, 146, 245, 0.85)';
        ctx.lineWidth = 5;
        ctx.stroke();

        ctx.strokeStyle = 'rgba(245, 240, 255, 0.98)';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
      }

      const lensAnimating =
        s.pointerInside || s.radius > 1.0 || Math.abs(s.targetRadius - s.radius) > 0.8;

      if (introActive || lensAnimating) {
        const frameDelay = introActive ? 16 : 22;
        s.rafId = window.setTimeout(() => {
          if (stateRef.current.running) {
            window.requestAnimationFrame(render);
          }
        }, frameDelay);
      } else {
        s.running = false;
        setLensActive(false);
      }
    };

    drawFrameRef.current = () => {
      const s = stateRef.current;
      if (!s.running) {
        s.running = true;
        window.requestAnimationFrame(render);
      }
    };

    if (ready) {
      drawFrameRef.current();
    }

    return () => {
      window.clearTimeout(stateRef.current.rafId);
      stateRef.current.running = false;
    };
  }, [ready]);

  const updatePointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const nx = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const ny = ((clientY - rect.top) / rect.height) * CANVAS_H;

    const s = stateRef.current;
    if (!s.pointerInside) {
      s.currX = nx;
      s.currY = ny;
      s.trailX = nx;
      s.trailY = ny;
    }
    s.targetX = nx;
    s.targetY = ny;
    s.pointerInside = true;
    s.targetRadius = 138;
    s.lastMoveAt = performance.now();
    setLensActive(true);
    drawFrameRef.current?.();
  };

  const handlePointerLeave = () => {
    const s = stateRef.current;
    s.pointerInside = false;
    s.targetRadius = 0;
    drawFrameRef.current?.();
  };

  if (failed) {
    return (
      <div className="flex h-[460px] w-[345px] items-center justify-center rounded-3xl border border-[#4B22D6]/20 bg-[#4B22D6]/10 text-center">
        <div>
          <p className="font-hero text-5xl font-extrabold text-[#4B22D6]">
            {PROFILE.initials}
          </p>
          <p className="mt-2 text-sm opacity-75">{PROFILE.fullName}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full w-full items-end justify-center select-none"
      data-lens-active={lensActive ? 'true' : 'false'}
      data-assembly-phase={assemblyPhase}
    >
      {/* Zero-blur radial glow for fast GPU compositing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 bottom-0 top-6"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 65% 60% at 50% 45%, rgba(139, 92, 246, 0.28) 0%, rgba(139, 92, 246, 0) 72%)'
            : 'radial-gradient(ellipse 65% 60% at 50% 45%, rgba(124, 58, 237, 0.12) 0%, rgba(124, 58, 237, 0) 72%)',
        }}
      />
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        data-testid="hero-portrait-canvas"
        aria-label="Interactive 8K portrait of Mohamed ELNENY — opens with real photo then assembles into cybernetic robot; touch or move cursor to reveal real photo inside the liquid lens"
        onPointerEnter={(e) => updatePointer(e.clientX, e.clientY)}
        onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
        onPointerDown={(e) => updatePointer(e.clientX, e.clientY)}
        onPointerLeave={handlePointerLeave}
        className={`relative z-10 h-[69dvh] min-h-[400px] max-h-[625px] w-auto max-w-none cursor-crosshair object-contain object-bottom transition-opacity duration-300 sm:h-[625px] sm:max-h-none md:h-[630px] md:max-w-full lg:h-[82vh] lg:max-h-[760px] ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ touchAction: 'pan-y' }}
      />
    </div>
  );
};

