import { CAMERA_FOV, CAMERA_Z } from "@/components/home/comb-layout";
import {
  type Gl,
  type Mat4,
  type Mesh,
  type MeshData,
  type Program,
  type Vec3,
  createMesh,
  createTexture,
  drawMesh,
  linear,
  multiply,
  place,
} from "@/components/home/scene/gl";
import { type Shape, cylinder, disc, lathe, merge, sphere, torus } from "@/components/home/scene/shapes";
import { TECH_LOGOS } from "@/components/home/tech-logos";

/*
 * Tech flies: original, fully procedural 3D flies whose abdomen is a logo.
 * Each one wanders the whole hero by itself: it picks a random spot, flies
 * there, hovers, and moves on. They steer around each other, and each keeps
 * its own depth in front of the comb, so they never clip it or each other.
 *
 * A fly is modelled facing +X and seen side-on. It's one mesh for the body,
 * plus a logo on both flanks and four wings.
 */

type Abdomen = "atom" | "sphere" | "capsule" | "hexagon" | "leaf";

interface FlySpec {
  name: string;
  abdomen: Abdomen;
  /** Body colour of the abdomen. */
  shell: string;
  /** Eyes, stripes and trim. */
  accent: string;
  logo?: { path: string; color: string; scale: number };
}

/** In order of priority: phones show the first three. */
const FLIES: FlySpec[] = [
  { name: "React", abdomen: "atom", shell: "#10252c", accent: "#61dafb" },
  { name: "Next.js", abdomen: "sphere", shell: "#1b1b20", accent: "#f2f2f2", logo: { path: TECH_LOGOS.nextjs, color: "#ffffff", scale: 0.94 } },
  { name: "Claude", abdomen: "capsule", shell: "#2b1610", accent: "#d97757", logo: { path: TECH_LOGOS.claude, color: "#e98a68", scale: 0.84 } },
  { name: "Node.js", abdomen: "hexagon", shell: "#1d3a18", accent: "#7bd65f", logo: { path: TECH_LOGOS.node, color: "#8fe873", scale: 0.8 } },
  { name: "MongoDB", abdomen: "leaf", shell: "#0d3b26", accent: "#13d66b", logo: { path: TECH_LOGOS.mongodb, color: "#2bee80", scale: 0.84 } },
];

interface Part {
  shape: Shape;
  color: Vec3;
  lit: boolean;
}

/** A part that the studio light falls on. */
function part(shape: Shape, color: Vec3, placeIt: (g: Shape) => void): Part {
  placeIt(shape);
  return { shape, color, lit: true };
}

/** A part that glows with its own colour. */
const glowing = (...args: Parameters<typeof part>): Part => ({ ...part(...args), lit: false });

