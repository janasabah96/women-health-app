import { DataTexture, NearestFilter, RGBAFormat } from 'three';

/**
 * Soft cel shading for the hand-painted anime look: light falls in a few gentle bands instead
 * of a smooth plastic gradient. The lowest band stays bright so shadows look painted, never
 * muddy.
 */
function bands(levels: number[]) {
  const data = new Uint8Array(levels.length * 4);
  levels.forEach((l, i) => data.set([l, l, l, 255], i * 4));
  const t = new DataTexture(data, levels.length, 1, RGBAFormat);
  t.minFilter = NearestFilter;
  t.magFilter = NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

export const TOON = bands([150, 196, 232, 255]);
