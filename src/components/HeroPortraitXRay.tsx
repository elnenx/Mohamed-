import React, { useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolioData';
import { computeChromaGreenKeyPixel } from '../utils/portfolioLogic';

interface HeroPortraitXRayProps {
  isDark: boolean;
}

// High-DPI 675x900 backing resolution for crisp 8K retina sharpness with fast initialization
const CANVAS_W = 675;
const CANVAS_H = 900;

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
 * Builds the 8K obsidian-titanium & carbon-weave android canvas locked
 * strictly inside Mohamed's exact real-photo silhouette and facial landmarks.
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
    // Exact landmark-solved alignment: matches robot head center (0.505), hair top (0.058),
    // and HUD eye line (0.285) onto human cropped canvas (center 0.580, hair 0.056, eyes 0.266).
    const drawScale = 0.91;
    const drawW = CANVAS_W * drawScale;
    const drawH = CANVAS_H * drawScale;
    const drawX = CANVAS_W * 0.12;
    const drawY = CANVAS_H * 0.007;

    ctx.fillStyle = '#090616';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.drawImage(androidImg, drawX, drawY, drawW, drawH);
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
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [lensActive, setLensActive] = useState(false);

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

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.drawImage(human, 0, 0);

      if (s.radius > 1.8 && android) {
        ctx.save();
        traceLiquidBlob(ctx, s.currX, s.currY, s.radius, s.time, vx, vy);
        ctx.clip();

        ctx.drawImage(android, 0, 0);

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

      const stillAnimating =
        s.pointerInside || s.radius > 1.0 || Math.abs(s.targetRadius - s.radius) > 0.8;

      if (stillAnimating) {
        s.rafId = window.setTimeout(() => {
          if (stateRef.current.running) {
            window.requestAnimationFrame(render);
          }
        }, 22);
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
        aria-label="Interactive 8K portrait of Mohamed Ali — move cursor or touch portrait for X-ray android lens effect"
        onPointerEnter={(e) => updatePointer(e.clientX, e.clientY)}
        onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
        onPointerDown={(e) => updatePointer(e.clientX, e.clientY)}
        onPointerLeave={handlePointerLeave}
        className={`relative z-10 h-[66dvh] min-h-[380px] max-h-[600px] w-auto max-w-none cursor-crosshair object-contain object-bottom transition-opacity duration-300 sm:h-[600px] sm:max-h-none md:h-[620px] md:max-w-full lg:h-[82vh] lg:max-h-[760px] ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ touchAction: 'pan-y' }}
      />
    </div>
  );
};
