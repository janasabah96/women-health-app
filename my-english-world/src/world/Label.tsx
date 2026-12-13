import { useEffect, useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';

/** A small always-facing text label drawn to a canvas (no DOM per label). */
export function TextLabel({ text, position, scale = 0.55 }: { text: string; position: [number, number, number]; scale?: number }) {
  const { tex, aspect } = useMemo(() => {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d')!;
    const font = "700 56px Fredoka, 'Baloo Bhaijaan 2', sans-serif";
    ctx.font = font;
    const w = Math.ceil(ctx.measureText(text).width) + 48;
    c.width = w;
    c.height = 84;
    ctx.font = font;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    const r = 30;
    ctx.beginPath();
    ctx.roundRect(2, 2, w - 4, 80, r);
    ctx.fill();
    ctx.fillStyle = '#3b2f4a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, 46);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return { tex: t, aspect: w / 84 };
  }, [text]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <sprite position={position} scale={[scale * aspect, scale, 1]} renderOrder={10}>
      <spriteMaterial map={tex} depthTest={false} transparent />
    </sprite>
  );
}
