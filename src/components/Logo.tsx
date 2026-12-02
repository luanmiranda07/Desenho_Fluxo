import { useEffect, useState } from 'react';
import logoUrl from '../assets/logo-caique-castro.webp';

/**
 * O logotipo recebido tem fundo branco. Para exibi-lo sobre o cabeçalho escuro,
 * convertemos o branco em transparência e recortamos apenas o monograma "CC".
 * (Quando houver a versão oficial com fundo transparente, basta trocar o arquivo.)
 */
let cached: Promise<string> | null = null;

function processLogo(): Promise<string> {
  cached ??= new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const W = img.naturalWidth;
      const H = img.naturalHeight;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return reject(new Error('canvas'));
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, W, H);
      const px = data.data;
      // "cor para transparência" a partir do branco
      for (let i = 0; i < px.length; i += 4) {
        const r = px[i], g = px[i + 1], b = px[i + 2];
        const a = 1 - Math.min(r, g, b) / 255;
        if (a <= 0.02) {
          px[i + 3] = 0;
          continue;
        }
        px[i] = Math.round((r - 255 * (1 - a)) / a);
        px[i + 1] = Math.round((g - 255 * (1 - a)) / a);
        px[i + 2] = Math.round((b - 255 * (1 - a)) / a);
        px[i + 3] = Math.round(a * 255 * (px[i + 3] / 255));
      }
      ctx.putImageData(data, 0, 0);

      // recorta o monograma (região esquerda do logotipo)
      const limitX = Math.round(W * 0.39);
      let minX = W, minY = H, maxX = 0, maxY = 0;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < limitX; x++) {
          if (px[(y * W + x) * 4 + 3] > 40) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX <= minX) return resolve(canvas.toDataURL('image/png'));
      const out = document.createElement('canvas');
      out.width = maxX - minX + 1;
      out.height = maxY - minY + 1;
      out.getContext('2d')!.drawImage(canvas, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
      resolve(out.toDataURL('image/png'));
    };
    img.onerror = reject;
    img.src = logoUrl;
  });
  return cached;
}

export default function Logo({ size = 34 }: { size?: number }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    processLogo().then(setSrc).catch(() => setSrc(null));
  }, []);
  return (
    <div className="lf-logo" style={{ height: size, width: size * 1.1 }}>
      {src && <img src={src} alt="Caíque Castro Sociedade de Advocacia" style={{ height: size }} />}
    </div>
  );
}