/** A thin rod between two points: legs and antennae. */
function rod(from: Vec3, to: Vec3, radius: number, color: Vec3) {
  const along: Vec3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const length = Math.hypot(...along);
  return part(cylinder(radius * 0.6, radius, length, 5), color, (g) => {
    g.pointAlong([along[0] / length, along[1] / length, along[2] / length]);
    g.translate((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2);
  });
}

const REAR = -0.42; // x of the abdomen's centre

function buildFly(spec: FlySpec) {
  const dark = linear("#34343b");
  const joint = linear("#5c5c67");
  const accent = linear(spec.accent);
  const abdomen = linear(spec.shell);
  // Eyes are tinted with the brand colour, rather than flat dots.
  const night = linear("#0a0a0c");
  const eye = accent.map((value, i) => value + (night[i] - value) * 0.35) as Vec3;

  const parts: Part[] = [
    // Thorax, its raised hump, the waist, and the head.
    part(sphere(0.25, 20, 14), dark, (g) => g.scale(1.12, 0.98, 0.95).translate(0.2, 0.03, 0)),
    part(sphere(0.17, 16, 12), dark, (g) => g.scale(1.1, 0.8, 1).translate(0.16, 0.18, 0)),
    part(sphere(0.1, 12, 10), joint, (g) => g.scale(1.5, 1, 1).translate(-0.03, 0, 0)),
    part(sphere(0.17, 18, 14), dark, (g) => g.scale(0.95, 1, 1).translate(0.53, 0.03, 0)),
    rod([0.6, -0.06, 0], [0.68, -0.26, 0], 0.026, joint),
  ];

  // Two bright bands around the thorax.
  for (const x of [0.1, 0.3]) {
    parts.push(
        glowing(torus(0.236, 0.013, 6, 36), accent, (g) => g.rotateY(Math.PI / 2).translate(x, 0.03, 0)));
  }

  for (const side of [-1, 1]) {
    parts.push(part(sphere(0.135, 18, 14), eye, (g) => g.scale(0.85, 1.12, 0.75).rotateY(-0.35 * side).translate(0.6, 0.08, 0.12 * side)));
    // Elbowed antennae with a tiny lit tip.
    parts.push(rod([0.62, 0.17, 0.05 * side], [0.72, 0.33, 0.1 * side], 0.017, joint));
    parts.push(rod([0.72, 0.33, 0.1 * side], [0.9, 0.36, 0.17 * side], 0.013, joint));
    parts.push(
        glowing(sphere(0.023, 8, 6), accent, (g) => g.translate(0.9, 0.36, 0.17 * side)));
    // Three-part legs: out, down, then a small foot.
    [0.36, 0.2, 0.04].forEach((x, leg) => {
      const lean = (1 - leg) * 0.13;
      const z = 0.2 * side;
      parts.push(rod([x, -0.14, 0.1 * side], [x + lean, -0.2, z * 1.5], 0.026, joint));
      parts.push(rod([x + lean, -0.2, z * 1.5], [x + lean * 1.6 - 0.03, -0.46, z * 1.7], 0.018, dark));
      parts.push(rod([x + lean * 1.6 - 0.03, -0.46, z * 1.7], [x + lean * 1.6 + 0.05, -0.54, z * 1.75], 0.012, joint));
    });
  }

  // Distance from the centre line to each logo decal.
  let flank = 0.45;
  switch (spec.abdomen) {
    case "atom":
      // The React logo itself: three flat orbits around a glowing nucleus.
      parts.push(
        glowing(sphere(0.13, 16, 12), accent, (g) => g.translate(REAR, 0, 0)));
      for (let ring = 0; ring < 3; ring++) {
        parts.push(
        glowing(torus(0.6, 0.034, 8, 48), accent, (g) =>
            g.scale(1, 0.38, 1).rotateZ((ring * Math.PI) / 3).translate(REAR, 0, 0)
          )
        );
      }
      break;
    case "sphere":
      parts.push(part(sphere(0.46, 24, 18), abdomen, (g) => g.translate(REAR, 0, 0)));
      flank = 0.48;
      break;
    case "capsule":
      parts.push(part(sphere(0.46, 24, 18), abdomen, (g) => g.scale(1.18, 0.98, 0.9).translate(REAR - 0.06, 0, 0)));
      for (const x of [-0.46, 0.44]) {
        parts.push(
        glowing(torus(0.29, 0.026, 8, 32), accent, (g) => g.rotateY(Math.PI / 2).scale(1, 1, 0.92).translate(REAR - 0.06 + x * 0.9, 0, 0)));
      }
      break;
    case "hexagon":
      // Point-up, like the Node.js mark, with a bright rim on both faces.
      parts.push(part(cylinder(0.52, 0.52, 0.5, 6), abdomen, (g) => g.rotateX(Math.PI / 2).translate(REAR, 0, 0)));
      for (const side of [-1, 1]) {
        parts.push(
        glowing(torus(0.51, 0.024, 6, 6), accent, (g) => g.rotateZ(Math.PI / 6).translate(REAR, 0, 0.25 * side)));
      }
      flank = 0.28;
      break;
    case "leaf": {
      const profile = Array.from({ length: 15 }, (_, i): [number, number] => {
        const t = i / 14;
        return [Math.sin(Math.PI * Math.pow(t, 0.72)) * 0.43 + 0.001, (t - 0.45) * 1.3];
      });
      parts.push(part(lathe(profile, 20), abdomen, (g) => g.rotateZ(Math.PI / 2).translate(REAR - 0.05, 0, 0)));
      flank = 0.45;
      break;
    }
  }

  // The same logo on both flanks, so it always reads the right way round.
  const sides = [1, -1].map((side) => {
    const label = disc(0.4, 32);
    if (side < 0) label.rotateY(Math.PI);
    return label.translate(REAR, 0, flank * side);
  });
  const offset = sides[0].positions.length / 3;
  return {
    body: merge(parts),
    label: {
      positions: sides.flatMap((side) => side.positions),
      uvs: sides.flatMap((side) => side.uvs),
      index: sides.flatMap((side, i) => side.index.map((value) => value + i * offset)),
    },
  };
}

function logoImage(logo: NonNullable<FlySpec["logo"]>) {
  const size = 192;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  // Drawn on the processor: reading it back from the graphics card froze the page.
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (ctx) {
    ctx.fillStyle = "#08090b";
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2);
    ctx.fill();
    const scale = (size * logo.scale * 0.8) / 24;
    ctx.translate(size / 2 - 12 * scale, size / 2 - 12 * scale);
    ctx.scale(scale, scale);
    ctx.fillStyle = logo.color;
    ctx.fill(new Path2D(logo.path));
  }
  return canvas;
}

