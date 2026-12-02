import {
  CAMERA_FOV,
  CAMERA_Z,
  DOME,
  HEAD_START,
  HONEY_X,
  TILT,
  VIEW_HEIGHT,
  type CombCell,
  combCells,
  combFlatten,
  fitHive,
  measureSlot,
} from "@/components/home/comb-layout";
import { createFlies } from "@/components/home/scene/flies";
import {
  type Gl,
  type Mat4,
  type Mesh,
  type Program,
  SLOT,
  type Vec3,
  createMesh,
  isBuilt,
  linear,
  perspective,
  place,
  startProgram,
} from "@/components/home/scene/gl";
import { POUR, STILL, hive, setHiveTime } from "@/components/home/scene/hive";
import {
  COMB_FRAGMENT,
  COMB_PARTS,
  COMB_VERTEX,
  DROP_FRAGMENT,
  DROP_VERTEX,
  FLY_FRAGMENT,
  FLY_VERTEX,
  HONEY_FRAGMENT,
  HONEY_VERTEX,
  IMAGE_FRAGMENT,
  IMAGE_VERTEX,
  SPECK_FRAGMENT,
  SPECK_VERTEX,
} from "@/components/home/scene/shaders";
import { Shape, cylinder, disc, torus } from "@/components/home/scene/shapes";

/*
 * The hero's live 3D scene. Everything in it is original and procedural:
 *  - an open honeycomb whose cells rise and glow as a wave passes through
 *  - one thick flow of honey, over the comb and off its edge
 *  - small tech flies wandering around the whole hero
 *  - and a few touches that answer the visitor: cells glow under the cursor,
 *    flies keep away from it (or from a tap), drops of honey fall into cells
 *    now and then, the comb wakes in one wave when it first appears, and the
 *    scene tips back and the flies drift off as the page scrolls away
 *
 * Kept fast on purpose: no 3D library (see gl.ts), no lights or reflections,
 * motion calculated on the graphics card, and start-up split into small
 * steps. It stops while off screen, and lowers its resolution if the device
 * can't keep up. With reduced motion, it's one still picture.
 */

const SPECKS = 30;

/** A drop of honey takes this long to fall, then its cell glows this long. */
const DROP_FALL = 0.85;
const DROP_GLOW = 3;
/** How high above its cell a drop starts, in comb units. */
const DROP_HEIGHT = 7;

/** A view matrix applied to a point. */
function apply(m: Mat4, [x, y, z]: Vec3): Vec3 {
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
  ];
}

interface SceneOptions {
  canvas: HTMLCanvasElement;
  hero: Element;
  slot: Element;
  /** False for reduced motion: draw one complete, still picture. */
  animate: boolean;
  onReady: () => void;
  /** The scene can't be shown, so the page should bring back the preview. */
  onLost: () => void;
}

/** A flat grid that the honey's shader wraps into a tube. */
function buildGrid(rows: number, columns: number) {
  const grid = new Shape();
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) grid.add([column / columns, row / rows, 0], [0, 0, 1]);
  }
  return grid.grid(rows, columns, false, true);
}

