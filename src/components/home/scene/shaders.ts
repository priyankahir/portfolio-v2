import { HONEY_X, TOUCH } from "@/components/home/comb-layout";
import { SLOT } from "@/components/home/scene/gl";
import { SPINE_GLSL } from "@/components/home/scene/hive";

/*
 * All of the scene's shaders. They calculate in linear light, and `toScreen`
 * turns the result into screen colours.
 */

const TO_SCREEN = /* glsl */ `
out vec4 outColor;
vec3 toScreen(vec3 c) {
  return mix(pow(c, vec3(0.41666)) * 1.055 - 0.055, c * 12.92, vec3(lessThanEqual(c, vec3(0.0031308))));
}`;

/**
 * Soft studio light, without any real lights: a key light from the upper
 * left, one small highlight, and a faint light along the edges. Nothing is
 * reflected, because mirror-like reflections made everything look like gold.
 */
const STUDIO = /* glsl */ `
in vec3 vNormal;
in vec3 vView;
float rim;
float highlight;
float soft;

void light(vec3 normal, float focus) {
  vec3 viewDir = normalize(vView);
  vec3 keyLight = normalize(vec3(-0.45, 0.75, 0.5));
  rim = 1.0 - abs(dot(normal, viewDir));
  highlight = pow(max(0.0, dot(normal, normalize(keyLight + viewDir))), focus);
  soft = 0.5 + 0.5 * dot(normal, keyLight);
}

vec3 satin(vec3 color, float shine, vec3 edge) {
  return color * (0.3 + 1.1 * soft * soft) + vec3(1.0, 0.95, 0.9) * highlight * shine + edge * rim * rim * rim;
}`;

const CAMERA = /* glsl */ `
uniform mat4 uModelView;
uniform mat4 uProjection;`;

/* ---- The comb: rims, walls and glowing floors share one program ---- */

/** Which part to draw, how much to stretch it to the cell's depth, and how far down it sits. */
export const COMB_PARTS = {
  rim: { uPart: 0, uStretch: 0, uSink: 0 },
  wall: { uPart: 1, uStretch: 1, uSink: 0.5 },
  floor: { uPart: 2, uStretch: 0, uSink: 0.85 },
};

export const COMB_VERTEX = /* glsl */ `
layout(location = ${SLOT.position}) in vec3 aPosition;
layout(location = ${SLOT.normal}) in vec3 aNormal;
layout(location = ${SLOT.cellPosition}) in vec3 aCell;
layout(location = ${SLOT.cellNormal}) in vec3 aFacing;
// The cell's depth, and its distance from the honey.
layout(location = ${SLOT.cellInfo}) in vec2 aInfo;
${CAMERA}
uniform float uTime, uGlow, uGrow, uSoak, uStretch, uSink;
// The cursor on screen (x, y) and how strongly it shows (z).
uniform vec3 uPointer;
uniform float uAspect;
// The cell a honey drop landed in, and seconds since it landed (below 0: none).
uniform vec3 uSplash;
uniform float uSplashAge;
// Seconds since the scene appeared: a wave runs out from the centre once.
uniform float uIntro;
out vec3 vNormal;
out vec3 vView;
out float vHeat;
out float vDepth;
out float vFill;
// Warm amber light from the cursor, the wake-up wave and a landing drop.
out float vWarm;

void main() {
  // The wave through the comb. Matches combWave in comb-layout.ts.
  float wave = max(0.0, sin(aInfo.y * 1.35 - uTime * 1.5));

  // Cells near the cursor glow and lift a little.
  vec4 centre = uProjection * uModelView * vec4(aCell, 1.0);
  vec2 offset = centre.xy / centre.w - uPointer.xy;
  offset.x *= uAspect;
  float near = exp(-dot(offset, offset) * 42.0) * uPointer.z;

  // A landed drop fills its cell, and a ring of light spreads from it.
  float landed = distance(aCell, uSplash);
  float age = uSplashAge;
  float live = step(0.0, age);
  float ring = live * exp(-pow((landed - age * 2.4) * 2.2, 2.0)) * (1.0 - smoothstep(0.25, 1.5, age)) * step(0.05, landed);
  vFill = live * (1.0 - step(0.05, landed)) * smoothstep(0.0, 0.2, age) * (1.0 - smoothstep(1.4, 3.0, age));

  // The wake-up wave when the scene first appears.
  float intro = exp(-pow(aInfo.y - (uIntro * 7.5 - 1.0), 2.0) * 0.9) * (1.0 - smoothstep(1.4, 2.4, uIntro));

  vHeat = pow(wave, 5.0) * uGlow + near * 0.45 + ring * 0.35 + intro * 0.45;
  vWarm = near + ring * 0.6 + intro * 0.6;
  vDepth = 0.5 - aPosition.y;
  // Cells barely rise while honey is on them, so they never poke through it.
  float covered = uGrow * (1.0 - uSoak)
    * (1.0 - smoothstep(0.8, 1.7, abs(aCell.x - ${HONEY_X.toFixed(3)})))
    * smoothstep(-1.6, -0.7, aCell.z - ${TOUCH.toFixed(3)});
  float lift = wave * wave * mix(0.3, 0.04, uGrow * (1.0 - uSoak))
    + (near * 0.16 + ring * 0.08 + intro * 0.28) * (1.0 - covered);

  // Stands the cell up along the direction it faces.
  vec3 n = aFacing;
  mat3 stand = mat3(
    1.0 - n.x * n.x / (1.0 + n.y), -n.x, -n.x * n.z / (1.0 + n.y),
    n,
    -n.x * n.z / (1.0 + n.y), -n.z, 1.0 - n.z * n.z / (1.0 + n.y)
  );
  vec3 local = vec3(aPosition.x, aPosition.y * mix(1.0, aInfo.x, uStretch) - aInfo.x * uSink + lift, aPosition.z);
  vec4 view = uModelView * vec4(aCell + stand * local, 1.0);
  vNormal = mat3(uModelView) * (stand * aNormal);
  vView = -view.xyz;
  gl_Position = uProjection * view;
}`;

