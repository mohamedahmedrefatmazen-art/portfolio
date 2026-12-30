import * as THREE from 'three';

// Procedural textures. Everything on the desk is generated in code, so there are no model or image files.

export function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function toTexture(canvas: HTMLCanvasElement, isColor = true): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  if (isColor) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Repeatable pseudo-random number between 0 and 1. */
export function hash(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Smooth value noise. */
function noise(x: number, y: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = x - i;
  const v = y - j;
  const a = u * u * (3 - 2 * u);
  const b = v * v * (3 - 2 * v);
  const top = hash(i, j) * (1 - a) + hash(i + 1, j) * a;
  const bottom = hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a;
  return top * (1 - b) + bottom * b;
}

type Rgb = [number, number, number];

function paintPixels(width: number, height: number, colorAt: (x: number, y: number) => Rgb): HTMLCanvasElement {
  const canvas = createCanvas(width, height);
  const context = canvas.getContext('2d')!;
  const image = context.createImageData(width, height);
  for (let y = 0, k = 0; y < height; y++) {
    for (let x = 0; x < width; x++, k += 4) {
      const [r, g, b] = colorAt(x, y);
      image.data[k] = r;
      image.data[k + 1] = g;
      image.data[k + 2] = b;
      image.data[k + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

const PLANK = 128;

function woodGrain(x: number, y: number): number {
  const plank = Math.floor(y / PLANK);
  const warp = noise(x * 0.004 + plank * 9, y * 0.012 + plank * 5) * 7;
  const rings = Math.abs(Math.sin((y * 0.05 + warp) * 2.1));
  const fibre = noise(x * 0.02, y * 0.9 + plank * 31);
  const value = 0.28 + 0.42 * rings * noise(x * 0.006 + plank, y * 0.03) + 0.3 * fibre;
  const joint = y % PLANK < 1.5 ? 0.45 : 1;
  return Math.max(0, Math.min(1, value)) * joint;
}

export function createWood(): { color: THREE.Texture; bump: THREE.Texture } {
  const color = toTexture(
    paintPixels(1024, 512, (x, y) => {
      const v = woodGrain(x, y);
      const tint = 0.88 + 0.24 * hash(Math.floor(y / PLANK), 3);
      return [(70 + 112 * v) * tint, (36 + 72 * v) * tint, (18 + 42 * v) * tint];
    }),
  );
  const bump = toTexture(
    paintPixels(1024, 512, (x, y) => {
      const v = woodGrain(x, y) * 255;
      return [v, v, v];
    }),
    false,
  );
  for (const texture of [color, bump]) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2.6, 1.15);
  }
  return { color, bump };
}

export function createPlasterBump(): THREE.Texture {
  const texture = toTexture(
    paintPixels(512, 512, (x, y) => {
      const v = (noise(x * 0.05, y * 0.05) * 0.5 + noise(x * 0.22, y * 0.22) * 0.3 + noise(x * 0.8, y * 0.8) * 0.2) * 255;
      return [v, v, v];
    }),
    false,
  );
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(7, 4);
  return texture;
}

export function createPageEdges(): THREE.Texture {
  return toTexture(
    paintPixels(8, 64, (_, y) => {
      const v = 205 + hash(y, 1) * 40;
      return [v, v * 0.96, v * 0.86];
    }),
  );
}

/** Blurred dark spot placed under objects so they sit on the desk. */
export function createContactShadow(): THREE.Texture {
  const canvas = createCanvas(128, 128);
  const context = canvas.getContext('2d')!;
  const gradient = context.createRadialGradient(64, 64, 8, 64, 64, 64);
  gradient.addColorStop(0, '#000');
  gradient.addColorStop(0.5, '#0008');
  gradient.addColorStop(1, '#0000');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return toTexture(canvas);
}
