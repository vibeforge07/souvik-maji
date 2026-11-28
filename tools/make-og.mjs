// Builds the Bengali WhatsApp / Open Graph preview banner at public/og-image.jpg (1200x630)
// using the couple's gaatchhora artwork and Bengali wedding typography via sharp.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUB = path.join(ROOT, 'public');
const OUT = path.join(PUB, 'og-image.jpg');

const W = 1200;
const H = 630;

// Frame dimensions for the couple portrait on the right
const FRAME_W = 446;
const FRAME_H = 542;
const FRAME_X = 706;
const FRAME_Y = Math.round((H - FRAME_H) / 2);
const BORDER_PAD = 8;
const PHOTO_W = FRAME_W - BORDER_PAD * 2;
const PHOTO_H = FRAME_H - BORDER_PAD * 2;

const backdropSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="bg" cx="30%" cy="48%" r="72%">
      <stop offset="0%" stop-color="#9E131B"/>
      <stop offset="52%" stop-color="#6E0F14"/>
      <stop offset="100%" stop-color="#3E0508"/>
    </radialGradient>
    <radialGradient id="photoGlow" cx="78%" cy="50%" r="36%">
      <stop offset="0%" stop-color="#E9C982" stop-opacity="0.28"/>
      <stop offset="65%" stop-color="#E9C982" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#E9C982" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="goldFrame" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F7DFA0"/>
      <stop offset="48%" stop-color="#B88A2C"/>
      <stop offset="100%" stop-color="#F2D58F"/>
    </linearGradient>
    <linearGradient id="divLine" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#E9C982" stop-opacity="0"/>
      <stop offset="50%" stop-color="#E9C982" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#E9C982" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#photoGlow)"/>

  <!-- Double card border -->
  <rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="12" fill="none" stroke="#E9C982" stroke-opacity="0.62" stroke-width="2"/>
  <rect x="24" y="24" width="${W - 48}" height="${H - 48}" rx="8" fill="none" stroke="#E9C982" stroke-opacity="0.26" stroke-width="1"/>

  <!-- Portrait gold frame -->
  <rect x="${FRAME_X}" y="${FRAME_Y}" width="${FRAME_W}" height="${FRAME_H}" rx="26" fill="url(#goldFrame)"/>
  <rect x="${FRAME_X + 6}" y="${FRAME_Y + 6}" width="${FRAME_W - 12}" height="${FRAME_H - 12}" rx="21" fill="#3E0508"/>
</svg>`);

// Load & soften alpona watermark
const alpona = await sharp(path.join(PUB, 'img/alpona-gold.webp'))
  .resize(460, 460)
  .ensureAlpha()
  .linear([1, 1, 1, 0.12], [0, 0, 0, 0])
  .png()
  .toBuffer();

// Load corner paisley flourishes
const paisleyTL = await sharp(path.join(PUB, 'img/gate-paisley.webp'))
  .resize(130)
  .ensureAlpha()
  .linear([1, 1, 1, 0.3], [0, 0, 0, 0])
  .png()
  .toBuffer();
const paisleyBL = await sharp(paisleyTL).flip().png().toBuffer();

// Crop couple photo cleanly inside rounded corners
const photoMask = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${PHOTO_W}" height="${PHOTO_H}"><rect width="${PHOTO_W}" height="${PHOTO_H}" rx="19" fill="#fff"/></svg>`,
);
const couplePhoto = await sharp(path.join(PUB, 'img/gaatchhora.webp'))
  .resize(PHOTO_W, PHOTO_H, { fit: 'cover', position: 'top' })
  .composite([{ input: photoMask, blend: 'dest-in' }])
  .png()
  .toBuffer();

// Text overlay in pure Bengali using Windows Bengali serif font (Shonar Bangla)
const textSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="divLine" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#E9C982" stop-opacity="0"/>
      <stop offset="50%" stop-color="#E9C982" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#E9C982" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="titleGold" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFF5D6"/>
      <stop offset="55%" stop-color="#F2D58F"/>
      <stop offset="100%" stop-color="#D4A448"/>
    </linearGradient>
  </defs>

  <!-- Blessing pill -->
  <rect x="192" y="96" width="336" height="42" rx="21" fill="#3E0508" fill-opacity="0.62" stroke="#E9C982" stroke-opacity="0.55" stroke-width="1.3"/>
  <text x="360" y="124" text-anchor="middle" font-family="Shonar Bangla, Nirmala UI, sans-serif" font-weight="bold" font-size="23" fill="#F2D58F">॥ শ্রী শ্রী প্রজাপতয়ে নমঃ ॥</text>

  <!-- Main Heading -->
  <text x="360" y="232" text-anchor="middle" font-family="Shonar Bangla, Nirmala UI, sans-serif" font-weight="bold" font-size="88" fill="#2A0305" fill-opacity="0.55" dx="0" dy="4">শুভ বিবাহ</text>
  <text x="360" y="232" text-anchor="middle" font-family="Shonar Bangla, Nirmala UI, sans-serif" font-weight="bold" font-size="88" fill="url(#titleGold)">শুভ বিবাহ</text>

  <!-- Couple Names -->
  <text x="360" y="324" text-anchor="middle" font-family="Shonar Bangla, Nirmala UI, sans-serif" font-weight="bold" font-size="56" fill="#2A0305" fill-opacity="0.55" dy="3">সুনিতা ও শৌভিক</text>
  <text x="360" y="324" text-anchor="middle" font-family="Shonar Bangla, Nirmala UI, sans-serif" font-weight="bold" font-size="56" fill="#FFF8E7">সুনিতা ও শৌভিক</text>

  <!-- Divider -->
  <rect x="175" y="366" width="370" height="2" fill="url(#divLine)"/>
  <polygon points="360,359 368,367 360,375 352,367" fill="#D7263D" stroke="#E9C982" stroke-width="1.5"/>

  <!-- Date & Venue -->
  <text x="360" y="428" text-anchor="middle" font-family="Shonar Bangla, Nirmala UI, sans-serif" font-weight="bold" font-size="35" fill="#FFF8E7">রবিবার, ৮ই ফাল্গুন ১৪৩৩</text>
  <text x="360" y="476" text-anchor="middle" font-family="Shonar Bangla, Nirmala UI, sans-serif" font-weight="bold" font-size="28" fill="#F2D58F">উৎসব ভবন, হাওড়া · সাদর আমন্ত্রণ</text>
</svg>`);

await sharp({
  create: { width: W, height: H, channels: 4, background: { r: 62, g: 5, b: 8, alpha: 1 } },
})
  .composite([
    { input: backdropSvg, left: 0, top: 0 },
    { input: alpona, left: 130, top: Math.round((H - 460) / 2) },
    { input: paisleyTL, left: 26, top: 26 },
    { input: paisleyBL, left: 26, top: H - 26 - 174 },
    { input: couplePhoto, left: FRAME_X + BORDER_PAD, top: FRAME_Y + BORDER_PAD },
    { input: textSvg, left: 0, top: 0 },
  ])
  .flatten({ background: '#3E0508' })
  .jpeg({ quality: 92, mozjpeg: true })
  .toFile(OUT);

const stat = fs.statSync(OUT);
console.log(`[OK] ${OUT} (${Math.round(stat.size / 1024)} KB)`);