export const COMB_FRAGMENT = /* glsl */ `
uniform float uPart;
uniform vec3 uColor;
uniform vec3 uEdge;
in float vHeat;
in float vDepth;
in float vFill;
in float vWarm;
${STUDIO}
${TO_SCREEN}

void main() {
  if (uPart > 1.5) {
    // Red light, or warm amber honey in a cell a drop has filled.
    vec3 floorLight = vec3(1.0, 0.055, 0.014) * (0.075 + vHeat * 0.8);
    outColor = vec4(toScreen(floorLight + vec3(1.0, 0.34, 0.05) * (vFill * 1.15 + vWarm * 0.55)), 1.0);
    return;
  }
  bool wall = uPart > 0.5;
  // Walls are seen from both sides.
  light(normalize(vNormal) * (wall && !gl_FrontFacing ? -1.0 : 1.0), 36.0);
  vec3 color = wall ? satin(uColor, 0.0, vec3(0.0)) : satin(uColor, 0.3, uEdge);
  // Light from the floor spills up the inside of each cell.
  if (wall) color += vec3(0.9, 0.05, 0.014) * vDepth * vDepth * (0.2 + vHeat * 0.9) + vec3(0.9, 0.3, 0.04) * vDepth * (vFill * 0.55 + vWarm * 0.4);
  // Rims catch a little of the warm light.
  else color += vec3(1.0, 0.36, 0.08) * vWarm * 0.1;
  outColor = vec4(toScreen(color), 1.0);
}`;

/* ---- The honey ----
 * A flat grid, wrapped into a tube around the spine in hive.ts: a thin
 * stream that swells into a heavy body on the comb, then narrows over the
 * front edge into a single rounded drop. Only where the tube starts, ends
 * and swells changes over time. The shader measures its own slope, so the
 * light moves across it.
 */

