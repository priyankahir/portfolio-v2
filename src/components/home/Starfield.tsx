"use client";

import { useEffect, useRef } from "react";

const DEPTH = 1000;

/**
 * Stars drifting toward the viewer at one constant, gentle speed. It is
 * driven by time, never by scroll. It runs only on screen, and reduced
 * motion shows a single still frame.
 */
export function Starfield({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stars = Array.from({ length: window.innerWidth < 768 ? 90 : 200 }, () => ({
      x: (Math.random() - 0.5) * 2400,
      y: (Math.random() - 0.5) * 2400,
      z: 1 + Math.random() * DEPTH,
      warm: Math.random() < 0.25,
    }));

    let width = 0;
    let height = 0;
    let last = 0;
    let frame = 0;

    const draw = (step: number) => {
      const cx = width / 2;
      const cy = height / 2;
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";

      for (const star of stars) {
        star.z -= step;
        if (star.z <= 1) {
          star.x = (Math.random() - 0.5) * 2400;
          star.y = (Math.random() - 0.5) * 2400;
          star.z = DEPTH;
        }
        const near = 300 / star.z;
        const x = star.x * near + cx;
        const y = star.y * near + cy;
        if (x < 0 || x > width || y < 0 || y > height) continue;

        // The tail points back to where the star was a moment ago.
        const far = 300 / (star.z + 26);
        const closeness = 1 - star.z / DEPTH;
        ctx.strokeStyle = star.warm ? "#ff7a52" : "#f4f1ee";
        ctx.globalAlpha = closeness * 0.75;
        ctx.lineWidth = 0.5 + closeness * 1.5;
        ctx.beginPath();
        ctx.moveTo(star.x * far + cx, star.y * far + cy);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      draw(Math.min(now - last, 50) * 0.11);
      last = now;
      frame = requestAnimationFrame(loop);
    };

    const resizeObserver = new ResizeObserver(() => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width;
      canvas.height = height;
      draw(0);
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
