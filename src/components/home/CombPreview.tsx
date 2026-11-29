"use client";

import { useLayoutEffect, useRef } from "react";
import {
  CAMERA_Z,
  type CombCell,
  HEAD_START,
  TILT,
  VIEW_HEIGHT,
  combCells,
  combWave,
  fitHive,
  measureSlot,
} from "@/components/home/comb-layout";

type Point = [number, number];

const COS = Math.cos(TILT);
const SIN = Math.sin(TILT);
const CORNERS = Array.from({ length: 6 }, (_, i) => [Math.cos((i * Math.PI) / 3) / 2, -Math.sin((i * Math.PI) / 3) / 2]);

/** Turns the 3D scene's linear colour values into a CSS colour. */
function rgb(r: number, g: number, b: number) {
  const channel = (value: number) =>
    Math.round(255 * (value <= 0.0031308 ? value * 12.92 : 1.055 * Math.min(1, value) ** (1 / 2.4) - 0.055));
  return `rgb(${channel(r)} ${channel(g)} ${channel(b)})`;
}

/** Wall colours come in a few steps of brightness, so cells can share them. */
const SHADES = 6;

const path = (shapes: Point[][], look: string) =>
  `<path d="${shapes.map((points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`).join("")}" ${look}/>`;

/** Walls are black at the top, and lit red from below. */
const shadeDefs = Array.from({ length: SHADES }, (_, shade) => {
  const glow = 0.2 + (shade / (SHADES - 1)) * 0.405;
  const stops = [0, 0.5, 1].map((stop) => {
    const light = stop * stop * glow;
    return `<stop offset="${stop}" stop-color="${rgb(0.003 + 0.9 * light, 0.002 + 0.05 * light, 0.002 + 0.014 * light)}"/>`;
  });
  return `<linearGradient id="comb-wall-${shade}" x2="0" y2="1">${stops.join("")}</linearGradient>`;
}).join("");

function draw(svg: SVGSVGElement, hero: Element, slotNode: Element) {
  const { width, height } = hero.getBoundingClientRect();
  const slot = measureSlot(slotNode, hero);
  if (!slot) return;

  const { scale, halfWidth, y: hiveY } = fitHive(width, height, slot);
  const unit = height / VIEW_HEIGHT;
  const thickness = 0.144 * scale * unit;

  /** Comb coordinates to a spot on the page, as the 3D camera sees it. */
  const project = (x: number, y: number, z: number): Point => {
    const depth = CAMERA_Z / (CAMERA_Z - (y * SIN + z * COS) * scale);
    return [
      width / 2 + x * scale * depth * unit,
      height / 2 - ((y * COS - z * SIN) * scale + hiveY) * depth * unit,
    ];
  };

  const paint = (cell: CombCell) => {
    const [a, b, c] = cell.normal;
    const wave = combWave(cell.distance, HEAD_START);
    const lift = wave * wave * 0.3;

    // The cell's own sideways and front-to-back directions.
    const side = [1 - (a * a) / (1 + b), -a, (-a * c) / (1 + b)];
    const front = [(-a * c) / (1 + b), -c, 1 - (c * c) / (1 + b)];
    const at = (u: number, v: number, down: number) =>
      project(
        cell.x + side[0] * u + front[0] * v + a * (lift - down),
        cell.y + side[1] * u + front[1] * v + b * (lift - down),
        cell.z + side[2] * u + front[2] * v + c * (lift - down)
      );
    const top = CORNERS.map(([u, v]) => at(u, v, 0));
    const bottom = CORNERS.map(([u, v]) => at(u, v, cell.depth));

    // Walls facing the viewer show below the cell. The others show inside it.
    const inside: Point[][] = [];
    const outside: Point[][] = [];
    top.forEach((corner, n) => {
      const m = (n + 1) % 6;
      const facing =
        (top[m][0] - corner[0]) * (bottom[n][1] - corner[1]) - (top[m][1] - corner[1]) * (bottom[n][0] - corner[0]);
      (facing > 0 ? outside : inside).push([corner, top[m], bottom[m], bottom[n]]);
    });

    const heat = wave ** 5;
    const walls = `fill="url(#comb-wall-${Math.round(heat * (SHADES - 1))})"`;
    const floor = 0.075 + heat * 0.36;
    // The more a cell turns away from the viewer, the redder its rim's edges.
    const edge = 0.02 + 0.5 * (1 - (b * SIN + c * COS)) ** 2;
    const rim = (share: number, colour: string) =>
      path([top], `fill="none" stroke="${colour}" stroke-width="${(thickness * share).toFixed(2)}"`);

    // Inside first. The front walls and the next cells then cover whatever
    // spills past the opening, so nothing needs clipping.
    return (
      path([top], 'fill="#050303"') +
      path(inside, walls) +
      path(
        [CORNERS.map(([u, v]) => at(u * 0.9, v * 0.9, cell.depth * 0.85))],
        `fill="${rgb(floor, floor * 0.055, floor * 0.014)}"`
      ) +
      path(outside, walls) +
      rim(1.05, rgb(edge, edge * 0.05, edge * 0.015)) +
      rim(0.66, "#0d0a0a") +
      rim(0.16, "#79716e")
    );
  };

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  // Every value comes from the numbers above, so this is safe as HTML.
  svg.innerHTML =
    `<defs>${shadeDefs}</defs><g stroke-linejoin="round">` +
    // Back to front, so nearer cells cover the ones behind.
    combCells(halfWidth)
      .sort((m, n) => m.y * SIN + m.z * COS - (n.y * SIN + n.z * COS))
      .map(paint)
      .join("") +
    "</g>";
}

/**
 * The comb, drawn as soon as the page is interactive. It holds the hero's
 * space until the 3D version, which lines up with it, fades in on top.
 *
 * It's SVG, not a canvas, on purpose. On a first visit, anything that turns
 * canvas drawing into pixels makes the page wait for Chrome's graphics
 * process, which is still busy painting: 45–290ms (measured).
 */
export function CombPreview({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const svg = ref.current;
    const slot = document.querySelector("[data-hive-slot]");
    const hero = slot?.closest("section");
    if (!svg || !slot || !hero) return;

    draw(svg, hero, slot);
    // Redraw if the layout changes, such as when the fonts load. The first
    // callback only reports the sizes just used, so skip it.
    let first = true;
    const observer = new ResizeObserver(() => {
      if (!first) draw(svg, hero, slot);
      first = false;
    });
    observer.observe(slot);
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return <svg ref={ref} data-comb-preview aria-hidden="true" className={className} />;
}
