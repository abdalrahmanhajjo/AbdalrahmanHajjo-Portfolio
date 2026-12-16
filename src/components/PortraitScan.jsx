import React, { useEffect, useRef } from 'react';
import { resolveImage } from '../utils/resolveImage';

/**
 * The hero portrait, printed in ink first.
 *
 * The same photo is redrawn as a halftone — a field of ink dots whose size
 * follows how dark each patch of the picture is — on a canvas laid exactly over
 * it. On load a scan line runs down the portrait and turns the ink into the
 * photograph, the same gesture the "From ink to data" chapter makes with words.
 *
 * Two more things read the same idea back:
 *
 * - Scrolling on. As the next sheet slides over the hero, the deck raises
 *   `--cover` on the hero's chapter. The reveal here is multiplied by
 *   `1 - --cover` in CSS, so the photo goes back to ink as it is covered, and
 *   the dark sheet arrives over a printed page. No JavaScript per frame for it.
 * - A lens. On a pointer device, the photo opens a small circle around the
 *   cursor that shows the ink underneath.
 *
 * The <img> is the real, accessible element (it keeps the alt text and
 * fetchPriority); the canvas is decoration and hidden from assistive tech. If
 * the halftone cannot be drawn — an image host without CORS taints the canvas —
 * the photo is simply shown as it always was.
 */

const CELL = 7; // CSS px between dot centres

function drawHalftone(canvas, source, width, height) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  const cell = CELL * dpr;
  const cols = Math.ceil(canvas.width / cell);
  const rows = Math.ceil(canvas.height / cell);

  // Average each cell by letting the browser downscale the photo to one pixel
  // per cell — far cheaper than averaging by hand.
  const sample = document.createElement('canvas');
  sample.width = cols;
  sample.height = rows;
  const sctx = sample.getContext('2d', { willReadFrequently: true });
  sctx.drawImage(source, 0, 0, cols, rows);
  const { data } = sctx.getImageData(0, 0, cols, rows); // throws if tainted

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#0b0b0b';
  const max = cell * 0.46;
  for (let y = 0; y < rows; y += 1) {
    // Offset every other row: a classic screen angle reads as print, a square
    // grid reads as a spreadsheet.
    const shift = y % 2 ? cell / 2 : 0;
    for (let x = 0; x < cols; x += 1) {
      const i = (y * cols + x) * 4;
      const alpha = data[i + 3] / 255;
      if (alpha < 0.08) continue;
      const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
      // Paper stays paper: near-white (the backdrop, the brightest folds of a
      // white shirt) gets no dot at all. The curve lifts the mid-tones a little,
      // which is where a face lives.
      const ink = (1 - lum - 0.06) / 0.94;
      if (ink <= 0.02) continue;
      const r = max * Math.pow(ink, 0.8) * alpha;
      ctx.beginPath();
      ctx.arc(x * cell + cell / 2 + shift, y * cell + cell / 2, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

const easeOut = (t) => 1 - Math.pow(1 - t, 3);

const PortraitScan = ({ src, alt }) => {
  const figRef = useRef(null);
  const imgRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const fig = figRef.current;
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!fig || !img || !canvas) return undefined;

    let cancelled = false;
    let frame = 0;
    let source = null;
    let started = false;

    const fail = () => {
      fig.classList.remove('is-inked');
      fig.style.setProperty('--load', '1');
    };

    const draw = () => {
      if (!source || !img.clientWidth) return false;
      try {
        drawHalftone(canvas, source, img.clientWidth, img.clientHeight);
        return true;
      } catch {
        fail();
        return false;
      }
    };

    const play = () => {
      if (started) return;
      started = true;
      const DELAY = 450;
      const DURATION = 1700;
      const t0 = performance.now() + DELAY;
      const tick = (now) => {
        const t = Math.min(1, Math.max(0, (now - t0) / DURATION));
        fig.style.setProperty('--load', easeOut(t).toFixed(4));
        if (t < 1 && !cancelled) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    // A separate, CORS-enabled copy to sample from, so an uploaded portrait on
    // an image CDN can still be read back.
    source = new Image();
    source.crossOrigin = 'anonymous';
    source.decoding = 'async';
    source.onload = () => {
      if (cancelled) return;
      const ready = () => {
        if (cancelled) return;
        if (draw()) {
          fig.classList.add('is-inked');
          play();
        }
      };
      if (img.complete && img.clientWidth) ready();
      else img.addEventListener('load', ready, { once: true });
    };
    source.onerror = fail;
    source.src = resolveImage(src);

    // Redraw when the portrait changes size (breakpoints, rotation).
    let lastW = 0;
    const ro = new ResizeObserver(() => {
      const w = img.clientWidth;
      if (started && w && Math.abs(w - lastW) > 1) {
        lastW = w;
        draw();
      }
    });
    ro.observe(img);

    // The lens. Pointer devices only; a touch has no hover to follow.
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const onMove = (e) => {
      const r = img.getBoundingClientRect();
      fig.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`);
      fig.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`);
    };
    const onEnter = () => fig.classList.add('is-lensing');
    const onLeave = () => fig.classList.remove('is-lensing');
    if (fine) {
      fig.addEventListener('pointermove', onMove);
      fig.addEventListener('pointerenter', onEnter);
      fig.addEventListener('pointerleave', onLeave);
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      fig.removeEventListener('pointermove', onMove);
      fig.removeEventListener('pointerenter', onEnter);
      fig.removeEventListener('pointerleave', onLeave);
    };
  }, [src]);

  return (
    <div className="portrait" ref={figRef}>
      <canvas className="portrait-ink" ref={canvasRef} aria-hidden="true" />
      <img
        ref={imgRef}
        className="portrait-photo"
        src={resolveImage(src)}
        alt={alt}
        fetchPriority="high"
        decoding="async"
      />
      <span className="portrait-scan" aria-hidden="true" />
    </div>
  );
};

export default PortraitScan;