/** A teardrop wing, hinged at its origin and swept up and back. */
function buildWing(): MeshData {
  const curve = (a: number, b: number, c: number, d: number, t: number) =>
    a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + d * t ** 3;
  const outline: [number, number][] = [];
  for (let i = 0; i < 14; i++) outline.push([curve(0, 0.2, 0.16, -0.2, i / 14), curve(0, 0.34, 0.94, 1.08, i / 14)]);
  for (let i = 0; i < 14; i++) outline.push([curve(-0.2, -0.58, -0.5, 0, i / 14), curve(1.08, 1.12, 0.5, 0, i / 14)]);

  // A fan of triangles around a point in the middle of the wing.
  const points: [number, number][] = [[-0.14, 0.66], ...outline];
  return {
    positions: points.flatMap(([x, y]) => [x, y, 0]),
    // Spread the wing picture across the outline.
    uvs: points.flatMap(([x, y]) => [(x + 0.55) / 0.72, y / 1.1]),
    index: outline.flatMap((_, i) => [0, i + 1, ((i + 1) % outline.length) + 1]),
  };
}

/** Clear membrane, fine veins and a hint of the brand colour at the tip. */
function wingImage(accent: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 192;
  // Drawn on the processor: reading it back from the graphics card froze the page.
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (ctx) {
    const tint = ctx.createLinearGradient(0, 192, 0, 0);
    tint.addColorStop(0, "rgba(255,255,255,0.5)");
    tint.addColorStop(0.55, "rgba(214,228,236,0.26)");
    tint.addColorStop(1, accent);
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, 128, 192);

    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.6;
    for (const [bend, x, y] of [[112, 92, 8], [98, 66, 4], [84, 38, 8], [66, 16, 34], [58, 10, 74]]) {
      ctx.beginPath();
      ctx.moveTo(98, 192);
      ctx.quadraticCurveTo(bend, 112, x, y);
      ctx.stroke();
    }
    ctx.lineWidth = 1;
    for (const [x1, y1, x2, y2] of [[100, 76, 78, 70], [78, 70, 52, 80], [88, 116, 64, 118], [96, 44, 70, 38], [52, 46, 32, 62]]) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }
  return canvas;
}

/** Smallest signed turn from one angle to another. */
const turnTo = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const random = (from: number, to: number) => from + Math.random() * (to - from);

/** Where each fly starts (as a share of the space), and the depth it keeps. */
const STARTS = [
  { x: -0.78, y: -0.1, z: 3.1 },
  { x: 0.8, y: -0.02, z: 3.7 },
  { x: 0.42, y: -0.5, z: 4.3 },
  { x: -0.5, y: -0.46, z: 3.4 },
  { x: 0.9, y: -0.52, z: 4 },
];

interface Flight {
  x: number;
  y: number;
  vx: number;
  vy: number;
  toX: number;
  toY: number;
  speed: number;
  /** Seconds left to hover before choosing the next spot. */
  hover: number;
  facing: number;
}

/** How far a fly at depth `z` can go and still be fully on screen. */
function boundsAt(z: number, width: number, height: number, floor: number) {
  const shrink = (CAMERA_Z - z) / CAMERA_Z;
  return {
    x: Math.max(0.8, (width / 2) * shrink - 0.55),
    // Below the header, and above the text and buttons.
    top: (height / 2) * shrink - 1.25,
    bottom: floor * shrink + 0.35,
  };
}

type Bounds = ReturnType<typeof boundsAt>;

/** Picks a random spot: of a few tries, the one farthest from other flies. */
function chooseSpot(flight: Flight, others: Flight[], bounds: Bounds) {
  let best = -1;
  for (let i = 0; i < 5; i++) {
    const x = random(-bounds.x, bounds.x);
    const y = random(bounds.bottom, bounds.top);
    let space = Math.min(3, Math.hypot(x - flight.x, y - flight.y));
    for (const other of others) {
      if (other !== flight) space = Math.min(space, Math.hypot(x - other.toX, y - other.toY));
    }
    if (space <= best) continue;
    best = space;
    flight.toX = x;
    flight.toY = y;
  }
  flight.speed = random(1.1, 2.3);
  flight.hover = random(0.3, 1.6);
}

