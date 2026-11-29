/*
 * The comb's shape, and where it goes on the page.
 *
 * Both the 3D scene and the instant 2D comb shown before it use this file,
 * so the two always line up. Don't import three.js here: the instant comb
 * has to be ready long before three.js has loaded.
 */

const CELL = 0.58;
/** How far the comb reaches toward the viewer, and away. */
const COMB_DEPTH = 3.3;
/** The comb's top is part of a circle this big, seen from the side. */
export const DOME = 9.1;
/** How far the comb is tipped toward the viewer, in radians. */
export const TILT = 0.6;

/** Where the honey lands: left or right of the centre, then front or back. */
export const HONEY_X = -0.45;
export const TOUCH = 0.5;

/** The camera's distance from the centre, and its field of view in degrees. */
export const CAMERA_Z = 18;
export const CAMERA_FOV = 34;
/** How much of the scene is visible from top to bottom, at its centre. */
export const VIEW_HEIGHT = 2 * CAMERA_Z * Math.tan((CAMERA_FOV * Math.PI) / 360);

/**
 * Seconds already on the clock when the scene first shows, so the honey
 * arrives sooner. The instant comb is drawn at this same moment.
 */
export const HEAD_START = 0.9;

export interface CombCell {
  x: number;
  y: number;
  z: number;
  /** Which way the cell faces. */
  normal: [number, number, number];
  depth: number;
  /** Distance from where the honey lands. Waves of light spread out from there. */
  distance: number;
}

/** How much wide combs are flattened from side to side, so their ends stay level. */
export const combFlatten = (halfWidth: number) => (COMB_DEPTH / halfWidth) ** 2;

/** Every cell in a comb that reaches `halfWidth` to each side. */
export function combCells(halfWidth: number): CombCell[] {
  const cells: CombCell[] = [];
  const flatten = combFlatten(halfWidth);
  const columns = Math.ceil(halfWidth / (CELL * 1.5)) + 1;
  const rows = Math.ceil(COMB_DEPTH / (CELL * Math.sqrt(3))) + 1;

  for (let column = -columns; column <= columns; column++) {
    for (let row = -rows; row <= rows; row++) {
      const x = CELL * 1.5 * column;
      const z = CELL * Math.sqrt(3) * (row + (column % 2 === 0 ? 0 : 0.5));
      // 0 at the centre, 1 at the edge, with a ragged outline.
      const spread = Math.hypot(x / halfWidth, z / COMB_DEPTH);
      if (spread > 1 + Math.sin(column * 12.9898 + row * 78.233) * 0.09) continue;

      const height = Math.sqrt(DOME * DOME - z * z - flatten * x * x);
      const length = Math.hypot(flatten * x, height, z);
      cells.push({
        x,
        y: height - DOME,
        z,
        normal: [(flatten * x) / length, height / length, z / length],
        depth: 0.62 - spread * 0.3,
        distance: Math.hypot(x - HONEY_X, z - TOUCH),
      });
    }
  }
  return cells;
}

/** The light wave at a cell, from 0 to 1. Matches `combWave` in HeroScene.tsx. */
export const combWave = (distance: number, time: number) => Math.max(0, Math.sin(distance * 1.35 - time * 1.5));

export interface Slot {
  /** Height of the slot's middle, in scene units. 0 is the middle of the hero. */
  middle: number;
  height: number;
}

/** Measures the empty space the page leaves for the hive. */
export function measureSlot(slot: Element, hero: Element): Slot | null {
  const space = slot.getBoundingClientRect();
  const stage = hero.getBoundingClientRect();
  if (!space.height || !stage.height) return null;
  const unit = VIEW_HEIGHT / stage.height;
  return {
    middle: (stage.top + stage.height / 2 - (space.top + space.height / 2)) * unit,
    height: space.height * unit,
  };
}

/** How far the comb reaches above its centre, and its full height on screen. */
const COMB_TOP = 1.62;
const COMB_HEIGHT = 4.95;

/**
 * Fits the hive into its slot, so nothing overlaps at any screen size. The
 * comb spans 70% of the screen (90% on phones and upright tablets), counting
 * its ragged edge. `width` and `height` are the hero's size in pixels.
 */
export function fitHive(width: number, height: number, slot: Slot) {
  // Wide screens leave a gap between the tagline and the buttons, so the drop
  // can hang into it. On anything narrower, it stops above the text.
  const roomy = width >= 1200;
  const reach = roomy ? 1.5 : 0.95;
  const fullHeight = COMB_HEIGHT + (roomy ? 0.15 : reach);

  const aspect = width / height;
  const half = VIEW_HEIGHT * aspect * (aspect < 1 ? 0.42 : 0.33);
  const scale = Math.min(0.85, half / 3.7, slot.height / fullHeight);
  const spare = Math.max(0, slot.height - fullHeight * scale) / 2;
  return {
    reach,
    scale,
    // Rounded, so the comb isn't rebuilt for every pixel of a window resize.
    halfWidth: Math.min(11, Math.round((half / scale) * 2) / 2),
    y: slot.middle + slot.height / 2 - spare - COMB_TOP * scale,
  };
}
