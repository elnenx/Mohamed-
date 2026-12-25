import React, { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolioData';
import { computeChromaGreenKeyPixel } from '../utils/portfolioLogic';

interface HeroPortraitXRayProps {
  isDark: boolean;
}

const CANVAS_W = 450;
const CANVAS_H = 600;

/**
 * Shared 3:4 source crop rectangle applied identically to both Mohamed's real
 * photo and his pose-locked chrome android counterpart so both align 1-to-1
 * pixel-for-pixel while removing empty headroom above his curly hair.
 */
function getAlignedSourceCrop(img: HTMLImageElement) {
  const w = img.naturalWidth || CANVAS_W;
  const h = img.naturalHeight || CANVAS_H;
  const scale = 0.835;
  return {
    sx: w * 0.068,
    sy: h * 0.165,
    sw: w * scale,
    sh: h * scale,
  };
}

/**
 * Extracts a crisp transparent cutout from Mohamed's exact chroma-keyed photo
 * while preserving 100% of his real face, curly hair, white graphic t-shirt,
 * watch, hand, and phone with green-spill suppression on fine hair edges.
 */
function buildCutoutCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = CANVAS_W;
  off.height = CANVAS_H;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return off;

  const crop = getAlignedSourceCrop(img);
  ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, CANVAS_W, CANVAS_H);

  const imageData = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
  const data = imageData.data;
  const total = CANVAS_W * CANVAS_H;

  for (let i = 0; i < total; i++) {
    const p = i * 4;
    const keyed = computeChromaGreenKeyPixel(data[p], data[p + 1], data[p + 2]);
    data[p] = keyed.r;
    data[p + 1] = keyed.g;
    data[p + 2] = keyed.b;
    data[p + 3] = keyed.alpha;
  }

  // Smooth 1px boundary feather on pixels touching transparent background to eliminate any micro-fringe
  const alphaCopy = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    alphaCopy[i] = data[i * 4 + 3];
  }

  for (let y = 1; y < CANVAS_H - 1; y++) {
    for (let x = 1; x < CANVAS_W - 1; x++) {
      const idx = y * CANVAS_W + x;
      const a = alphaCopy[idx];
      if (a === 0) continue;
      const hasTransparentNeighbor =
        alphaCopy[idx - 1] < 40 ||
        alphaCopy[idx + 1] < 40 ||
        alphaCopy[idx - CANVAS_W] < 40 ||
        alphaCopy[idx + CANVAS_W] < 40;
      if (hasTransparentNeighbor) {
        const p = idx * 4;
        const maxRB = Math.max(data[p], data[p + 2]);
        if (data[p + 1] > maxRB) {
          data[p + 1] = Math.round(maxRB * 0.94);
        }
        data[p + 3] = Math.min(a, 215);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return off;
}

/**
 * Builds the pixel-aligned obsidian-chrome android canvas locked strictly
 * 1-to-1 to Mohamed's exact photo silhouette and pose.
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

  if (androidImg && androidImg.naturalWidth > 0) {
    // Draw exact 1-to-1 pose-locked android using the identical crop rectangle
    const crop = getAlignedSourceCrop(androidImg);
    ctx.drawImage(androidImg, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, CANVAS_W, CANVAS_H);
  } else {
    // Fallback procedural metallic chrome pass derived directly from human cutout
    const hCtx = humanCutout.getContext('2d', { willReadFrequently: true });
    if (hCtx) {
      const src = hCtx.getImageData(0, 0, CANVAS_W, CANVAS_H);
      const dst = ctx.createImageData(CANVAS_W, CANVAS_H);
      const s = src.data;
      const d = dst.data;

      for (let i = 0; i < CANVAS_W * CANVAS_H; i++) {
        const p = i * 4;
        const a = s[p + 3];
        if (a < 8) continue;
        const lum = (0.299 * s[p] + 0.587 * s[p + 1] + 0.114 * s[p + 2]) / 255;
        const chrome = 18 + Math.pow(Math.sin(lum * Math.PI * 1.4), 2) * 120;
        d[p] = Math.min(255, Math.round(chrome * 0.88));
        d[p + 1] = Math.min(255, Math.round(chrome * 0.8));
        d[p + 2] = Math.min(255, Math.round(chrome * 1.15));
        d[p + 3] = a;
      }
      ctx.putImageData(dst, 0, 0);
    }
  }

  // Lock android pixels strictly inside the exact human cutout silhouette (zero background bleed)
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(humanCutout, 0, 0);
  ctx.globalCompositeOperation = 'source-over';

  return out;
}

export const HeroPortraitXRay: React.FC<HeroPortraitXRayProps> = ({ isDark }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const humanRef = useRef<HTMLCanvasElement | null>(null);
  const androidRef = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [lensActive, setLensActive] = useState(false);

  const stateRef = useRef({
    targetX: CANVAS_W / 2,
    targetY: CANVAS_H * 0.35,
    currX: CANVAS_W / 2,
    currY: CANVAS_H * 0.35,
    trailX: CANVAS_W / 2,
    trailY: CANVAS_H * 0.35,
    radius: 0,
    targetRadius: 0,
    lastMoveAt: 0,
    pointerInside: false,
    rafId: 0,
    running: false,
    time: 0,
  });

  const drawFrameRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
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

    const traceLiquidBlob = (
      ctx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      r: number,
      t: number,
      vx: number,
      vy: number
    ) => {
      const steps = 48;
      const speed = Math.min(28, Math.hypot(vx, vy));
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
        const rad = Math.max(4, r * (1 + wobble) + trailStretch);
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

      const lerpPos = reducedMotion ? 0.48 : 0.22;
      const lerpTrail = 0.11;
      const lerpRad = s.targetRadius > s.radius ? 0.28 : 0.14;

      s.currX += (s.targetX - s.currX) * lerpPos;
      s.currY += (s.targetY - s.currY) * lerpPos;
      s.trailX += (s.currX - s.trailX) * lerpTrail;
      s.trailY += (s.currY - s.trailY) * lerpTrail;
      s.radius += (s.targetRadius - s.radius) * lerpRad;
      s.time += 0.032;

      const vx = s.currX - s.trailX;
      const vy = s.currY - s.trailY;

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // 1. Draw crisp transparent cutout of Mohamed's real photo
      ctx.drawImage(human, 0, 0);

      // 2. If X-ray lens is open, reveal the 1-to-1 pose-locked chrome android inside the organic liquid blob
      if (s.radius > 1.2 && android) {
        ctx.save();
        traceLiquidBlob(ctx, s.currX, s.currY, s.radius, s.time, vx, vy);
        ctx.clip();

        ctx.drawImage(android, 0, 0);

        ctx.fillStyle = 'rgba(169, 146, 245, 0.06)';
        ctx.fillRect(
          s.currX - s.radius * 1.4,
          s.currY - s.radius * 1.4,
          s.radius * 2.8,
          s.radius * 2.8
        );
        ctx.restore();

        // 3. Electric glowing violet rim around the organic liquid lens (multi-pass strokes)
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        traceLiquidBlob(ctx, s.currX, s.currY, s.radius, s.time, vx, vy);
        ctx.strokeStyle = 'rgba(124, 58, 237, 0.18)';
        ctx.lineWidth = 18;
        ctx.stroke();

        ctx.strokeStyle = 'rgba(139, 92, 246, 0.36)';
        ctx.lineWidth = 9;
        ctx.stroke();

        ctx.strokeStyle = 'rgba(169, 146, 245, 0.8)';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.strokeStyle = 'rgba(243, 238, 255, 0.96)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }

      const stillAnimating =
        s.pointerInside || s.radius > 0.8 || Math.abs(s.targetRadius - s.radius) > 0.5;

      if (stillAnimating) {
        s.rafId = window.setTimeout(() => {
          if (stateRef.current.running) {
            window.requestAnimationFrame(render);
          }
        }, 24);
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
      render();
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
    s.targetRadius = 92;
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
          <p className="font-hero text-4xl font-extrabold text-[#4B22D6]">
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
    >
      {isDark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 bottom-8 top-10 rounded-full bg-[#7C52F2]/24 blur-3xl"
        />
      )}
      <canvas
        ref={canvasRef}
        width={CANVAS_W}
        height={CANVAS_H}
        data-testid="hero-portrait-canvas"
        aria-label="Interactive portrait of Mohamed Ali — move cursor or touch portrait for X-ray android lens effect"
        onPointerEnter={(e) => updatePointer(e.clientX, e.clientY)}
        onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
        onPointerDown={(e) => updatePointer(e.clientX, e.clientY)}
        onPointerLeave={handlePointerLeave}
        className={`relative z-10 h-[65dvh] min-h-[515px] w-auto max-w-none cursor-crosshair object-contain object-bottom transition-opacity duration-500 sm:h-[580px] md:h-[600px] md:max-w-full lg:h-[80vh] lg:max-h-[735px] ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ touchAction: 'pan-y' }}
      />
    </div>
  );
};
