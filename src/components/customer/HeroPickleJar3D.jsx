import { useEffect, useRef } from 'react';
import chickenStickerSrc from '../../images/sticker of cheken.jpeg';
import beefStickerSrc from '../../images/sticker of beef.jpeg';
import fishStickerSrc from '../../images/sticker of fishpickle.jpeg';

const TWO_PI = Math.PI * 2;
const REDUCED_CYCLE_SECONDS = 6.5; // Hold cycle duration when prefers-reduced-motion is enabled
const TRANSITION_SECONDS = 0.25; // Brisk ~250ms seamless crossfade right after blank area finishes
// Variable angular velocity: unhurried ~0.37x pace over printed content, ~3x fast zip over blank spaces
const SLOW_LABEL_SPEED = 0.52; // ~0.37x of normal 4.5s speed (~30°/s) for effortless reading
const FAST_BACK_SPEED = 4.2; // ~3x faster than normal 4.5s speed (~240°/s) over empty areas
const PROFILE_BINS = 360;

/**
 * Builds a 360-bin [0..1] speed weight table indexed by jar rotation angle:
 * 1 = printed sticker content (slow reading pace), 0 = blank solid color (fast zip).
 */
function buildContentPresenceProfile(wrapCtx, wrapW, wrapH, startU, bgRgb) {
  const bins = new Float32Array(PROFILE_BINS);

  try {
    const data = wrapCtx.getImageData(0, 0, wrapW, wrapH).data;
    const yStart = Math.floor(wrapH * 0.12);
    const yEnd = Math.floor(wrapH * 0.84);
    const yStep = Math.max(1, Math.floor((yEnd - yStart) / 48));
    const [bgR, bgG, bgB] = bgRgb;

    // Step 1: Detect printed artwork per rotation degree bin along forward reading pass
    const rawHasContent = new Uint8Array(PROFILE_BINS);
    for (let deg = 0; deg < PROFILE_BINS; deg++) {
      const uFront = (((startU + deg / PROFILE_BINS) % 1) + 1) % 1;
      const x = Math.min(wrapW - 1, Math.max(0, Math.floor(uFront * wrapW)));

      let diffHits = 0;
      let samples = 0;
      for (let y = yStart; y < yEnd; y += yStep) {
        const i = (y * wrapW + x) * 4;
        const delta =
          Math.abs(data[i] - bgR) +
          Math.abs(data[i + 1] - bgG) +
          Math.abs(data[i + 2] - bgB);
        if (delta > 72) diffHits++;
        samples++;
      }
      if (samples > 0 && diffHits / samples > 0.035) {
        rawHasContent[deg] = 1;
      }
    }

    // Step 2: Dilate content regions slightly (±14°) so slowdown leads smoothly into text
    const dilateRadius = 14;
    for (let deg = 0; deg < PROFILE_BINS; deg++) {
      let active = 0;
      for (let d = -dilateRadius; d <= dilateRadius; d++) {
        const idx = (deg + d + PROFILE_BINS) % PROFILE_BINS;
        if (rawHasContent[idx]) {
          active = 1;
          break;
        }
      }
      bins[deg] = active;
    }

    // Step 3: Multi-pass circular box blur (~Gaussian easing) for fluid speed transitions
    const blurRadius = 14;
    let src = bins;
    let dst = new Float32Array(PROFILE_BINS);
    for (let pass = 0; pass < 3; pass++) {
      for (let deg = 0; deg < PROFILE_BINS; deg++) {
        let sum = 0;
        for (let d = -blurRadius; d <= blurRadius; d++) {
          sum += src[(deg + d + PROFILE_BINS) % PROFILE_BINS];
        }
        dst[deg] = sum / (blurRadius * 2 + 1);
      }
      const tmp = src;
      src = dst;
      dst = tmp;
    }
    return src;
  } catch {
    return null;
  }
}

