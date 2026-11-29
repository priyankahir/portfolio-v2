"use client";

import { useEffect, useRef } from "react";

const COUNT = 120;
const BUCKETS = 5;

/** Points on a Fibonacci sphere, each joined to its three nearest neighbours. */
function buildSphere() {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const points = Array.from({ length: COUNT }, (_, i) => {
    const y = 1 - (i / (COUNT - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    return [Math.cos(golden * i) * radius, y, Math.sin(golden * i) * radius] as const;
  });

  const edges = new Map<string, [number, number]>();
  points.forEach((a, i) => {
    points
      .map((b, j) => ({ j, d: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 }))
      .filter((entry) => entry.j !== i)
      .sort((p, q) => p.d - q.d)
      .slice(0, 3)
      .forEach(({ j }) => edges.set(i < j ? `${i}-${j}` : `${j}-${i}`, [i, j]));
  });
  return { points, edges: [...edges.values()] };
}

/**
 * A slowly turning 3D web, projected onto a 2D canvas. Lines are grouped by
 * depth so each frame needs a handful of strokes instead of one per line.
 * It runs only on screen, ignores the cursor, and holds still for reduced
 * motion.
 */
export function WebMesh({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { points, edges } = buildSphere();
    const px = new Float32Array(COUNT);
    const py = new Float32Array(COUNT);
    const depth = new Float32Array(COUNT);
    const cosTilt = Math.cos(0.35);
    const sinTilt = Math.sin(0.35);

    let width = 0;
    let height = 0;
    let angle = 0.6;
    let last = 0;
    let frame = 0;

    const draw = () => {
      const size = Math.min(width, height) * 0.44;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      for (let i = 0; i < COUNT; i++) {
        const [x, y, z] = points[i];
        const x1 = x * cos - z * sin;
        const z1 = x * sin + z * cos;
        const y2 = y * cosTilt - z1 * sinTilt;
        const z2 = y * sinTilt + z1 * cosTilt;
        const perspective = 2.6 / (2.6 + z2);
        px[i] = width / 2 + x1 * size * perspective;
        py[i] = height / 2 + y2 * size * perspective;
        depth[i] = (1 - z2) / 2;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      for (let bucket = 0; bucket < BUCKETS; bucket++) {
        const level = (bucket + 0.5) / BUCKETS;
        const front = level > 0.6;

        ctx.strokeStyle = front ? `rgba(255,76,36,${(level - 0.4) * 0.9})` : `rgba(244,241,238,${level * 0.22})`;
        ctx.beginPath();
        for (const [a, b] of edges) {
          if (Math.min(BUCKETS - 1, Math.floor(((depth[a] + depth[b]) / 2) * BUCKETS)) !== bucket) continue;
          ctx.moveTo(px[a], py[a]);
          ctx.lineTo(px[b], py[b]);
        }
        ctx.stroke();

        const radius = 0.8 + level * 1.8;
        ctx.fillStyle = front ? `rgba(255,120,84,${level})` : `rgba(244,241,238,${level * 0.45})`;
        ctx.beginPath();
        for (let i = 0; i < COUNT; i++) {
          if (Math.min(BUCKETS - 1, Math.floor(depth[i] * BUCKETS)) !== bucket) continue;
          ctx.moveTo(px[i] + radius, py[i]);
          ctx.arc(px[i], py[i], radius, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      // Time-based, so the speed is the same on 60Hz and 120Hz screens.
      angle += Math.min(now - last, 50) * 0.00013;
      last = now;
      draw();
      frame = requestAnimationFrame(loop);
    };

    const resizeObserver = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    });
    resizeObserver.observe(canvas);

    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !reduce) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    });
    visibility.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resizeObserver.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
