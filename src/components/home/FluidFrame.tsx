"use client";

import { useEffect, useRef } from "react";

const VERTEX = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

/* Molten light: fractal noise folded through itself twice. The pointer bends
   and swirls the field around itself, by an amount that eases in and out. */
const FRAGMENT = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_hover;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), u.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++){ v += a * noise(p); p = r * p * 2.02; a *= 0.5; }
  return v;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
  vec2 m = u_mouse - 0.5;
  float t = u_time * 0.08;

  vec2 d = uv - m;
  float near = exp(-5.0 * dot(d, d)) * u_hover;
  float a = near * 2.4;
  uv = m + mat2(cos(a), -sin(a), sin(a), cos(a)) * d * (1.0 - near * 0.35);

  vec2 q = vec2(fbm(uv * 1.6 + t), fbm(uv * 1.6 + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(uv * 1.6 + 3.5 * q + vec2(1.7, 9.2) + 0.6 * t),
                fbm(uv * 1.6 + 3.5 * q + vec2(8.3, 2.8) - 0.4 * t));
  float f = fbm(uv * 1.6 + 3.0 * r);

  vec3 col = mix(vec3(0.02), vec3(0.33, 0.05, 0.02), smoothstep(0.28, 0.66, f));
  col = mix(col, vec3(1.0, 0.30, 0.14), smoothstep(0.5, 0.8, f * (0.45 + length(q))));
  col = mix(col, vec3(1.0, 0.71, 0.33), smoothstep(0.56, 0.86, f * length(r) + near * 0.14));
  col = mix(col, vec3(1.0, 0.95, 0.86), smoothstep(0.98, 1.25, f * f * 1.6 * length(r)));
  gl_FragColor = vec4(col, 1.0);
}
`;

/**
 * A framed, living picture: it drifts slowly by itself and swirls around the
 * pointer while you hover over the frame (or drag a finger across it). Only
 * this frame listens to the pointer; nothing follows it around the page.
 *
 * The shader compiles in the background as the section approaches, it draws
 * at reduced resolution, and it stops off screen. Reduced motion shows one
 * still frame.
 */
export function FluidFrame() {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = frameRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, hover: 0, target: 0 };
    let disposed = false;
    let raf = 0;
    let poll = 0;
    let visible = false;
    let draw: ((time: number) => void) | null = null;
    let resizeObserver: ResizeObserver | undefined;

    const loop = (now: number) => {
      draw?.(now / 1000);
      raf = requestAnimationFrame(loop);
    };
    const update = () => {
      cancelAnimationFrame(raf);
      if (!draw || !visible) return;
      if (reduce) draw(12);
      else raf = requestAnimationFrame(loop);
    };

    const setup = () => {
      const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
      if (!gl) return;
      // Lets us wait for the compiler instead of blocking the page on it.
      const parallel = gl.getExtension("KHR_parallel_shader_compile");
      const program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
        const shader = gl.createShader(type);
        if (!shader) return;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);

      const start = () => {
        if (disposed || !gl.getProgramParameter(program, gl.LINK_STATUS)) return;
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const position = gl.getAttribLocation(program, "p");
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
        const at = (name: string) => gl.getUniformLocation(program, name);
        const uniforms = { res: at("u_res"), time: at("u_time"), mouse: at("u_mouse"), hover: at("u_hover") };

        draw = (time) => {
          pointer.x += (pointer.tx - pointer.x) * 0.09;
          pointer.y += (pointer.ty - pointer.y) * 0.09;
          pointer.hover += (pointer.target - pointer.hover) * 0.06;
          gl.uniform2f(uniforms.res, canvas.width, canvas.height);
          gl.uniform1f(uniforms.time, time);
          gl.uniform2f(uniforms.mouse, pointer.x, pointer.y);
          gl.uniform1f(uniforms.hover, pointer.hover);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        };

        resizeObserver = new ResizeObserver(() => {
          canvas.width = Math.max(1, Math.round(canvas.clientWidth * 0.75));
          canvas.height = Math.max(1, Math.round(canvas.clientHeight * 0.75));
          gl.viewport(0, 0, canvas.width, canvas.height);
          draw?.(reduce ? 12 : performance.now() / 1000);
        });
        resizeObserver.observe(canvas);
        canvas.style.opacity = "1";
        update();
      };

      const wait = () => {
        if (disposed) return;
        if (!parallel || gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) start();
        else poll = window.setTimeout(wait, 60);
      };
      wait();
    };

    // Set up well before the frame is visible; animate only while it is.
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        approach.disconnect();
        setup();
      },
      { rootMargin: "1200px 0px" }
    );
    approach.observe(host);
    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    inView.observe(host);

    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.tx = (event.clientX - rect.left) / rect.width;
      pointer.ty = 1 - (event.clientY - rect.top) / rect.height;
      pointer.target = 1;
    };
    const onLeave = () => {
      pointer.target = 0;
    };
    if (!reduce) {
      host.addEventListener("pointerdown", onMove);
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
      host.addEventListener("pointercancel", onLeave);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(poll);
      approach.disconnect();
      inView.disconnect();
      resizeObserver?.disconnect();
      host.removeEventListener("pointerdown", onMove);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointercancel", onLeave);
    };
  }, []);

  return (
    <figure className="group mx-auto w-full max-w-[25rem] rounded-2xl border border-white/15 bg-[#0c0c0c] p-2.5 transition-[transform,border-color] duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1 hover:border-ai/50">
      <div ref={frameRef} className="aspect-square touch-pan-y overflow-hidden rounded-xl bg-[#2a0a04]">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="h-full w-full opacity-0 transition-opacity duration-700"
        />
      </div>
      <figcaption className="flex items-center justify-between gap-4 px-2 pt-3 pb-1 font-mono text-[10px] tracking-wider text-muted uppercase">
        <span>Living model</span>
        <span className="flex items-center gap-2 text-ai motion-reduce:hidden">
          <span aria-hidden="true" className="pulse-dot h-1.5 w-1.5 rounded-full bg-ai" />
          <span className="[@media(hover:none)]:hidden">Hover to move</span>
          <span className="hidden [@media(hover:none)]:inline">Drag to move</span>
        </span>
      </figcaption>
    </figure>
  );
}