// Exact cycle order requested: Chicken -> Beef -> Fish -> Chicken
const JAR_VARIANTS = [
  {
    id: 'chicken',
    alt: 'TALLOW Chicken Pickle 3D rotating glass jar',
    stickerSrc: chickenStickerSrc,
    uCenter: 0.46,
    fallbackBackColor: '#B80C0C',
    pickleColors: {
      deep: '#3B0D07',
      mid: '#6E1B0C',
      rich: '#9E2B11',
      oil: '#D4571C',
      chunkLight: '#C94E20',
      chunkDark: '#260804',
    },
  },
  {
    id: 'beef',
    alt: 'TALLOW Coconut Beef Pickle 3D rotating glass jar',
    stickerSrc: beefStickerSrc,
    uCenter: 0.45,
    fallbackBackColor: '#0A3B12',
    pickleColors: {
      deep: '#290B06',
      mid: '#57180C',
      rich: '#852710',
      oil: '#B84718',
      chunkLight: '#AD421C',
      chunkDark: '#1E0704',
    },
  },
  {
    id: 'fish',
    alt: 'TALLOW Fish Pickle 3D rotating glass jar',
    stickerSrc: fishStickerSrc,
    uCenter: 0.45,
    fallbackBackColor: '#5B0B13',
    pickleColors: {
      deep: '#350B08',
      mid: '#66180E',
      rich: '#962913',
      oil: '#CC511D',
      chunkLight: '#BF4A1F',
      chunkDark: '#220604',
    },
  },
];

// Matches static bottle photos (beef.jpeg / chicken.jpeg / Fish (toona).jpeg):
// label height ≈ 1.44 * bodyR, cylinder circumference = 2 * PI * bodyR
const LABEL_HEIGHT_RATIO = 1.44;
const CYLINDER_RATIO = TWO_PI / LABEL_HEIGHT_RATIO; // ~4.363 width:height

function isNearWhite(r, g, b) {
  return r > 234 && g > 234 && b > 234;
}

/**
 * Crops scanner/white borders, samples the true label edge color, and places the
 * sticker at its exact 1:1 unstretched aspect ratio onto a full 360° wrap canvas
 * so front logo, ingredients, and nutrition facts rotate without distortion.
 */
