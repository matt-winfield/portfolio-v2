import type { Offset } from "./parallax";

/** How far the nearest and furthest pixels move at full offset, as a fraction of the photo's width */
const STRENGTH = 0.026;
/** Zooms in slightly, so shifted pixels never come from outside the photo */
const ZOOM = 1.06;
/** The depth (0 far, 1 near) that stays still; nearer pixels move one way, further ones the other */
const FOCUS = 0.5;

const vertexShader = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = (aPosition + 1.0) / 2.0;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

/** How many depth layers each pixel steps through to find what it shows */
const STEPS = 32;

/**
 * Parallax occlusion mapping. Each pixel looks for the nearest point in the photo that the offset
 * moves onto it: it steps from the nearest depth to the furthest, and stops at the first layer where
 * the photo is at least that near. So near things (the face) cover far ones, and the background
 * behind an edge stretches slightly instead of copying the edge, which a single lookup would do.
 */
const fragmentShader = `
precision mediump float;
uniform sampler2D uImage;
uniform sampler2D uDepth;
uniform vec2 uOffset;
varying vec2 vUv;

vec2 sourceAt(vec2 uv, float depth) {
  return uv + uOffset * (depth - ${FOCUS.toFixed(2)});
}

void main() {
  vec2 uv = (vUv - 0.5) / ${ZOOM.toFixed(2)} + 0.5;
  float step = 1.0 / ${STEPS.toFixed(1)};
  float previousLayer = 1.0;
  float previousGap = texture2D(uDepth, sourceAt(uv, 1.0)).r - 1.0;
  vec2 source = sourceAt(uv, 0.0);
  for (int i = 1; i <= ${STEPS}; i++) {
    float layer = 1.0 - float(i) * step;
    float gap = texture2D(uDepth, sourceAt(uv, layer)).r - layer;
    if (previousGap >= 0.0) {
      source = sourceAt(uv, previousLayer);
      break;
    }
    if (gap >= 0.0) {
      // Between the last layer in front of the photo and the first behind it: interpolate
      float t = gap / (gap - previousGap);
      source = sourceAt(uv, mix(layer, previousLayer, t));
      break;
    }
    previousLayer = layer;
    previousGap = gap;
  }
  gl_FragColor = texture2D(uImage, source);
}`;

export interface DepthRenderer {
  render(offset: Offset): void;
  resize(width: number, height: number): void;
  destroy(): void;
}

/**
 * Draws `image` onto `canvas`, shifting each pixel by its depth in `depthMap` (white = near) as the
 * offset changes: a 2.5D parallax effect. Returns null if WebGL isn't available.
 */
export function createDepthRenderer(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  depthMap: HTMLImageElement,
): DepthRenderer | null {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
  });
  if (!gl) return null;

  const program = createProgram(gl);
  if (!program) return null;
  gl.useProgram(program);

  // One triangle that covers the whole canvas
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const imageTexture = createTexture(gl, 0, image);
  const depthTexture = createTexture(gl, 1, depthMap);
  gl.uniform1i(gl.getUniformLocation(program, "uImage"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "uDepth"), 1);
  const offsetLocation = gl.getUniformLocation(program, "uOffset");

  return {
    render({ x, y }) {
      // Texture coordinates run bottom to top, so y is flipped
      gl.uniform2f(offsetLocation, x * STRENGTH, -y * STRENGTH);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    resize(width, height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    },
    destroy() {
      gl.deleteTexture(imageTexture);
      gl.deleteTexture(depthTexture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      // The context itself is kept: losing it would stop a later renderer on this canvas starting
      // (when reduced motion is turned off again), and the browser frees it with the canvas
    },
  };
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexShader);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentShader);
  if (!program || !vertex || !fragment) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

/** A texture for a non-power-of-two image, which WebGL 1 only allows clamped and without mipmaps. */
function createTexture(
  gl: WebGLRenderingContext,
  unit: number,
  source: HTMLImageElement,
): WebGLTexture | null {
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  return texture;
}