export const HONEY_VERTEX = /* glsl */ `
layout(location = ${SLOT.position}) in vec3 aPosition;
${CAMERA}
out vec3 vNormal;
out vec3 vView;
uniform float uTime, uGrow, uTop, uFront, uBead, uSide, uWide;
out float vFlow;
// Where a point is around the tube, then how far it is past the comb's edge
// and from the tip. Reflections use these, so they never break up.
out vec2 vAround;
out vec2 vEnds;
float flowAt;

const float QUARTER = 1.5707963;
${SPINE_GLSL}

// Thin stream, then the body on the comb, then the hanging drop.
float profile(float u, float stream, float body, float drop) {
  float swell = smoothstep(-2.4, 1.5, u);
  float size = mix(stream, body, swell * sqrt(swell));
  return mix(size, drop, smoothstep(LIP - 2.1, LIP + 1.3, u));
}

vec3 honeyAt(vec2 p) {
  float bodyWidth = 0.3 + 1.3 * uGrow * uWide;
  float dropWidth = 0.22 + 0.34 * uGrow * uWide;
  float cap = clamp(profile(uFront, 0.2, bodyWidth, dropWidth), 0.18, 0.95);
  float end = uFront - cap;

  // The last quarter of the grid is a true rounded end.
  float u;
  float ending = 1.0;
  if (p.y < 0.75) {
    u = mix(uTop, end, 1.0 - pow(1.0 - p.y / 0.75, 1.8));
  } else {
    float turn = (p.y - 0.75) * 4.0 * QUARTER;
    u = end + cap * sin(turn);
    ending = cos(turn);
  }
  flowAt = u;

  float begin = clamp((u - uTop) / 1.5, 0.0, 1.0);
  float bead = (u - end) / (cap * 1.15);
  float size = ending * sqrt(begin * (2.0 - begin)) * (1.0 + uBead * exp(-bead * bead));
  float across = profile(u, 0.2, bodyWidth, dropWidth) * size * (1.0 + 0.035 * sin(u * 1.9 - uTime * 0.9));
  float thick = profile(u, 0.2, 0.18 + 0.5 * uGrow, 0.2 + 0.3 * uGrow) * size;

  float angle = p.x * 4.0 * QUARTER;
  vec2 ring = vec2(cos(angle), sin(angle));
  // It leans to one side on the comb, and lies flat against it.
  float onComb = smoothstep(SURFACE * 0.4, SURFACE + 0.4, u) * (1.0 - smoothstep(LIP - 0.2, LIP + 0.6, u));
  float lean = smoothstep(-0.6, 1.4, u) * (1.0 - smoothstep(LIP - 1.4, LIP + 0.5, u)) * uGrow;
  float x = ring.x * across * (1.0 + 0.28 * lean * ring.x);
  float rise = ring.y * thick * (ring.y < 0.0 ? mix(1.0, 0.15, onComb) : 1.0) - uSide * x * x * onComb;

  float sway = min(1.0, max(0.0, -u - 0.8) * 0.25) * 0.06;
  vec3 s = spineAt(u);
  return vec3(
    x + sin(u * 1.1 + uTime * 1.6) * sway,
    s.y + cos(s.z) * rise,
    s.x + sin(s.z) * rise
  );
}

void main() {
  vec3 honeyPoint = honeyAt(aPosition.xy);
  vFlow = flowAt;
  vAround = vec2(cos(aPosition.x * 4.0 * QUARTER), sin(aPosition.x * 4.0 * QUARTER));
  vEnds = vec2(flowAt - LIP, uFront - flowAt);
  float stepV = aPosition.y > 0.99 ? -0.003 : 0.003;
  vec3 slopeU = honeyAt(aPosition.xy + vec2(0.004, 0.0)) - honeyPoint;
  vec3 slopeV = (honeyAt(aPosition.xy + vec2(0.0, stepV)) - honeyPoint) * sign(stepV);
  vec3 honeyNormal = cross(slopeU, slopeV);
  float tipAngle = spineAt(uFront).z;
  vec3 objectNormal = aPosition.y > 0.998 || dot(honeyNormal, honeyNormal) < 1e-14
    ? vec3(0.0, -sin(tipAngle), cos(tipAngle))
    : normalize(honeyNormal);
  vec4 view = uModelView * vec4(honeyPoint, 1.0);
  vNormal = mat3(uModelView) * objectNormal;
  vView = -view.xyz;
  gl_Position = uProjection * view;
}`;

export const HONEY_FRAGMENT = /* glsl */ `
uniform float uSoak;
in float vFlow;
in vec2 vAround;
in vec2 vEnds;

// A soft streak of light running down the front of the tube.
float streak(float centre, float width) {
  float away = (vAround.x - centre) / width;
  return exp(-away * away) * smoothstep(0.0, 0.3, vAround.y);
}
${STUDIO}
${TO_SCREEN}

void main() {
  vec3 normal = normalize(vNormal);
  light(normal, 24.0);
  float inStream = 1.0 - smoothstep(-2.6, 0.4, vFlow);
  // One long reflection down the left of the neck, then the drop, with a
  // fainter one on the right of the drop. All of them fade out at both ends.
  float neck = smoothstep(-1.5, -0.2, vFlow) * (1.0 - smoothstep(0.5, 2.0, vFlow));
  float drop = smoothstep(-0.5, 0.5, vEnds.x) * smoothstep(0.35, 1.0, vEnds.y);
  float shine = streak(-0.6, 0.085) * (0.75 * neck + 0.85 * drop) + streak(0.66, 0.05) * 0.4 * drop;
  // Dark, clear honey. Its edges catch the light, and it glows low on the
  // side facing away from the light, where real honey lets light through.
  float through = pow(max(0.0, dot(normal, normalize(vec3(0.55, -0.6, 0.5)))), 4.0);
  vec3 glaze = vec3(0.01, 0.003, 0.002) + vec3(0.17, 0.018, 0.005) * through;
  glaze += mix(vec3(0.95, 0.2, 0.055), vec3(1.0, 0.5, 0.26), rim * rim) * mix(pow(rim, 4.0) * 1.15, pow(rim, 2.4) * 0.65, inStream);
  glaze += vec3(1.0, 0.86, 0.74) * (shine * 0.8 + highlight * 0.1 * (1.0 - inStream));
  // Very clear over the headline, deeper where it's thick.
  float body = mix(0.66, 0.1, inStream);
  float alpha = clamp(mix(body, 0.95, pow(rim, mix(3.0, 2.0, inStream))) + shine * 0.8, 0.0, 1.0) * (1.0 - uSoak);
  outColor = vec4(toScreen(glaze), alpha);
}`;

