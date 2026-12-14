import { Card, RANK_LABEL, SUIT_COLOR, Suit } from './types';

export interface CardDrawOptions {
  x: number;
  y: number;
  w: number;
  h: number;
  rotation?: number;
  scale?: number;
  scaleX?: number;
  alpha?: number;
  faceUp?: boolean;
  isHukum?: boolean;
  highlight?: 'none' | 'playable' | 'hovered' | 'selected' | 'winner';
  dimmed?: boolean;
  cardBackImg?: HTMLImageElement | null;
  dpr?: number;
}

interface CachedSprite {
  canvas: HTMLCanvasElement;
  pad: number;
  logicalW: number;
  logicalH: number;
}

const spriteCache = new Map<string, CachedSprite>();
let cachedDpr = 1;
const MAX_CACHE_ENTRIES = 320;

export function clearCardSpriteCache(): void {
  spriteCache.clear();
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function drawSuitIcon(
  ctx: CanvasRenderingContext2D,
  suit: Suit,
  cx: number,
  cy: number,
  size: number,
  color?: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color ?? SUIT_COLOR[suit];

  const s = size * 0.5;
  ctx.beginPath();

  if (suit === 'hearts') {
    ctx.moveTo(0, s * 0.88);
    ctx.bezierCurveTo(-s * 1.15, s * 0.12, -s * 1.05, -s * 0.92, -s * 0.45, -s * 0.92);
    ctx.bezierCurveTo(-s * 0.1, -s * 0.92, 0, -s * 0.55, 0, -s * 0.42);
    ctx.bezierCurveTo(0, -s * 0.55, s * 0.1, -s * 0.92, s * 0.45, -s * 0.92);
    ctx.bezierCurveTo(s * 1.05, -s * 0.92, s * 1.15, s * 0.12, 0, s * 0.88);
    ctx.closePath();
    ctx.fill();
  } else if (suit === 'diamonds') {
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.3, -s * 0.3, s * 0.82, 0);
    ctx.quadraticCurveTo(s * 0.3, s * 0.3, 0, s);
    ctx.quadraticCurveTo(-s * 0.3, s * 0.3, -s * 0.82, 0);
    ctx.quadraticCurveTo(-s * 0.3, -s * 0.3, 0, -s);
    ctx.closePath();
    ctx.fill();
  } else if (suit === 'spades') {
    ctx.moveTo(0, -s * 0.98);
    ctx.bezierCurveTo(s * 1.08, -s * 0.12, s * 1.05, s * 0.58, s * 0.42, s * 0.58);
    ctx.bezierCurveTo(s * 0.18, s * 0.58, s * 0.08, s * 0.4, 0.06, s * 0.34);
    ctx.lineTo(s * 0.28, s * 0.96);
    ctx.lineTo(-s * 0.28, s * 0.96);
    ctx.lineTo(-0.06, s * 0.34);
    ctx.bezierCurveTo(-s * 0.08, s * 0.4, -s * 0.18, s * 0.58, -s * 0.42, s * 0.58);
    ctx.bezierCurveTo(-s * 1.05, s * 0.58, -s * 1.08, -s * 0.12, 0, -s * 0.98);
    ctx.closePath();
    ctx.fill();
  } else {
    // clubs
    const r = s * 0.44;
    ctx.arc(0, -s * 0.42, r, 0, Math.PI * 2);
    ctx.arc(-s * 0.45, s * 0.16, r, 0, Math.PI * 2);
    ctx.arc(s * 0.45, s * 0.16, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.05);
    ctx.lineTo(s * 0.28, s * 0.95);
    ctx.lineTo(-s * 0.28, s * 0.95);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawCrown(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, h * 0.45);
  ctx.lineTo(-w * 0.5, -h * 0.25);
  ctx.lineTo(-w * 0.22, h * 0.08);
  ctx.lineTo(0, -h * 0.45);
  ctx.lineTo(w * 0.22, h * 0.08);
  ctx.lineTo(w * 0.5, -h * 0.25);
  ctx.lineTo(w * 0.5, h * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderCardSprite(
  card: Card | null,
  w: number,
  h: number,
  faceUp: boolean,
  isHukum: boolean,
  highlight: 'none' | 'playable' | 'hovered' | 'selected' | 'winner',
  dimmed: boolean,
  cardBackImg: HTMLImageElement | null,
  dpr: number
): CachedSprite {
  const pad =
    highlight === 'winner' || highlight === 'selected'
      ? 26
      : highlight === 'hovered'
        ? 20
        : 12;
  const logicalW = w + pad * 2;
  const logicalH = h + pad * 2;

  const off = document.createElement('canvas');
  off.width = Math.max(1, Math.ceil(logicalW * dpr));
  off.height = Math.max(1, Math.ceil(logicalH * dpr));
  const ctx = off.getContext('2d')!;
  ctx.scale(dpr, dpr);
  ctx.translate(logicalW * 0.5, logicalH * 0.5);

  const halfW = w * 0.5;
  const halfH = h * 0.5;
  const radius = Math.max(5, Math.min(12, w * 0.1));

  // Bake drop shadow / glow once into the cached offscreen bitmap
  if (highlight === 'winner') {
    ctx.shadowColor = 'rgba(247, 206, 91, 0.92)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 0;
  } else if (highlight === 'selected') {
    ctx.shadowColor = 'rgba(255, 214, 96, 0.88)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
  } else if (highlight === 'hovered') {
    ctx.shadowColor = 'rgba(247, 211, 108, 0.62)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
  } else if (highlight === 'playable') {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
  } else {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
  }

  roundRectPath(ctx, -halfW, -halfH, w, h, radius);

  if (!faceUp || !card) {
    ctx.fillStyle = '#101d3b';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.save();
    roundRectPath(ctx, -halfW + 1.5, -halfH + 1.5, w - 3, h - 3, Math.max(3, radius - 1));
    ctx.clip();
    if (cardBackImg && cardBackImg.complete && cardBackImg.naturalWidth > 0) {
      ctx.drawImage(cardBackImg, -halfW + 1, -halfH + 1, w - 2, h - 2);
    } else {
      ctx.fillStyle = '#15254d';
      ctx.fillRect(-halfW, -halfH, w, h);
      ctx.strokeStyle = '#d4af57';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-halfW + 5, -halfH + 5, w - 10, h - 10);
    }
    ctx.restore();

    roundRectPath(ctx, -halfW, -halfH, w, h, radius);
    ctx.strokeStyle = 'rgba(244, 236, 214, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    return { canvas: off, pad, logicalW, logicalH };
  }

  // Front face paper gradient
  const grad = ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
  grad.addColorStop(0, '#fffdf8');
  grad.addColorStop(0.65, '#faf4e6');
  grad.addColorStop(1, '#efe5cf');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  roundRectPath(ctx, -halfW, -halfH, w, h, radius);
  if (highlight === 'winner') {
    ctx.strokeStyle = '#f4c752';
    ctx.lineWidth = 3.5;
  } else if (highlight === 'selected') {
    ctx.strokeStyle = '#ffd86b';
    ctx.lineWidth = 3.2;
  } else if (highlight === 'hovered') {
    ctx.strokeStyle = '#f0c457';
    ctx.lineWidth = 2.4;
  } else if (isHukum) {
    ctx.strokeStyle = '#d6a53a';
    ctx.lineWidth = 2.2;
  } else {
    ctx.strokeStyle = '#c2b69e';
    ctx.lineWidth = 1.25;
  }
  ctx.stroke();

  if (isHukum) {
    roundRectPath(ctx, -halfW + 4, -halfH + 4, w - 8, h - 8, Math.max(2, radius - 3));
    ctx.strokeStyle = 'rgba(214, 165, 58, 0.52)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  const color = SUIT_COLOR[card.suit];
  const rankStr = RANK_LABEL[card.rank];

  const baseFontSize = Math.max(16, Math.round(w * 0.255));
  const fontSize = rankStr.length > 1 ? Math.round(baseFontSize * 0.84) : baseFontSize;
  const padX = Math.max(6, w * 0.095);
  const padY = Math.max(6, h * 0.065);

  ctx.fillStyle = color;
  ctx.font = `700 ${fontSize}px "Poppins", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const indexX = -halfW + padX + baseFontSize * 0.42;
  ctx.fillText(rankStr, indexX, -halfH + padY);
  drawSuitIcon(
    ctx,
    card.suit,
    indexX,
    -halfH + padY + baseFontSize * 1.18,
    baseFontSize * 0.82,
    color
  );

  if (isHukum) {
    drawCrown(
      ctx,
      halfW - padX - 6,
      -halfH + padY + 8,
      Math.max(12, w * 0.15),
      Math.max(9, w * 0.11),
      '#d49e2a'
    );
  }

  // Bottom-right inverted corner index
  ctx.save();
  ctx.rotate(Math.PI);
  ctx.fillStyle = color;
  ctx.font = `700 ${fontSize}px "Poppins", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(rankStr, indexX, -halfH + padY);
  drawSuitIcon(
    ctx,
    card.suit,
    indexX,
    -halfH + padY + baseFontSize * 1.18,
    baseFontSize * 0.82,
    color
  );
  ctx.restore();

  // Center emblem
  if (card.rank >= 11 && card.rank <= 13) {
    const frameW = w * 0.54;
    const frameH = h * 0.52;
    roundRectPath(ctx, -frameW * 0.5, -frameH * 0.5, frameW, frameH, 6);
    ctx.fillStyle =
      card.suit === 'hearts' || card.suit === 'diamonds'
        ? 'rgba(196, 36, 50, 0.07)'
        : 'rgba(24, 33, 43, 0.07)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(196, 155, 65, 0.6)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    drawCrown(ctx, 0, -frameH * 0.26, w * 0.28, h * 0.11, '#c8952e');
    drawSuitIcon(ctx, card.suit, 0, frameH * 0.06, w * 0.38, color);

    ctx.fillStyle = color;
    ctx.font = `700 ${Math.max(16, Math.round(w * 0.22))}px "Poppins", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rankStr, 0, frameH * 0.36);
  } else if (card.rank === 14) {
    drawSuitIcon(ctx, card.suit, 0, 0, w * 0.56, color);
    if (isHukum) {
      ctx.beginPath();
      ctx.arc(0, 0, w * 0.35, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(214, 165, 58, 0.52)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  } else {
    drawSuitIcon(ctx, card.suit, 0, 0, w * 0.45, color);
  }

  if (dimmed) {
    roundRectPath(ctx, -halfW, -halfH, w, h, radius);
    ctx.fillStyle = 'rgba(14, 24, 22, 0.4)';
    ctx.fill();
  }

  return { canvas: off, pad, logicalW, logicalH };
}

export function drawCard(
  ctx: CanvasRenderingContext2D,
  card: Card | null,
  opts: CardDrawOptions
): void {
  const {
    x,
    y,
    w,
    h,
    rotation = 0,
    scale = 1,
    scaleX = 1,
    alpha = 1,
    faceUp = true,
    isHukum = false,
    highlight = 'none',
    dimmed = false,
    cardBackImg = null,
    dpr = 1,
  } = opts;

  if (dpr !== cachedDpr) {
    spriteCache.clear();
    cachedDpr = dpr;
  }

  // Quantize cached bitmap dimensions slightly to avoid cache churn during smooth size tweens
  const isBack = !faceUp || !card;
  const imgReady = cardBackImg && cardBackImg.complete && cardBackImg.naturalWidth > 0 ? 1 : 0;
  const cacheW = Math.max(24, Math.round(w));
  const cacheH = Math.max(34, Math.round(h));
  const key = isBack
    ? `B|${cacheW}x${cacheH}|${highlight}|${imgReady}`
    : `F|${card.id}|${cacheW}x${cacheH}|${isHukum ? 1 : 0}|${highlight}|${dimmed ? 1 : 0}`;

  let sprite = spriteCache.get(key);
  if (!sprite) {
    if (spriteCache.size >= MAX_CACHE_ENTRIES) {
      spriteCache.clear();
    }
    sprite = renderCardSprite(
      card,
      cacheW,
      cacheH,
      faceUp,
      isHukum,
      highlight,
      dimmed,
      cardBackImg,
      dpr
    );
    spriteCache.set(key, sprite);
  }

  const drawScaleX = (w / cacheW) * scale * scaleX;
  const drawScaleY = (h / cacheH) * scale;

  ctx.save();
  if (alpha !== 1) ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  if (rotation !== 0) ctx.rotate(rotation);
  if (drawScaleX !== 1 || drawScaleY !== 1) ctx.scale(drawScaleX, drawScaleY);
  ctx.drawImage(
    sprite.canvas,
    -sprite.logicalW * 0.5,
    -sprite.logicalH * 0.5,
    sprite.logicalW,
    sprite.logicalH
  );
  ctx.restore();
}
