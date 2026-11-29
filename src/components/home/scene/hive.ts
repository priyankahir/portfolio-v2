import { DOME, TILT, TOUCH } from "@/components/home/comb-layout";

/*
 * The honey's path and the hive's timing. The comb's shape and its place
 * on the page are in comb-layout.ts.
 *
 * The comb is a wide, gently domed slab of open hexagonal cells, tipped
 * toward the viewer. The honey is one thick flow with a single direction:
 * straight down, onto the comb, over its front edge, then down again as one
 * heavy drop. It follows a fixed path (the "spine"). Movement runs on the
 * graphics card, so each frame only updates the few numbers in `hive`.
 *
 * Comb coordinates are the comb's own. Honey coordinates are upright (Y is
 * always straight up), so the honey falls vertically however the comb tilts.
 */

/** Where the honey goes over the front of the comb. */
const EDGE = 3.5;

/** The honey starts this far above its landing point, off the screen. */
const HEIGHT = 14;
/** One pour lasts this many seconds, then repeats. */
export const POUR = 20;
/** A good moment mid-pour: the still image for reduced motion. */
export const STILL = 9.2;
const LANDS = 1.6;

/* ---- The spine: a straight drop, three arcs, and another straight drop ---- */

const DOWN = Math.PI / 2;
const RIDE = DOME + 0.06;
const onComb = TILT + Math.asin(TOUCH / DOME);
const atEdge = TILT + Math.asin(EDGE / DOME);

interface Piece {
  /** Distance along the spine where this piece begins. */
  from: number;
  z: number;
  y: number;
  /** Direction of travel: 0 is toward the viewer, DOWN is straight down. */
  angle: number;
  /** How quickly the direction turns. */
  bend: number;
}

/** The piece that follows `length` of this one. */
function after(piece: Piece, length: number, bend: number): Piece {
  const angle = piece.angle + piece.bend * length;
  return {
    from: piece.from + length,
    z: piece.z + (Math.sin(angle) - Math.sin(piece.angle)) / piece.bend,
    y: piece.y + (Math.cos(angle) - Math.cos(piece.angle)) / piece.bend,
    angle,
    bend,
  };
}

const LANDING_RADIUS = 1.5;
const LIP_RADIUS = 0.6;
const touchZ = -DOME * Math.sin(TILT) + RIDE * Math.sin(onComb);
const touchY = -DOME * Math.cos(TILT) + RIDE * Math.cos(onComb);

const landing: Piece = {
  from: 0,
  z: touchZ - LANDING_RADIUS * (1 - Math.sin(onComb)),
  y: touchY + LANDING_RADIUS * Math.cos(onComb),
  angle: DOWN,
  bend: -1 / LANDING_RADIUS,
};
const surface = after(landing, LANDING_RADIUS * (DOWN - onComb), 1 / RIDE);
const lip = after(surface, RIDE * (atEdge - onComb), 1 / LIP_RADIUS);
const hang = after(lip, LIP_RADIUS * (DOWN - atEdge), 0);

const num = (value: number) => value.toFixed(5);

/** GLSL: the spine at distance `u`, as (z, y, direction). */
export const SPINE_GLSL = /* glsl */ `
const float SURFACE = ${num(surface.from)};
const float LIP = ${num(lip.from)};

vec3 arcAt(vec3 start, float bend, float along) {
  float angle = start.z + bend * along;
  return vec3(
    start.x + (sin(angle) - sin(start.z)) / bend,
    start.y + (cos(angle) - cos(start.z)) / bend,
    angle
  );
}

vec3 spineAt(float u) {
  if (u < 0.0) return vec3(${num(landing.z)}, ${num(landing.y)} - u, ${num(DOWN)});
${[landing, surface, lip]
  .map((piece, i, pieces) => {
    const end = (pieces[i + 1] ?? hang).from;
    return `  if (u < ${num(end)}) return arcAt(vec3(${num(piece.z)}, ${num(piece.y)}, ${num(piece.angle)}), ${num(piece.bend)}, u - ${num(piece.from)});`;
  })
  .join("\n")}
  return vec3(${num(hang.z)}, ${num(hang.y)} - (u - ${num(hang.from)}), ${num(DOWN)});
}`;

const ease = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Every value that changes over time, shared by the comb's and the honey's shaders. */
export const hive = {
  uTime: 0,
  uGlow: 0,
  uGrow: 0,
  uSoak: 0,
  /** Where the flow begins and ends along the spine. */
  uTop: -HEIGHT,
  uFront: -HEIGHT,
  /** How heavy the bead at the flow's tip is. */
  uBead: 1,
  /** How sharply the comb curves down to the left and right. */
  uSide: 0,
  /** Width of the flow: slimmer on small combs. */
  uWide: 1,
};

/** Moves the whole hive to `time`. `reach` is how far the drop hangs. */
export function setHiveTime(time: number, reach: number) {
  const t = time % POUR;
  hive.uTime = time;
  hive.uGlow = 0.45 + 0.55 * ease(LANDS, LANDS + 1.2, t) * (1 - ease(POUR - 2.2, POUR, t));
  hive.uGrow = ease(LANDS, LANDS + 5.5, t);
  hive.uSoak = ease(16.6, 19, t);

  const fall = Math.min(1, t / LANDS);
  const run = Math.min(1, Math.max(0, (t - LANDS) / 10.5));
  hive.uFront =
    t < LANDS ? -HEIGHT * (1 - Math.pow(fall, 1.8)) : (hang.from + reach) * (1 - Math.pow(1 - run, 1.7));
  // Once it hangs, the drop slowly stretches and settles, like thick honey.
  hive.uFront += 0.09 * ease(8, 12.5, t) * Math.sin((t - 8) * 1.15);
  hive.uBead = 0.9 - 0.72 * ease(LANDS - 0.1, LANDS + 1.5, t);

  // The stream runs out, and its end sinks into the body.
  const drop = Math.min(1, Math.max(0, (t - 10) / 2.2));
  hive.uTop = -HEIGHT - 2 + (HEIGHT + 1.6) * Math.pow(drop, 1.7);
}