/** The cursor in a fly's own plane, and how strongly to avoid it (0 to 1). */
interface Threat {
  x: number;
  y: number;
  strength: number;
}

/** Flies keep this far from the cursor, in scene units. */
const SHY = 2.3;

function step(flight: Flight, others: Flight[], bounds: Bounds, delta: number, threat: Threat) {
  const dx = flight.toX - flight.x;
  const dy = flight.toY - flight.y;
  const distance = Math.hypot(dx, dy);
  // Slow down on arrival, hover a moment, then head somewhere new.
  if (distance < 0.35) flight.hover -= delta;
  const outside = Math.abs(flight.toX) > bounds.x || flight.toY > bounds.top || flight.toY < bounds.bottom;
  if (flight.hover <= 0 || outside) chooseSpot(flight, others, bounds);

  const pace = (flight.speed * Math.min(1, distance / 1.4)) / Math.max(distance, 0.001);
  let wantX = dx * pace;
  let wantY = dy * pace;
  for (const other of others) {
    if (other === flight) continue;
    const awayX = flight.x - other.x;
    const awayY = flight.y - other.y;
    const gap = Math.hypot(awayX, awayY);
    if (gap > 1.4 || gap < 0.001) continue;
    const push = ((1.4 - gap) * 2.6) / gap;
    wantX += awayX * push;
    wantY += awayY * push;
  }

  // Veer away from the cursor; if it gets close, pick a new spot.
  if (threat.strength > 0.01) {
    const awayX = flight.x - threat.x;
    const awayY = flight.y - threat.y;
    const gap = Math.hypot(awayX, awayY);
    if (gap < SHY && gap > 0.001) {
      const push = ((SHY - gap) * 4.2 * threat.strength) / gap;
      wantX += awayX * push;
      wantY += awayY * push;
      const target = Math.hypot(flight.toX - threat.x, flight.toY - threat.y);
      if (target < SHY) chooseSpot(flight, others, bounds);
    }
  }

  const ease = 1 - Math.exp(-delta * 2.4);
  flight.vx += (wantX - flight.vx) * ease;
  flight.vy += (wantY - flight.vy) * ease;
  flight.x = clamp(flight.x + flight.vx * delta, -bounds.x, bounds.x);
  flight.y = clamp(flight.y + flight.vy * delta, bounds.bottom, bounds.top);
  if (Math.abs(flight.vx) > 0.15) flight.facing = Math.sign(flight.vx);
}

interface Model {
  body: Mesh;
  label: Mesh;
  logo: WebGLTexture | null;
  wings: WebGLTexture;
}

interface Pose {
  matrix: Mat4;
  wings: Mat4[];
}

/** The size of what's visible (in scene units), and the lowest the flies can go. */
export interface FlyArea {
  width: number;
  height: number;
  floor: number;
}

/** Phones show three flies, and wider screens show all five. */
const countFor = (area: FlyArea) => (area.width < 8 ? 3 : FLIES.length);

