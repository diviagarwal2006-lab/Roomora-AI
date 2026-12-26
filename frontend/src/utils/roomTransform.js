/**
 * Roomora AI — Dynamic Spatial Image Transformation Engine
 * Repaints room wall surfaces and transforms lighting atmospheres
 * directly on user-uploaded room photos according to natural language instructions.
 */

// Color palettes for interior room recoloring
const COLOR_MAP = {
  sage: { h: 125, s: 0.32, l: 0.55, r: 139, g: 168, b: 136 },
  green: { h: 120, s: 0.35, l: 0.52, r: 125, g: 165, b: 122 },
  olive: { h: 90, s: 0.28, l: 0.48, r: 140, g: 155, b: 110 },
  blue: { h: 210, s: 0.40, l: 0.65, r: 156, g: 188, b: 224 },
  sky: { h: 205, s: 0.45, l: 0.70, r: 162, g: 200, b: 232 },
  navy: { h: 220, s: 0.45, l: 0.30, r: 45, g: 65, b: 110 },
  terracotta: { h: 18, s: 0.50, l: 0.55, r: 196, g: 122, b: 85 },
  orange: { h: 25, s: 0.48, l: 0.58, r: 210, g: 135, b: 90 },
  charcoal: { h: 215, s: 0.15, l: 0.26, r: 52, g: 58, b: 68 },
  dark: { h: 220, s: 0.18, l: 0.22, r: 42, g: 46, b: 54 },
  gray: { h: 210, s: 0.08, l: 0.55, r: 135, g: 140, b: 145 },
  white: { h: 40, s: 0.12, l: 0.92, r: 242, g: 239, b: 233 },
  cream: { h: 42, s: 0.25, l: 0.88, r: 245, g: 238, b: 218 },
  beige: { h: 38, s: 0.28, l: 0.78, r: 225, g: 212, b: 188 },
  pink: { h: 350, s: 0.35, l: 0.72, r: 228, g: 175, b: 182 },
  rose: { h: 345, s: 0.40, l: 0.68, r: 218, g: 155, b: 168 },
  yellow: { h: 48, s: 0.55, l: 0.75, r: 240, g: 220, b: 140 },
};

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
        break;
      case g:
        h = ((b - r) / d + 2) * 60;
        break;
      case b:
        h = ((r - g) / d + 4) * 60;
        break;
      default:
        break;
    }
  }
  return [h, s, l];
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h / 360 + 1 / 3);
    g = hue2rgb(p, q, h / 360);
    b = hue2rgb(p, q, h / 360 - 1 / 3);
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

/**
 * Extracts target wall color and lighting tone from natural language instruction
 */
export function parseStyleIntent(instruction = '', modifications = null) {
  const text = (instruction + ' ' + (modifications?.summary || '')).toLowerCase();

  // 1. Detect Wall Color
  let targetColor = null;
  if (text.includes('sage')) targetColor = COLOR_MAP.sage;
  else if (text.includes('green') || text.includes('botanical')) targetColor = COLOR_MAP.green;
  else if (text.includes('sky blue') || text.includes('light blue')) targetColor = COLOR_MAP.sky;
  else if (text.includes('blue') || text.includes('navy')) targetColor = COLOR_MAP.blue;
  else if (text.includes('terracotta') || text.includes('clay')) targetColor = COLOR_MAP.terracotta;
  else if (text.includes('orange') || text.includes('rust')) targetColor = COLOR_MAP.orange;
  else if (text.includes('charcoal') || text.includes('dark') || text.includes('noir')) targetColor = COLOR_MAP.charcoal;
  else if (text.includes('cream') || text.includes('warm white')) targetColor = COLOR_MAP.cream;
  else if (text.includes('beige')) targetColor = COLOR_MAP.beige;
  else if (text.includes('pink') || text.includes('blush')) targetColor = COLOR_MAP.pink;
  else if (text.includes('yellow')) targetColor = COLOR_MAP.yellow;
  else if (modifications?.walls?.colorName) {
    const name = modifications.walls.colorName.toLowerCase();
    for (const [key, val] of Object.entries(COLOR_MAP)) {
      if (name.includes(key)) {
        targetColor = val;
        break;
      }
    }
  }

  // Fallback default: if no explicit color mentioned, soft sky blue or sage green
  if (!targetColor) {
    targetColor = COLOR_MAP.sage;
  }

  // 2. Detect Lighting Tone
  let warmLighting = true;
  if (text.includes('cool') || text.includes('daylight') || text.includes('neutral') || text.includes('white light')) {
    warmLighting = false;
  } else if (text.includes('warm') || text.includes('candle') || text.includes('ambient') || text.includes('cozy') || text.includes('fairy') || text.includes('evening')) {
    warmLighting = true;
  }

  return { targetColor, warmLighting };
}

