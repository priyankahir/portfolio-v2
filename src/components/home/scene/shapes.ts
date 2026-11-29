import type { MeshData, Vec3 } from "@/components/home/scene/gl";

const TURN = Math.PI * 2;

/** A simple 3D shape that can be stretched, turned, moved and coloured. */
export class Shape {
  positions: number[] = [];
  normals: number[] = [];
  uvs: number[] = [];
  index: number[] = [];

  add(position: Vec3, normal: Vec3, uv: [number, number] = [0, 0]) {
    this.positions.push(...position);
    this.normals.push(...normal);
    this.uvs.push(...uv);
  }

  /**
   * Two triangles for each square of a grid of points. `flip` turns them to
   * face the other way, and `cross` splits each square along its other
   * diagonal, which changes how light blends across it.
   */
  grid(rows: number, columns: number, flip = false, cross = false) {
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const a = row * (columns + 1) + column;
        const b = a + columns + 1;
        const square = cross ? [a, a + 1, b, a + 1, b + 1, b] : [a, a + 1, b + 1, a, b + 1, b];
        this.index.push(...(flip ? square.reverse() : square));
      }
    }
    return this;
  }

  private each(list: number[], change: (x: number, y: number, z: number) => Vec3) {
    for (let i = 0; i < list.length; i += 3) {
      [list[i], list[i + 1], list[i + 2]] = change(list[i], list[i + 1], list[i + 2]);
    }
  }

  private turn(change: (x: number, y: number, z: number) => Vec3) {
    this.each(this.positions, change);
    this.each(this.normals, change);
    return this;
  }

  scale(sx: number, sy: number, sz: number) {
    this.each(this.positions, (x, y, z) => [x * sx, y * sy, z * sz]);
    this.each(this.normals, (x, y, z) => {
      const length = Math.hypot(x / sx, y / sy, z / sz) || 1;
      return [x / sx / length, y / sy / length, z / sz / length];
    });
    return this;
  }

  translate(tx: number, ty: number, tz: number) {
    this.each(this.positions, (x, y, z) => [x + tx, y + ty, z + tz]);
    return this;
  }

  rotateX(angle: number) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return this.turn((x, y, z) => [x, y * c - z * s, y * s + z * c]);
  }

  rotateY(angle: number) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return this.turn((x, y, z) => [x * c + z * s, y, z * c - x * s]);
  }

  rotateZ(angle: number) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return this.turn((x, y, z) => [x * c - y * s, x * s + y * c, z]);
  }

  /** Turns the shape so that its "up" points along a unit vector. */
  pointAlong([a, b, c]: Vec3) {
    if (b < -0.9999) return this.rotateX(Math.PI);
    const k = 1 / (1 + b);
    return this.turn((x, y, z) => [
      (1 - a * a * k) * x + a * y - a * c * k * z,
      -a * x + b * y - c * z,
      -a * c * k * x + c * y + (1 - c * c * k) * z,
    ]);
  }
}

export function sphere(radius: number, around: number, down: number) {
  const shape = new Shape();
  for (let row = 0; row <= down; row++) {
    const v = (row / down) * Math.PI;
    for (let column = 0; column <= around; column++) {
      const u = (column / around) * TURN;
      const normal: Vec3 = [-Math.cos(u) * Math.sin(v), Math.cos(v), Math.sin(u) * Math.sin(v)];
      shape.add([normal[0] * radius, normal[1] * radius, normal[2] * radius], normal);
    }
  }
  return shape.grid(down, around, true);
}

/** A ring in the XY plane. */
export function torus(radius: number, tube: number, aroundTube: number, aroundRing: number) {
  const shape = new Shape();
  for (let row = 0; row <= aroundTube; row++) {
    const v = (row / aroundTube) * TURN;
    for (let column = 0; column <= aroundRing; column++) {
      const u = (column / aroundRing) * TURN;
      const normal: Vec3 = [Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)];
      shape.add([radius * Math.cos(u) + tube * normal[0], radius * Math.sin(u) + tube * normal[1], tube * normal[2]], normal);
    }
  }
  return shape.grid(aroundTube, aroundRing);
}

export function cylinder(top: number, bottom: number, height: number, around: number, open = false) {
  const shape = new Shape();
  const slope = (bottom - top) / height;
  const length = Math.hypot(1, slope);
  for (const [radius, y] of [
    [top, height / 2],
    [bottom, -height / 2],
  ]) {
    for (let column = 0; column <= around; column++) {
      const angle = (column / around) * TURN;
      const x = Math.sin(angle);
      const z = Math.cos(angle);
      shape.add([radius * x, y, radius * z], [x / length, slope / length, z / length]);
    }
  }
  shape.grid(1, around, true);
  if (open) return shape;

  for (const [radius, side] of [
    [top, 1],
    [bottom, -1],
  ]) {
    const centre = shape.positions.length / 3;
    shape.add([0, (side * height) / 2, 0], [0, side, 0]);
    for (let column = 0; column <= around; column++) {
      const angle = (column / around) * TURN;
      shape.add([radius * Math.sin(angle), (side * height) / 2, radius * Math.cos(angle)], [0, side, 0]);
    }
    for (let column = 1; column <= around; column++) {
      const edge = centre + column;
      shape.index.push(...(side > 0 ? [edge, edge + 1, centre] : [edge + 1, edge, centre]));
    }
  }
  return shape;
}

/** A flat disc facing +Z. */
export function disc(radius: number, around: number) {
  const shape = new Shape();
  shape.add([0, 0, 0], [0, 0, 1], [0.5, 0.5]);
  for (let i = 0; i <= around; i++) {
    const x = Math.cos((i / around) * TURN);
    const y = Math.sin((i / around) * TURN);
    shape.add([x * radius, y * radius, 0], [0, 0, 1], [(x + 1) / 2, (y + 1) / 2]);
    if (i > 0) shape.index.push(i, i + 1, 0);
  }
  return shape;
}

/** Spins an outline of [radius, height] points around the Y axis. */
export function lathe(outline: [number, number][], around: number) {
  const shape = new Shape();
  const slopes = outline.slice(1).map(([x, y], i) => [y - outline[i][1], -(x - outline[i][0])]);
  const facing = outline.map((_, i) => {
    const before = slopes[i - 1] ?? slopes[i];
    const after = slopes[i] ?? slopes[i - 1];
    const x = before[0] + after[0];
    const y = before[1] + after[1];
    const length = Math.hypot(x, y) || 1;
    return [x / length, y / length];
  });
  for (let column = 0; column <= around; column++) {
    const s = Math.sin((column / around) * TURN);
    const c = Math.cos((column / around) * TURN);
    outline.forEach(([radius, y], i) => {
      shape.add([radius * s, y, radius * c], [facing[i][0] * s, facing[i][1], facing[i][0] * c]);
    });
  }
  return shape.grid(around, outline.length - 1, true, true);
}

/** Joins shapes into one mesh. Each has a colour, and is either lit or glows. */
export function merge(parts: { shape: Shape; color: Vec3; lit: boolean }[]): MeshData {
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const index: number[] = [];
  for (const { shape, color, lit } of parts) {
    const offset = positions.length / 3;
    for (const value of shape.positions) positions.push(value);
    for (const value of shape.normals) normals.push(value);
    for (let i = 0; i < shape.positions.length; i += 3) colors.push(...color, lit ? 1 : 0);
    for (const value of shape.index) index.push(value + offset);
  }
  return { positions, normals, colors, index };
}