function prepareWrapTexture(img, fallbackBackColor) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) return null;

  const raw = document.createElement('canvas');
  raw.width = w;
  raw.height = h;
  const rawCtx = raw.getContext('2d', { willReadFrequently: true });
  rawCtx.drawImage(img, 0, 0);

  let left = 0;
  let right = w - 1;
  let top = 0;
  let bottom = h - 1;
  let backColor = fallbackBackColor;
  let bgRgb = [180, 16, 16];

  try {
    const data = rawCtx.getImageData(0, 0, w, h).data;
    const isColWhite = (x) => {
      let whiteCount = 0;
      const step = Math.max(1, Math.floor(h / 80));
      let samples = 0;
      for (let y = Math.floor(h * 0.14); y < Math.floor(h * 0.86); y += step) {
        const i = (y * w + x) * 4;
        if (isNearWhite(data[i], data[i + 1], data[i + 2])) whiteCount++;
        samples++;
      }
      return samples > 0 && whiteCount / samples > 0.8;
    };

    const isRowWhite = (y, xStart, xEnd) => {
      let whiteCount = 0;
      const step = Math.max(1, Math.floor((xEnd - xStart) / 100));
      let samples = 0;
      for (let x = xStart; x <= xEnd; x += step) {
        const i = (y * w + x) * 4;
        if (isNearWhite(data[i], data[i + 1], data[i + 2])) whiteCount++;
        samples++;
      }
      return samples > 0 && whiteCount / samples > 0.68;
    };

    const maxTrimX = Math.floor(w * 0.14);
    const maxTrimY = Math.floor(h * 0.14);

    while (left < maxTrimX && isColWhite(left)) left++;
    while (right > w - 1 - maxTrimX && isColWhite(right)) right--;
    while (top < maxTrimY && isRowWhite(top, left + 12, right - 12)) top++;
    while (bottom > h - 1 - maxTrimY && isRowWhite(bottom, left + 12, right - 12)) bottom--;

    // Clean inset to remove anti-aliased white border lines
    left = Math.min(w - 24, left + 5);
    right = Math.max(left + 24, right - 5);
    top = Math.min(h - 24, top + 6);
    bottom = Math.max(top + 24, bottom - 5);

    // Sample authentic background color from clean interior edge strip
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    let count = 0;
    const sampleX = Math.min(w - 1, left + 14);
    for (let y = top + 20; y < bottom - 20; y += 8) {
      const i = (y * w + sampleX) * 4;
      if (!isNearWhite(data[i], data[i + 1], data[i + 2])) {
        rSum += data[i];
        gSum += data[i + 1];
        bSum += data[i + 2];
        count++;
      }
    }
    if (count > 0) {
      const rAvg = Math.round(rSum / count);
      const gAvg = Math.round(gSum / count);
      const bAvg = Math.round(bSum / count);
      bgRgb = [rAvg, gAvg, bAvg];
      backColor = `rgb(${rAvg}, ${gAvg}, ${bAvg})`;
    }
  } catch {
    left = Math.floor(w * 0.05);
    right = Math.floor(w * 0.97);
    top = Math.floor(h * 0.05);
    bottom = Math.floor(h * 0.97);
  }

  const cropW = right - left + 1;
  const cropH = bottom - top + 1;
  const targetWrapW = Math.max(cropW, Math.round(cropH * CYLINDER_RATIO));

  const wrap = document.createElement('canvas');
  wrap.width = targetWrapW;
  wrap.height = cropH;
  const wrapCtx = wrap.getContext('2d');

  // Seamless matching background across the full 360° wrap
  wrapCtx.fillStyle = backColor;
  wrapCtx.fillRect(0, 0, targetWrapW, cropH);

  // Place unstretched cropped sticker centered in the 360° wrap texture
  const offsetX = Math.round((targetWrapW - cropW) * 0.5);
  wrapCtx.drawImage(raw, left, top, cropW, cropH, offsetX, 0, cropW, cropH);

  // Softly blend far-left and far-right sticker edges into backColor
  const blendW = 20;
  const leftBlend = wrapCtx.createLinearGradient(offsetX, 0, offsetX + blendW, 0);
  leftBlend.addColorStop(0, backColor);
  leftBlend.addColorStop(1, 'rgba(0, 0, 0, 0)');
  wrapCtx.fillStyle = leftBlend;
  wrapCtx.fillRect(offsetX, 0, blendW, cropH);

  const rightBlend = wrapCtx.createLinearGradient(offsetX + cropW - blendW, 0, offsetX + cropW, 0);
  rightBlend.addColorStop(0, 'rgba(0, 0, 0, 0)');
  rightBlend.addColorStop(1, backColor);
  wrapCtx.fillStyle = rightBlend;
  wrapCtx.fillRect(offsetX + cropW - blendW, 0, blendW, cropH);

  // Start facing printed sticker (Ingredients on left-front + TALLOW front logo prominent),
  // sweep through Logo -> Mascot -> Nutrition Facts -> Blank area, and switch immediately once blank ends.
  const startU = (offsetX + cropW * 0.28) / targetWrapW;
  const blankEndU = 1 + offsetX / targetWrapW;
  const endAngle = (blankEndU - startU) * TWO_PI;
  const backCenterAngle = (1 - startU) * TWO_PI;
  const backHalfAngle = ((targetWrapW - cropW) / targetWrapW) * Math.PI * 0.9;
  const contentProfile = buildContentPresenceProfile(
    wrapCtx,
    targetWrapW,
    cropH,
    startU,
    bgRgb
  );
  return {
    canvas: wrap,
    uCenter: startU,
    endAngle,
    backCenterAngle,
    backHalfAngle,
    contentProfile,
  };
}