/* ---- The flies: bodies, then logos and wings ---- */

export const FLY_VERTEX = /* glsl */ `
layout(location = ${SLOT.position}) in vec3 aPosition;
layout(location = ${SLOT.normal}) in vec3 aNormal;
layout(location = ${SLOT.color}) in vec4 aColor;
${CAMERA}
out vec3 vNormal;
out vec3 vView;
out vec4 vColor;

void main() {
  vec4 view = uModelView * vec4(aPosition, 1.0);
  vNormal = mat3(uModelView) * aNormal;
  vView = -view.xyz;
  vColor = aColor;
  gl_Position = uProjection * view;
}`;

export const FLY_FRAGMENT = /* glsl */ `
uniform vec3 uEdge;
in vec4 vColor;
${STUDIO}
${TO_SCREEN}

void main() {
  light(normalize(vNormal), 30.0);
  // Lit parts get studio light. Glowing parts keep their plain colour.
  outColor = vec4(toScreen(vColor.a > 0.5 ? satin(vColor.rgb, 0.16, uEdge) : vColor.rgb), 1.0);
}`;

export const IMAGE_VERTEX = /* glsl */ `
layout(location = ${SLOT.position}) in vec3 aPosition;
layout(location = ${SLOT.uv}) in vec2 aUv;
${CAMERA}
out vec2 vUv;

void main() {
  vUv = aUv;
  gl_Position = uProjection * uModelView * vec4(aPosition, 1.0);
}`;

export const IMAGE_FRAGMENT = /* glsl */ `
uniform sampler2D uImage;
uniform float uOpacity;
in vec2 vUv;
${TO_SCREEN}

void main() {
  vec4 color = texture(uImage, vUv);
  outColor = vec4(toScreen(color.rgb), color.a * uOpacity);
}`;

/* ---- Specks of light drifting around the hero ---- */

export const SPECK_VERTEX = /* glsl */ `
layout(location = ${SLOT.position}) in vec3 aPosition;
uniform mat4 uProjection;
uniform float uTime, uDensity, uCamera;

void main() {
  vec3 p = aPosition;
  p.y += sin(uTime * 0.3 + p.x * 100.0) * 0.2;
  p.z += cos(uTime * 0.3 + p.x * 100.0) * 0.2;
  p.x += cos(uTime * 0.3 + p.x * 100.0) * 0.2;
  p.z -= uCamera;
  gl_Position = uProjection * vec4(p, 1.0);
  gl_PointSize = 60.0 * uDensity / -p.z;
}`;

export const SPECK_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
${TO_SCREEN}

void main() {
  float strength = 0.05 / distance(gl_PointCoord, vec2(0.5)) - 0.1;
  outColor = vec4(toScreen(uColor), clamp(strength * 0.6, 0.0, 1.0));
}`;

/* ---- A falling drop of honey: one round point, drawn where the CPU puts it ---- */

export const DROP_VERTEX = /* glsl */ `
uniform mat4 uProjection;
uniform vec3 uDrop;
uniform float uSize;

void main() {
  gl_Position = uProjection * vec4(uDrop, 1.0);
  gl_PointSize = uSize;
}`;

export const DROP_FRAGMENT = /* glsl */ `
uniform float uStretch, uOpacity;
${TO_SCREEN}

void main() {
  // A round drop, narrower while it falls fast.
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  p.x *= 1.0 + uStretch;
  p.y += 0.18 * uStretch * (1.0 - p.y);
  float d = length(p);
  if (d > 1.0) discard;
  float edge = smoothstep(1.0, 0.82, d);
  float rim = smoothstep(0.45, 1.0, d);
  vec3 color = mix(vec3(0.16, 0.025, 0.006), vec3(1.0, 0.42, 0.1), rim * 0.85);
  // One small highlight, upper left.
  color += vec3(1.0, 0.9, 0.78) * exp(-dot(p - vec2(-0.35, -0.38), p - vec2(-0.35, -0.38)) * 14.0) * 0.9;
  outColor = vec4(toScreen(color), edge * mix(0.75, 1.0, rim) * uOpacity);
}`;