/**
 * Transforms the user's actual room photo by recoloring wall surfaces
 * and adjusting lighting atmosphere while preserving architectural geometry,
 * furniture contours, and lighting gradients.
 */
export async function transformRoomImage(imageSource, instruction = '', modifications = null) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const { targetColor, warmLighting } = parseStyleIntent(instruction, modifications);

        // Target canvas resolution (scaled for high quality & performance)
        const maxSide = 1400;
        let width = img.width;
        let height = img.height;
        if (width > maxSide || height > maxSide) {
          if (width > height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(typeof imageSource === 'string' ? imageSource : URL.createObjectURL(imageSource));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;
        const totalPixels = width * height;

        // Pixel processing for wall surface detection & recoloring
        for (let i = 0; i < totalPixels; i++) {
          const idx = i * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];

          const [, s, l] = rgbToHsl(r, g, b);

          // Wall surface detection heuristic:
          // In real room photos, walls are surfaces with:
          // 1. Moderate-to-high lightness (not deep furniture shadows, not blown-out light bulbs): L between 0.28 and 0.94
          // 2. Low-to-moderate saturation (neutral walls: cream, white, beige, light gray): S < 0.45
          // 3. Avoid recoloring saturated furniture (e.g. green pinboard, red chairs, vivid bedding)
          const isNeutralSurface = s < 0.42 && l > 0.26 && l < 0.96;

          if (isNeutralSurface) {
            // Calculate confidence / blend weight:
            // Highest weight for low saturation neutral paint, tapering off near boundaries
            let wallWeight = 0;
            if (s < 0.30) {
              wallWeight = 1.0;
            } else {
              wallWeight = (0.42 - s) / 0.12;
            }

            // Also taper near extreme shadows or bright specular spots
            if (l < 0.35) {
              wallWeight *= (l - 0.26) / 0.09;
            } else if (l > 0.88) {
              wallWeight *= (0.96 - l) / 0.08;
            }

            wallWeight = Math.max(0, Math.min(0.88, wallWeight));

            if (wallWeight > 0.05) {
              // Blend target color with current luminance
              // Keep original lightness (preserves natural shading, shadow lines, light falloff)
              const newHue = targetColor.h;
              const newSat = targetColor.s * 0.95 + s * 0.05;
              const newLight = l * 0.98;

              const [newR, newG, newB] = hslToRgb(newHue, newSat, newLight);

              data[idx] = Math.round(r * (1 - wallWeight) + newR * wallWeight);
              data[idx + 1] = Math.round(g * (1 - wallWeight) + newG * wallWeight);
              data[idx + 2] = Math.round(b * (1 - wallWeight) + newB * wallWeight);
            }
          }

          // Lighting Atmosphere Enhancement pass
          if (warmLighting) {
            // Warm 2700K ambient glow: gentle boost to red/yellow midtones
            data[idx] = Math.min(255, Math.round(data[idx] * 1.05 + 5));
            data[idx + 1] = Math.min(255, Math.round(data[idx + 1] * 1.02 + 3));
            data[idx + 2] = Math.max(0, Math.round(data[idx + 2] * 0.96 - 2));
          } else {
            // Cool modern daylight
            data[idx] = Math.max(0, Math.round(data[idx] * 0.97));
            data[idx + 1] = Math.min(255, Math.round(data[idx + 1] * 1.01));
            data[idx + 2] = Math.min(255, Math.round(data[idx + 2] * 1.05 + 3));
          }
        }

        ctx.putImageData(imgData, 0, 0);

        // Subtle ambient radial glow overlay to simulate warm decorative lamps/lighting
        if (warmLighting) {
          const glowGrad = ctx.createRadialGradient(
            width * 0.65,
            height * 0.45,
            width * 0.08,
            width * 0.65,
            height * 0.45,
            width * 0.75
          );
          glowGrad.addColorStop(0, 'rgba(255, 215, 140, 0.12)');
          glowGrad.addColorStop(0.5, 'rgba(255, 190, 100, 0.06)');
          glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = glowGrad;
          ctx.fillRect(0, 0, width, height);
          ctx.restore();
        }

        const transformedDataUrl = canvas.toDataURL('image/jpeg', 0.92);
        resolve(transformedDataUrl);
      } catch (err) {
        console.error('Room transformation failed, falling back:', err);
        resolve(typeof imageSource === 'string' ? imageSource : URL.createObjectURL(imageSource));
      }
    };

    img.onerror = () => {
      resolve(typeof imageSource === 'string' ? imageSource : URL.createObjectURL(imageSource));
    };

    if (imageSource instanceof File || imageSource instanceof Blob) {
      img.src = URL.createObjectURL(imageSource);
    } else if (typeof imageSource === 'string') {
      img.src = imageSource;
    } else {
      reject(new Error('Invalid image source'));
    }
  });
}