function drawJarScene(
  ctx,
  width,
  height,
  wrapped,
  variant,
  angle,
  prevWrapped = null,
  prevVariant = null,
  prevAngle = 0,
  fadeAlpha = 1
) {
  ctx.clearRect(0, 0, width, height);

  // Exact wide-mouth Kerala pickle jar geometry matching beef.jpeg / chicken.jpeg / Fish (toona).jpeg
  const cx = width * 0.5;
  const bodyR = Math.min(width * 0.305, height * 0.275);
  const lidR = bodyR * 0.9; // Wide glossy black cap (~90% of jar width)
  const ellipseH = bodyR * 0.095;

  const lidTopY = height * 0.085;
  const lidH = bodyR * 0.31; // Squat sturdy cap matching product photos
  const lidBottomY = lidTopY + lidH;

  const neckBottomY = lidBottomY + bodyR * 0.1; // Short clear glass neck collar
  const shoulderBottomY = neckBottomY + bodyR * 0.27; // Rounded glass shoulder
  const labelTopY = shoulderBottomY + bodyR * 0.13; // Visible packed pickle above label
  const labelH = bodyR * LABEL_HEIGHT_RATIO; // ~1.44 * R (~46% of jar height)
  const labelBottomY = labelTopY + labelH;
  const bodyBottomY = labelBottomY + bodyR * 0.42; // Visible packed pickle below label
  const baseBottomY = bodyBottomY + bodyR * 0.15;

  // 1. Soft studio contact shadow underneath jar base
  ctx.save();
  const shadowGrad = ctx.createRadialGradient(
    cx,
    baseBottomY + ellipseH * 0.55,
    bodyR * 0.18,
    cx,
    baseBottomY + ellipseH * 0.55,
    bodyR * 1.15
  );
  shadowGrad.addColorStop(0, 'rgba(28, 27, 24, 0.24)');
  shadowGrad.addColorStop(0.55, 'rgba(28, 27, 24, 0.09)');
  shadowGrad.addColorStop(1, 'rgba(28, 27, 24, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(
    cx,
    baseBottomY + ellipseH * 0.58,
    bodyR * 1.14,
    ellipseH * 1.65,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.restore();

  // Glass silhouette path (wide neck -> short rounded shoulder -> cylindrical belly -> rounded heel)
  const traceGlassBody = () => {
    const neckR = lidR * 0.91;
    ctx.beginPath();
    ctx.moveTo(cx - neckR, lidBottomY);
    ctx.lineTo(cx - neckR, neckBottomY);
    ctx.bezierCurveTo(
      cx - neckR,
      neckBottomY + bodyR * 0.08,
      cx - bodyR,
      shoulderBottomY - bodyR * 0.19,
      cx - bodyR,
      shoulderBottomY
    );
    ctx.lineTo(cx - bodyR, bodyBottomY);
    ctx.bezierCurveTo(
      cx - bodyR,
      baseBottomY - bodyR * 0.02,
      cx - bodyR * 0.85,
      baseBottomY + ellipseH * 0.55,
      cx - bodyR * 0.65,
      baseBottomY + ellipseH * 0.82
    );
    ctx.quadraticCurveTo(
      cx,
      baseBottomY + ellipseH * 1.25,
      cx + bodyR * 0.65,
      baseBottomY + ellipseH * 0.82
    );
    ctx.bezierCurveTo(
      cx + bodyR * 0.85,
      baseBottomY + ellipseH * 0.55,
      cx + bodyR,
      baseBottomY - bodyR * 0.02,
      cx + bodyR,
      bodyBottomY
    );
    ctx.lineTo(cx + bodyR, shoulderBottomY);
    ctx.bezierCurveTo(
      cx + bodyR,
      shoulderBottomY - bodyR * 0.19,
      cx + neckR,
      neckBottomY + bodyR * 0.08,
      cx + neckR,
      neckBottomY
    );
    ctx.lineTo(cx + neckR, lidBottomY);
    ctx.closePath();
  };

  // 2. Interior pickle & glass shading
  ctx.save();
  traceGlassBody();
  ctx.clip();

  const { deep, mid, rich, oil, chunkLight, chunkDark } = variant.pickleColors;
  const fillGrad = ctx.createLinearGradient(cx - bodyR, 0, cx + bodyR, 0);
  fillGrad.addColorStop(0, deep);
  fillGrad.addColorStop(0.22, mid);
  fillGrad.addColorStop(0.46, rich);
  fillGrad.addColorStop(0.76, mid);
  fillGrad.addColorStop(1, deep);
  ctx.fillStyle = fillGrad;
  ctx.fillRect(cx - bodyR, lidBottomY, bodyR * 2, baseBottomY + ellipseH * 1.4 - lidBottomY);

  // Rich golden-red spiced masala oil & chunks rotating inside upper shoulder & lower base
  for (let i = 0; i < 46; i++) {
    const phi = i * 0.57 - angle;
    const sinP = Math.sin(phi);
    const cosP = Math.cos(phi);
    if (cosP <= 0.05) continue;

    const isUpper = i % 2 === 0;
    const bandTop = isUpper ? neckBottomY + 2 : labelBottomY + 4;
    const bandSpan = isUpper ? labelTopY - neckBottomY - 4 : bodyBottomY - labelBottomY + 8;
    const sy = bandTop + ((i * 23) % Math.max(12, Math.round(bandSpan)));
    const maxW = sy < shoulderBottomY ? bodyR * 0.8 : bodyR * 0.9;
    const sx = cx + sinP * maxW;

    const rx = (5 + (i % 6) * 2.1) * Math.max(0.32, cosP);
    const ry = 3.2 + (i % 4) * 1.4;

    ctx.fillStyle = i % 5 === 0 ? oil : i % 3 === 0 ? chunkLight : chunkDark;
    ctx.globalAlpha = (i % 5 === 0 ? 0.48 : 0.62) * cosP;
    ctx.beginPath();
    ctx.ellipse(sx, sy, rx, ry, ((i % 7) - 3) * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Subtle horizontal glass thread bead right under lid in neck collar
  ctx.strokeStyle = 'rgba(255, 224, 178, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - lidR * 0.91, lidBottomY + (neckBottomY - lidBottomY) * 0.58);
  ctx.quadraticCurveTo(
    cx,
    lidBottomY + (neckBottomY - lidBottomY) * 0.9,
    cx + lidR * 0.91,
    lidBottomY + (neckBottomY - lidBottomY) * 0.58
  );
  ctx.stroke();

  // 3. Full 360° wrapped cylindrical sticker label (1:1 aspect ratio + smooth flavor crossfade)
  if (wrapped?.canvas) {
    const texCanvas = wrapped.canvas;
    const texW = texCanvas.width;
    const texH = texCanvas.height;
    const uCenter = wrapped.uCenter ?? variant.uCenter;

    const hasPrevFade = Boolean(prevWrapped?.canvas && prevVariant && fadeAlpha < 1);
    const prevCanvas = hasPrevFade ? prevWrapped.canvas : null;
    const prevW = prevCanvas ? prevCanvas.width : 0;
    const prevH = prevCanvas ? prevCanvas.height : 0;
    const prevUCenter = hasPrevFade ? prevWrapped.uCenter ?? prevVariant.uCenter : 0;

    const totalCols = Math.round(bodyR * 2);
    const xStart = Math.round(cx - bodyR);

    for (let col = 0; col <= totalCols; col++) {
      const dx = xStart + col;
      const nx = Math.max(-0.998, Math.min(0.998, (dx - cx) / bodyR));
      const theta = Math.asin(nx);
      const z = Math.cos(theta);

      // Gentle cylindrical perspective bow across belly
      const curveY = ellipseH * z * 0.9;
      const dy = labelTopY + curveY;

      if (prevCanvas) {
        const prevStartU = prevWrapped.uCenter ?? prevVariant.uCenter;
        const prevURaw = prevStartU + (theta + prevAngle) / TWO_PI;
        const prevU = ((prevURaw % 1) + 1) % 1;
        const prevSx = Math.min(prevW - 1.5, Math.max(0, prevU * prevW));
        ctx.globalAlpha = 1;
        ctx.drawImage(prevCanvas, prevSx, 0, 1.5, prevH, dx, dy, 1.6, labelH);
        ctx.globalAlpha = fadeAlpha;
      }

      const uRaw = uCenter + (theta + angle) / TWO_PI;
      const u = ((uRaw % 1) + 1) % 1;
      const sx = Math.min(texW - 1.5, Math.max(0, u * texW));

      ctx.drawImage(texCanvas, sx, 0, 1.5, texH, dx, dy, 1.6, labelH);
      ctx.globalAlpha = 1;

      // Natural cylindrical shading so label curves visibly around the jar
      const light = Math.max(0.38, 0.62 + 0.38 * z - 0.12 * nx);
      const shadeAlpha = Math.max(0, 1 - light);
      if (shadeAlpha > 0.01) {
        ctx.fillStyle = `rgba(12, 11, 10, ${shadeAlpha.toFixed(3)})`;
        ctx.fillRect(dx, dy, 1.6, labelH);
      }
    }
  }

  // Thick refractive clear glass base punt matching product photos
  const glassBaseGrad = ctx.createLinearGradient(0, bodyBottomY - 4, 0, baseBottomY + ellipseH);
  glassBaseGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  glassBaseGrad.addColorStop(0.45, 'rgba(255, 248, 232, 0.28)');
  glassBaseGrad.addColorStop(0.78, 'rgba(235, 218, 186, 0.45)');
  glassBaseGrad.addColorStop(1, 'rgba(255, 255, 255, 0.18)');
  ctx.fillStyle = glassBaseGrad;
  ctx.fillRect(cx - bodyR, bodyBottomY - 4, bodyR * 2, baseBottomY + ellipseH * 1.4 - bodyBottomY + 4);

  // Curved glass rim refraction on left & right walls
  const edgeGlassGrad = ctx.createLinearGradient(cx - bodyR, 0, cx + bodyR, 0);
  edgeGlassGrad.addColorStop(0, 'rgba(255, 250, 240, 0.42)');
  edgeGlassGrad.addColorStop(0.055, 'rgba(255, 250, 240, 0.1)');
  edgeGlassGrad.addColorStop(0.14, 'rgba(0, 0, 0, 0)');
  edgeGlassGrad.addColorStop(0.86, 'rgba(0, 0, 0, 0)');
  edgeGlassGrad.addColorStop(0.945, 'rgba(255, 250, 240, 0.08)');
  edgeGlassGrad.addColorStop(1, 'rgba(255, 250, 240, 0.36)');
  ctx.fillStyle = edgeGlassGrad;
  ctx.fillRect(cx - bodyR, lidBottomY, bodyR * 2, baseBottomY + ellipseH * 1.4 - lidBottomY);

  // Crisp studio softbox highlight curving down upper shoulder & jar front-left
  const specGrad = ctx.createLinearGradient(cx - bodyR * 0.56, 0, cx - bodyR * 0.26, 0);
  specGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  specGrad.addColorStop(0.35, 'rgba(255, 255, 255, 0.24)');
  specGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.1)');
  specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = specGrad;
  ctx.fillRect(cx - bodyR * 0.58, neckBottomY, bodyR * 0.34, baseBottomY - neckBottomY);

  // Bright shoulder glass catchlight arc (left shoulder)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.lineWidth = Math.max(2, bodyR * 0.032);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - bodyR * 0.72, shoulderBottomY - bodyR * 0.03);
  ctx.quadraticCurveTo(
    cx - bodyR * 0.55,
    neckBottomY + bodyR * 0.12,
    cx - bodyR * 0.24,
    neckBottomY + bodyR * 0.1
  );
  ctx.stroke();

  // Secondary subtle right rim highlight
  const rimSpecGrad = ctx.createLinearGradient(cx + bodyR * 0.64, 0, cx + bodyR * 0.88, 0);
  rimSpecGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  rimSpecGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.15)');
  rimSpecGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = rimSpecGrad;
  ctx.fillRect(cx + bodyR * 0.62, neckBottomY, bodyR * 0.28, baseBottomY - neckBottomY);

  // Neck shadow cast underneath black cap
  const neckShadowGrad = ctx.createLinearGradient(0, lidBottomY, 0, neckBottomY + 6);
  neckShadowGrad.addColorStop(0, 'rgba(14, 13, 12, 0.58)');
  neckShadowGrad.addColorStop(1, 'rgba(14, 13, 12, 0)');
  ctx.fillStyle = neckShadowGrad;
  ctx.fillRect(cx - lidR, lidBottomY, lidR * 2, neckBottomY - lidBottomY + 10);

  ctx.restore();

  // Subtle clean glass edge contour
  ctx.save();
  traceGlassBody();
  ctx.strokeStyle = 'rgba(28, 27, 24, 0.16)';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();

  // 4. Wide Glossy Black Screw Cap matching product photos
  const lidEllipseH = lidR * 0.085;
  const lidCornerR = Math.max(4, lidH * 0.22);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - lidR, lidTopY + lidCornerR);
  ctx.quadraticCurveTo(cx - lidR, lidTopY, cx - lidR + lidCornerR, lidTopY);
  ctx.lineTo(cx + lidR - lidCornerR, lidTopY);
  ctx.quadraticCurveTo(cx + lidR, lidTopY, cx + lidR, lidTopY + lidCornerR);
  ctx.lineTo(cx + lidR, lidBottomY - 2);
  ctx.quadraticCurveTo(cx, lidBottomY + lidEllipseH * 0.95, cx - lidR, lidBottomY - 2);
  ctx.closePath();

  // Rich glossy black metal gradient with studio specular bands
  const lidGrad = ctx.createLinearGradient(cx - lidR, 0, cx + lidR, 0);
  lidGrad.addColorStop(0, '#0D0D0D');
  lidGrad.addColorStop(0.11, '#262626');
  lidGrad.addColorStop(0.24, '#525252');
  lidGrad.addColorStop(0.32, '#1A1A1A');
  lidGrad.addColorStop(0.54, '#0C0C0C');
  lidGrad.addColorStop(0.8, '#1E1E1E');
  lidGrad.addColorStop(0.9, '#3A3A3A');
  lidGrad.addColorStop(1, '#0B0B0B');
  ctx.fillStyle = lidGrad;
  ctx.fill();
  ctx.clip();

  // Crisp glossy horizontal bevel sheen along top shoulder of black cap
  const capTopSheen = ctx.createLinearGradient(0, lidTopY, 0, lidTopY + lidH * 0.35);
  capTopSheen.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
  capTopSheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.08)');
  capTopSheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = capTopSheen;
  ctx.fillRect(cx - lidR, lidTopY, lidR * 2, lidH * 0.35);

  // Sharp vertical lacquer highlight on left-front of cap
  const capGloss = ctx.createLinearGradient(cx - lidR * 0.56, 0, cx - lidR * 0.38, 0);
  capGloss.addColorStop(0, 'rgba(255, 255, 255, 0)');
  capGloss.addColorStop(0.5, 'rgba(255, 255, 255, 0.35)');
  capGloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = capGloss;
  ctx.fillRect(cx - lidR * 0.58, lidTopY, lidR * 0.22, lidH + lidEllipseH);

  // Bottom metallic lip bead
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - lidR, lidBottomY - 3);
  ctx.quadraticCurveTo(cx, lidBottomY + lidEllipseH * 0.9, cx + lidR, lidBottomY - 3);
  ctx.stroke();
  ctx.restore();
}