/** Starts the scene, and returns a function that stops it. */
export function createScene({ canvas, hero, slot, animate, onReady, onLost }: SceneOptions): () => void {
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "high-performance" });
  // No WebGL here: the preview simply stays.
  if (!context) return () => {};
  const gl: Gl = context;

  const programs = {
    comb: startProgram(gl, COMB_VERTEX, COMB_FRAGMENT),
    honey: startProgram(gl, HONEY_VERTEX, HONEY_FRAGMENT),
    fly: startProgram(gl, FLY_VERTEX, FLY_FRAGMENT),
    image: startProgram(gl, IMAGE_VERTEX, IMAGE_FRAGMENT),
    speck: startProgram(gl, SPECK_VERTEX, SPECK_FRAGMENT),
    drop: startProgram(gl, DROP_VERTEX, DROP_FRAGMENT),
  };
  const allPrograms: Program[] = Object.values(programs);

  let projection: Mat4 = perspective(CAMERA_FOV, 1, 1, 60);
  let combView: Mat4 = projection;
  let honeyView: Mat4 = projection;
  let maxDensity = 1.5;
  let density = 1;
  let halfWidth = 0;
  let reach = 1;
  let fit = { y: 0, scale: 1 };
  let cellList: CombCell[] = [];
  /** The hero's size and place on the page, for the cursor and scrolling. */
  const stage = { left: 0, top: 0, width: 1, height: 1 };

  /** The cursor, in screen units from -1 to 1. Strength eases toward its target. */
  const pointer = { x: 0, y: 0, target: 0, strength: 0, until: 0 };
  /** How far the hero has scrolled away, from 0 to 1. */
  let away = 0;
  /** One drop of honey at a time: waiting, falling, then glowing in its cell. */
  const drop = { phase: "wait" as "wait" | "fall" | "glow", time: 0, wait: 2.6, cell: [0, 0, 0] as Vec3 };

  let rims: Mesh | null = null;
  let walls: Mesh | null = null;
  let floors: Mesh | null = null;
  let honeyMesh: Mesh | null = null;
  let specks: WebGLVertexArrayObject | null = null;
  let cells: WebGLBuffer | null = null;
  let cellCount = 0;

  const flies = createFlies(gl, programs.fly, programs.image, () => projection);
  const rimColor = linear("#0d0a0a");
  const wallColor = linear("#0a0707");
  const rimEdge = linear("#ff3a1e").map((value) => value * 0.5) as Vec3;
  const speckColor = linear("#ff7a4c");

  let stopped = false;
  let running = false;
  let onScreen = true;
  let frame = 0;
  let timer = 0;
  let last = 0;
  let elapsed = 0;

  /** Every comb part reads the same list of cells. */
  function combMesh(shape: Shape) {
    const mesh = createMesh(gl, shape);
    gl.bindVertexArray(mesh.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, cells);
    for (const [location, size, offset] of [
      [SLOT.cellPosition, 3, 0],
      [SLOT.cellNormal, 3, 12],
      [SLOT.cellInfo, 2, 24],
    ]) {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 32, offset);
      gl.vertexAttribDivisor(location, 1);
    }
    gl.bindVertexArray(null);
    return mesh;
  }

  function layOut() {
    const { width, height } = hero.getBoundingClientRect();
    const space = measureSlot(slot, hero);
    if (!space || !width || !height) return;

    density = Math.min(Math.max(window.devicePixelRatio || 1, 1), maxDensity);
    const pixelWidth = Math.round(width * density);
    const pixelHeight = Math.round(height * density);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    gl.viewport(0, 0, pixelWidth, pixelHeight);
    projection = perspective(CAMERA_FOV, width / height, 1, 60);

    const box = hero.getBoundingClientRect();
    stage.left = box.left;
    stage.top = box.top + window.scrollY;
    stage.width = width;
    stage.height = height;

    const fitted = fitHive(width, height, space);
    reach = fitted.reach;
    fit = fitted;
    placeHive();

    if (fitted.halfWidth !== halfWidth) {
      halfWidth = fitted.halfWidth;
      hive.uSide = combFlatten(halfWidth) / (2 * DOME);
      hive.uWide = Math.min(1, Math.max(0.7, halfWidth / 7));
      const list = combCells(halfWidth);
      cellList = list;
      cellCount = list.length;
      cells ??= gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, cells);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array(list.flatMap((c) => [c.x, c.y, c.z, ...c.normal, c.depth, c.distance])),
        gl.STATIC_DRAW
      );
    }

    flies.setArea(
      { width: (VIEW_HEIGHT * width) / height, height: VIEW_HEIGHT, floor: space.middle - space.height / 2 },
      !animate
    );
  }

  /**
   * Puts the comb and the honey in place. As the hero scrolls away, both tip
   * back together and sink a little, so the honey stays on the comb.
   */
  function placeHive() {
    const tip = away * 0.32;
    const position = (x: number): Vec3 => [x, fit.y - away * 0.9, -CAMERA_Z - away * 2.5];
    combView = place(position(0), [TILT + tip, 0, 0], fit.scale);
    honeyView = place(position(HONEY_X * fit.scale), [tip, 0, 0], fit.scale);
  }

  function drawCombPart(mesh: Mesh | null, part: keyof typeof COMB_PARTS) {
    if (!mesh) return;
    programs.comb.use({
      ...COMB_PARTS[part],
      uProjection: projection,
      uModelView: combView,
      uTime: hive.uTime,
      uGlow: hive.uGlow,
      uGrow: hive.uGrow,
      uSoak: hive.uSoak,
      uColor: part === "wall" ? wallColor : rimColor,
      uEdge: rimEdge,
      uPointer: [pointer.x, pointer.y, animate ? pointer.strength : 0],
      uAspect: stage.width / stage.height,
      uSplash: drop.cell,
      uSplashAge: animate && drop.phase === "glow" ? drop.time : -1,
      uIntro: animate ? elapsed : 99,
    });
    gl.bindVertexArray(mesh.vao);
    gl.drawElementsInstanced(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0, cellCount);
  }

  function draw() {
    gl.depthMask(true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);

    // Solid parts. Walls are seen from both sides.
    gl.disable(gl.BLEND);
    gl.enable(gl.CULL_FACE);
    drawCombPart(rims, "rim");
    flies.drawBodies();
    gl.disable(gl.CULL_FACE);
    drawCombPart(walls, "wall");

    // Then see-through parts: glowing floors, specks, logos, honey and wings.
    gl.enable(gl.BLEND);
    gl.enable(gl.CULL_FACE);
    gl.depthMask(false);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    drawCombPart(floors, "floor");

    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (animate && specks) {
      programs.speck.use({
        uProjection: projection,
        uTime: elapsed,
        uDensity: density,
        uCamera: CAMERA_Z,
        uColor: speckColor,
      });
      gl.bindVertexArray(specks);
      gl.drawArrays(gl.POINTS, 0, SPECKS);
    }

    if (animate && drop.phase === "fall") drawDrop();

    gl.depthMask(true);
    flies.drawLogos();

    // Nothing to draw before the stream appears or after it has soaked in.
    const pour = hive.uTime % POUR;
    if (honeyMesh && pour > 0.15 && pour < 19) {
      programs.honey.use({ ...hive, uProjection: projection, uModelView: honeyView });
      gl.bindVertexArray(honeyMesh.vao);
      gl.drawElements(gl.TRIANGLES, honeyMesh.count, gl.UNSIGNED_SHORT, 0);
    }

    gl.depthMask(false);
    gl.disable(gl.CULL_FACE);
    flies.drawWings();
    gl.bindVertexArray(null);
  }

  /** Where the falling drop is now, in view space. */
  function drawDrop() {
    const progress = Math.min(1, drop.time / DROP_FALL);
    const target = apply(combView, drop.cell);
    // Falls straight down the screen, speeding up.
    const height = DROP_HEIGHT * fit.scale * (1 - progress * progress);
    const position: Vec3 = [target[0], target[1] + height, target[2]];
    const depth = -position[2];
    const pixelsPerUnit = (stage.height / 2 / Math.tan((CAMERA_FOV * Math.PI) / 360)) * density;
    programs.drop.use({
      uProjection: projection,
      uDrop: position,
      uSize: Math.max(4, (0.34 * fit.scale * pixelsPerUnit) / depth) * 1.25,
      uStretch: 0.12 + progress * 0.3,
      // Fades in from off the top, and slips into the cell at the end.
      uOpacity: Math.min(1, drop.time / 0.15) * (1 - Math.max(0, (progress - 0.9) / 0.1) * 0.6),
    });
    gl.bindVertexArray(null);
    gl.drawArrays(gl.POINTS, 0, 1);
  }

  /** A visible cell, away from the honey and the comb's ragged edge. */
  function pickCell(): Vec3 | null {
    const open = cellList.filter(
      (cell) =>
        Math.abs(cell.x) < halfWidth * 0.72 &&
        Math.abs(cell.x - HONEY_X) > 1.9 &&
        cell.z > -1.2 &&
        cell.z < 2.4
    );
    if (open.length === 0) return null;
    const cell = open[Math.floor(Math.random() * open.length)];
    return [cell.x, cell.y, cell.z];
  }

  function stepDrop(delta: number) {
    drop.time += delta;
    if (drop.phase === "wait" && drop.time > drop.wait) {
      const cell = pickCell();
      drop.time = 0;
      if (cell) {
        drop.cell = cell;
        drop.phase = "fall";
      }
    } else if (drop.phase === "fall" && drop.time >= DROP_FALL) {
      drop.phase = "glow";
      drop.time = 0;
    } else if (drop.phase === "glow" && drop.time >= DROP_GLOW) {
      drop.phase = "wait";
      drop.time = 0;
      drop.wait = 1.2 + Math.random() * 2.4;
    }
  }

  /** Eases the cursor's strength, and follows the page's scroll. */
  function stepInput(delta: number, now: number) {
    if (pointer.until && now > pointer.until) {
      pointer.until = 0;
      pointer.target = 0;
    }
    pointer.strength += (pointer.target - pointer.strength) * (1 - Math.exp(-delta * 7));
    flies.setCursor(pointer.x, pointer.y, pointer.strength);

    const next = Math.min(1, Math.max(0, (window.scrollY - stage.top) / (stage.height * 0.8)));
    if (Math.abs(next - away) > 0.0005) {
      away = next;
      placeHive();
    }
    flies.setScatter(away);
  }

  function drawStill() {
    setHiveTime(STILL, reach);
    flies.update(null, 0);
    draw();
  }

  /* ---- Lowers the resolution, once, if it runs below 50 frames a second ---- */
  let slowCheckStart = 0;
  let slowCheckFrames = 0;
  function checkSpeed(now: number) {
    if (maxDensity === 1) return;
    if (!slowCheckStart || now - last > 250) {
      slowCheckStart = now;
      slowCheckFrames = 0;
      return;
    }
    slowCheckFrames++;
    const seconds = (now - slowCheckStart) / 1000;
    if (seconds < 2.5) return;
    if (slowCheckFrames / seconds < 50) {
      maxDensity = 1;
      layOut();
    }
    slowCheckStart = 0;
  }

  function tick(now: number) {
    if (!running) return;
    frame = requestAnimationFrame(tick);
    checkSpeed(now);
    // After a pause, carry on from where it stopped, without a jump.
    const delta = Math.min((now - last) / 1000, 0.1);
    last = now;
    elapsed += delta;
    stepInput(delta, now);
    stepDrop(delta);
    setHiveTime(HEAD_START + elapsed, reach);
    flies.update(elapsed, Math.min(delta, 0.05));
    draw();
  }

  let ready = false;
  function update() {
    const shouldRun = ready && animate && onScreen && !stopped;
    if (shouldRun === running) return;
    running = shouldRun;
    cancelAnimationFrame(frame);
    if (!running) return;
    last = performance.now();
    slowCheckStart = 0;
    frame = requestAnimationFrame(tick);
  }

  /** One small step at a time, so start-up never holds up the page. */
  function* startUp() {
    layOut();
    if (!cells) return;
    const turnUp = -Math.PI / 2;
    rims = combMesh(torus(0.5, 0.072, 10, 6).rotateX(turnUp));
    walls = combMesh(cylinder(0.5, 0.5, 1, 6, true).rotateY(Math.PI / 6));
    floors = combMesh(disc(0.45, 6).rotateX(turnUp));
    yield;

    const compact = hero.clientWidth / hero.clientHeight < 8 / VIEW_HEIGHT;
    honeyMesh = createMesh(gl, buildGrid(compact ? 112 : 168, compact ? 48 : 72));
    if (animate) {
      const spread = () => (Math.random() - 0.5) * 2;
      const points = Array.from({ length: SPECKS }, () => [spread() * 7, spread() * 4, spread() * 2]).flat();
      specks = createMesh(gl, { positions: points, index: [] }).vao;
    }
    yield;

    while (flies.buildNext()) yield;
    yield;

    while (!isBuilt(gl, allPrograms)) yield;
  }

  const steps = startUp();
  function nextStep() {
    if (stopped) return;
    if (!steps.next().done) {
      timer = window.setTimeout(nextStep, 16);
      return;
    }
    const works = cells && allPrograms.every(({ handle }) => gl.getProgramParameter(handle, gl.LINK_STATUS));
    if (!works || gl.isContextLost()) {
      stop();
      onLost();
      return;
    }
    ready = true;
    if (animate) {
      setHiveTime(HEAD_START, reach);
      flies.update(0, 0);
      draw();
    } else {
      drawStill();
    }
    update();
    onReady();
  }
  timer = window.setTimeout(nextStep, 0);

  const resize = new ResizeObserver(() => {
    if (!ready || stopped) return;
    layOut();
    // A wider screen may need more flies.
    while (flies.buildNext());
    // Resizing clears the canvas, so redraw straight away.
    if (animate) draw();
    else drawStill();
  });
  resize.observe(hero);
  resize.observe(slot);

  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    update();
  });
  visibility.observe(canvas);

  /* ---- The cursor and taps. The canvas ignores the pointer; the hero listens. ---- */
  function aim(event: PointerEvent) {
    pointer.x = ((event.clientX - stage.left) / stage.width) * 2 - 1;
    pointer.y = 1 - ((event.pageY - stage.top) / stage.height) * 2;
  }
  const move = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    aim(event);
    pointer.target = 1;
    pointer.until = 0;
  };
  const leave = () => {
    pointer.target = 0;
  };
  // On touch screens a tap lights the comb and scatters the flies for a moment.
  const tap = (event: PointerEvent) => {
    if (event.pointerType !== "touch") return;
    aim(event);
    pointer.target = 1;
    pointer.until = performance.now() + 1100;
  };
  if (animate) {
    hero.addEventListener("pointermove", move as EventListener, { passive: true });
    hero.addEventListener("pointerleave", leave, { passive: true });
    hero.addEventListener("pointerdown", tap as EventListener, { passive: true });
  }

  // The graphics card can reset at any time.
  const lost = (event: Event) => {
    event.preventDefault();
    if (stopped) return;
    stop();
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  function stop() {
    stopped = true;
    window.clearTimeout(timer);
    update();
    resize.disconnect();
    visibility.disconnect();
    hero.removeEventListener("pointermove", move as EventListener);
    hero.removeEventListener("pointerleave", leave);
    hero.removeEventListener("pointerdown", tap as EventListener);
  }

  return () => {
    stop();
    canvas.removeEventListener("webglcontextlost", lost);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