export function createFlies(gl: Gl, body: Program, image: Program, projection: () => Mat4) {
  const models: Model[] = [];
  const turns: number[] = [];
  let wing: Mesh | null = null;
  let flights: Flight[] = [];
  let poses: Pose[] = [];
  let area: FlyArea = { width: 17, height: 11, floor: -3 };
  /** The cursor in screen units (-1 to 1), and how strongly it shows. */
  const cursor = { x: 0, y: 0, strength: 0 };
  /** 0 with the hero in view, rising to 1 as it scrolls away: the flies drift off. */
  let scatter = 0;
  const tanHalf = Math.tan((CAMERA_FOV * Math.PI) / 360);
  const edge = linear("#dfe6f2").map((value) => value * 0.2) as Vec3;

  /** Builds one more fly if this screen needs it. Returns whether any are left. */
  function buildNext() {
    wing ??= createMesh(gl, buildWing());
    if (models.length >= countFor(area)) return false;
    const spec = FLIES[models.length];
    const { body: bodyData, label } = buildFly(spec);
    models.push({
      body: createMesh(gl, bodyData),
      label: createMesh(gl, label),
      logo: spec.logo ? createTexture(gl, logoImage(spec.logo)) : null,
      wings: createTexture(gl, wingImage(spec.accent)),
    });
    return models.length < countFor(area);
  }

  /** Starts everyone spread out. With reduced motion, this is where they stay. */
  function spreadOut() {
    flights = FLIES.map((_, i) => {
      const bounds = boundsAt(STARTS[i].z, area.width, area.height, area.floor);
      const x = STARTS[i].x * bounds.x;
      const y = Math.max(bounds.bottom, STARTS[i].y * bounds.top);
      const facing = x > 0 ? -1 : 1;
      turns[i] = facing > 0 ? -0.22 : Math.PI + 0.22;
      return { x, y, vx: 0, vy: 0, toX: x, toY: y, speed: 1.5, hover: 0.3 + i * 0.35, facing };
    });
  }

  function pose(i: number, x: number, y: number, tip: number, wingAngle: (w: number) => number): Pose {
    const matrix = place([x, y, STARTS[i].z - CAMERA_Z], [0, turns[i], tip], area.width < 8 ? 0.3 : 0.4);
    // Forewings, with the smaller hindwings behind them.
    const wings = [0, 1, 2, 3].map((w) => {
      const side = w % 2 === 0 ? 1 : -1;
      return multiply(
        matrix,
        place([w > 1 ? 0.1 : 0.22, 0.24, side * 0.08], [side * wingAngle(w), 0, 0], w > 1 ? 0.72 : 1)
      );
    });
    return { matrix, wings };
  }

  return {
    buildNext,

    setCursor(x: number, y: number, strength: number) {
      cursor.x = x;
      cursor.y = y;
      cursor.strength = strength;
    },

    setScatter(amount: number) {
      scatter = amount;
    },

    setArea(next: FlyArea, still: boolean) {
      area = next;
      if (still || flights.length === 0) spreadOut();
    },

    /** Without a `time`, they hold still with their wings up and apart. */
    update(time: number | null, delta: number) {
      const flying = flights.slice(0, Math.min(models.length, countFor(area)));
      poses = flying.map((flight, i) => {
        if (time === null) return pose(i, flight.x, flight.y, 0, (w) => (w > 1 ? 0.9 : 0.6));

        // The cursor, carried out to this fly's depth.
        const reach = (CAMERA_Z - STARTS[i].z) * tanHalf;
        const threat = {
          x: cursor.x * reach * (area.width / area.height),
          y: cursor.y * reach,
          strength: cursor.strength,
        };
        step(flight, flying, boundsAt(STARTS[i].z, area.width, area.height, area.floor), delta, threat);
        // Face the direction of travel, and tip up or down with it.
        const heading = flight.facing > 0 ? -0.22 : Math.PI + 0.22;
        turns[i] += turnTo(turns[i], heading) * (1 - Math.exp(-delta * 5));
        // Scrolling away, they spread out and rise.
        const drift = scatter * scatter;
        return pose(
          i,
          // A small bob, so they're never perfectly still.
          flight.x * (1 + drift * 0.9) + Math.sin(time * 1.7 + i * 2.1) * 0.05,
          flight.y + drift * 2.2 + Math.sin(time * 2.6 + i * 1.7) * 0.08,
          clamp(flight.vy * 0.28, -0.4, 0.4) + Math.sin(time * 3 + i) * 0.04,
          (w) => (w > 1 ? 0.92 : 0.66) + Math.sin(time * 58 + i - (w > 1 ? 0.9 : 0)) * 0.46
        );
      });
    },

    drawBodies() {
      poses.forEach(({ matrix }, i) => {
        body.use({ uProjection: projection(), uModelView: matrix, uEdge: edge });
        drawMesh(gl, models[i].body);
      });
    },

    drawLogos() {
      poses.forEach(({ matrix }, i) => {
        if (!models[i].logo) return;
        gl.bindTexture(gl.TEXTURE_2D, models[i].logo);
        image.use({ uProjection: projection(), uModelView: matrix, uOpacity: 1 });
        drawMesh(gl, models[i].label);
      });
    },

    drawWings() {
      if (!wing) return;
      for (const [i, { wings }] of poses.entries()) {
        gl.bindTexture(gl.TEXTURE_2D, models[i].wings);
        for (const matrix of wings) {
          image.use({ uProjection: projection(), uModelView: matrix, uOpacity: 0.66 });
          drawMesh(gl, wing);
        }
      }
    },
  };
}