export default function HeroPickleJar3D() {
  const canvasRef = useRef(null);
  const texturesRef = useRef({});
  const sizeRef = useRef({ width: 420, height: 420, dpr: 1 });
  const variantIdxRef = useRef(0);
  const prevVariantIdxRef = useRef(null);
  const fadeProgressRef = useRef(1);
  const angleRef = useRef(0);
  const prevAngleRef = useRef(0);

  // Preload and prepare all 3 sticker wrap textures once
  useEffect(() => {
    let mounted = true;
    JAR_VARIANTS.forEach((variant) => {
      if (texturesRef.current[variant.id]) return;
      const img = new Image();
      img.onload = () => {
        if (!mounted) return;
        const prepared = prepareWrapTexture(img, variant.fallbackBackColor);
        if (prepared) {
          texturesRef.current[variant.id] = prepared;
        }
      };
      img.src = variant.stickerSrc;
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Track container dimensions & HiDPI scaling cleanly
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.parentElement) return undefined;

    const updateSize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(260, Math.round(rect.width));
      const height = Math.max(260, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      sizeRef.current = { width, height, dpr };
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(canvas.parentElement);
    window.addEventListener('resize', updateSize, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  // 60fps smooth variable-speed spin: slow over sticker, fast over blank back gap -> Chicken -> Beef -> Fish -> Chicken
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotionQuery =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    let rafId = 0;
    let prevTime = performance.now();
    let reducedElapsed = 0;
    let currentSpeed = SLOW_LABEL_SPEED;

    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      const prefersReduced = Boolean(reducedMotionQuery?.matches);
      const currentVariant = JAR_VARIANTS[variantIdxRef.current];
      const wrapped = texturesRef.current[currentVariant.id] || null;

      if (prefersReduced) {
        angleRef.current = 0;
        reducedElapsed += dt;
        if (reducedElapsed >= REDUCED_CYCLE_SECONDS) {
          reducedElapsed -= REDUCED_CYCLE_SECONDS;
          prevVariantIdxRef.current = variantIdxRef.current;
          variantIdxRef.current = (variantIdxRef.current + 1) % JAR_VARIANTS.length;
          fadeProgressRef.current = 0;
        }
      } else {
        let contentPresence;
        const profile = wrapped?.contentProfile;
        if (profile) {
          const degFloat = (((angleRef.current / TWO_PI) * PROFILE_BINS) % PROFILE_BINS + PROFILE_BINS) % PROFILE_BINS;
          const idx0 = Math.floor(degFloat);
          const idx1 = (idx0 + 1) % PROFILE_BINS;
          const frac = degFloat - idx0;
          contentPresence = profile[idx0] * (1 - frac) + profile[idx1] * frac;
        } else {
          const backCenterAngle = wrapped?.backCenterAngle ?? Math.PI * 1.15;
          const backHalfAngle = wrapped?.backHalfAngle ?? 1.1;
          const distToBack = Math.abs(
            Math.atan2(
              Math.sin(angleRef.current - backCenterAngle),
              Math.cos(angleRef.current - backCenterAngle)
            )
          );
          const backFactor =
            distToBack < backHalfAngle
              ? 0.5 * (1 + Math.cos((Math.PI * distToBack) / backHalfAngle))
              : 0;
          contentPresence = 1 - backFactor;
        }

        const targetSpeed =
          FAST_BACK_SPEED - (FAST_BACK_SPEED - SLOW_LABEL_SPEED) * contentPresence;

        // Smooth continuous velocity interpolation for fluid 60fps transitions
        currentSpeed += (targetSpeed - currentSpeed) * (1 - Math.exp(-10 * dt));
        angleRef.current += dt * currentSpeed;

        if (prevVariantIdxRef.current !== null) {
          prevAngleRef.current += dt * FAST_BACK_SPEED;
        }

        const endAngle = wrapped?.endAngle ?? TWO_PI * 0.84;
        if (angleRef.current >= endAngle) {
          prevAngleRef.current = angleRef.current;
          angleRef.current = 0;
          currentSpeed = SLOW_LABEL_SPEED;
          prevVariantIdxRef.current = variantIdxRef.current;
          variantIdxRef.current = (variantIdxRef.current + 1) % JAR_VARIANTS.length;
          fadeProgressRef.current = 0;
        }
      }

      if (fadeProgressRef.current < 1) {
        fadeProgressRef.current = Math.min(1, fadeProgressRef.current + dt / TRANSITION_SECONDS);
        if (fadeProgressRef.current >= 1) {
          prevVariantIdxRef.current = null;
        }
      }

      const t = fadeProgressRef.current;
      const easedFade = t * t * (3 - 2 * t);
      const activeVariant = JAR_VARIANTS[variantIdxRef.current];
      const prevVariant =
        prevVariantIdxRef.current !== null ? JAR_VARIANTS[prevVariantIdxRef.current] : null;
      const { width, height, dpr } = sizeRef.current;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawJarScene(
        ctx,
        width,
        height,
        texturesRef.current[activeVariant.id] || null,
        activeVariant,
        angleRef.current,
        prevVariant ? texturesRef.current[prevVariant.id] || null : null,
        prevVariant,
        prevAngleRef.current,
        easedFade
      );
      ctx.restore();

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="relative aspect-square sm:aspect-[5/4] w-full bg-[#FAF9F5]">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Rotating 3D showcase of TALLOW Chicken Pickle, Beef Pickle, and Fish Pickle glass jars"
        className="block w-full h-full select-none pointer-events-none"
      />
    </div>
  );
}
