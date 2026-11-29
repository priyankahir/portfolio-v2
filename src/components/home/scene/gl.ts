/*
 * The few WebGL2 helpers the hero needs.
 *
 * The scene used to run on three.js and React Three Fiber. Just starting
 * those libraries (874 KB) blocked a slow phone for about a second, and the
 * scene used very little of them.
 */

export type Gl = WebGL2RenderingContext;
export type Vec3 = [number, number, number];
export type Mat4 = Float32Array;

/** "#rrggbb" as linear light, which is what the shaders calculate in. */
export function linear(hex: string): Vec3 {
  const value = parseInt(hex.slice(1), 16);
  const channel = (shift: number) => {
    const c = ((value >> shift) & 255) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return [channel(16), channel(8), channel(0)];
}

/** Moves, turns (around X, then Y, then Z) and scales, in one matrix. */
export function place([x, y, z]: Vec3, [rx, ry, rz]: Vec3, scale: number): Mat4 {
  const a = Math.cos(rx);
  const b = Math.sin(rx);
  const c = Math.cos(ry);
  const d = Math.sin(ry);
  const e = Math.cos(rz);
  const f = Math.sin(rz);
  // prettier-ignore
  return new Float32Array([
    c * e * scale, (a * f + b * e * d) * scale, (b * f - a * e * d) * scale, 0,
    -c * f * scale, (a * e - b * f * d) * scale, (b * e + a * f * d) * scale, 0,
    d * scale, -b * c * scale, a * c * scale, 0,
    x, y, z, 1,
  ]);
}

export function multiply(a: Mat4, b: Mat4): Mat4 {
  const out = new Float32Array(16);
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 4; i++) out[column * 4 + row] += a[i * 4 + row] * b[column * 4 + i];
    }
  }
  return out;
}

export function perspective(fovDegrees: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1 / Math.tan((fovDegrees * Math.PI) / 360);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) / (near - far);
  out[11] = -1;
  out[14] = (2 * far * near) / (near - far);
  return out;
}

export type Uniforms = Record<string, number | Vec3 | Mat4>;

export interface Program {
  handle: WebGLProgram;
  /** Switches to this program and sets its values. */
  use: (values: Uniforms) => void;
}

/** Starts building a program. Check it with `isBuilt` before using it. */
export function startProgram(gl: Gl, vertex: string, fragment: string): Program {
  const handle = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) continue;
    gl.shaderSource(shader, `#version 300 es\nprecision highp float;\n${source}`);
    gl.compileShader(shader);
    gl.attachShader(handle, shader);
    // It's freed along with the program.
    gl.deleteShader(shader);
  }
  gl.linkProgram(handle);

  const locations = new Map<string, WebGLUniformLocation | null>();
  return {
    handle,
    use(values) {
      gl.useProgram(handle);
      for (const name in values) {
        if (!locations.has(name)) locations.set(name, gl.getUniformLocation(handle, name));
        const location = locations.get(name) ?? null;
        const value = values[name];
        if (typeof value === "number") gl.uniform1f(location, value);
        else if (value.length === 3) gl.uniform3fv(location, value);
        else gl.uniformMatrix4fv(location, false, value);
      }
    },
  };
}

/** Asks without waiting, where the browser supports that. */
export function isBuilt(gl: Gl, programs: Program[]): boolean {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  return (
    !parallel ||
    programs.every((program) => gl.getProgramParameter(program.handle, parallel.COMPLETION_STATUS_KHR))
  );
}

/** Where each kind of data goes. The shaders use the same numbers. */
export const SLOT = { position: 0, normal: 1, color: 2, uv: 3, cellPosition: 4, cellNormal: 5, cellInfo: 6 } as const;

export interface MeshData {
  positions: number[];
  normals?: number[];
  /** RGB, then 1 for lit or 0 for glowing. */
  colors?: number[];
  uvs?: number[];
  index: number[];
}

export interface Mesh {
  vao: WebGLVertexArrayObject;
  count: number;
}

function attribute(gl: Gl, slot: number, data: number[] | undefined, size: number) {
  if (!data) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(slot);
  gl.vertexAttribPointer(slot, size, gl.FLOAT, false, 0, 0);
}

export function createMesh(gl: Gl, { positions, normals, colors, uvs, index }: MeshData): Mesh {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  attribute(gl, SLOT.position, positions, 3);
  attribute(gl, SLOT.normal, normals, 3);
  attribute(gl, SLOT.color, colors, 4);
  attribute(gl, SLOT.uv, uvs, 2);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, count: index.length };
}

export function drawMesh(gl: Gl, mesh: Mesh) {
  gl.bindVertexArray(mesh.vao);
  gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
}

export function createTexture(gl: Gl, image: HTMLCanvasElement): WebGLTexture {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  // Keeps logos sharp when a fly turns away.
  const sharper = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  return texture;
}
