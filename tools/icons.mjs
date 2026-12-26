// Custom minimalist CLT Férias + 1/3 Abono icon for br-ferias-calc (#f5f3ec & #d9a441 on #20583c forest green).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundRect(x, y, rx, ry, rw, rh, r) {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  const cx = Math.max(rx + r, Math.min(rx + rw - r, x));
  const cy = Math.max(ry + r, Math.min(ry + rh - r, y));
  return Math.hypot(x - cx, y - cy) <= r;
}

function onRoundRectBorder(x, y, rx, ry, rw, rh, r, thickness) {
  return inRoundRect(x, y, rx, ry, rw, rh, r) &&
    !inRoundRect(x, y, rx + thickness, ry + thickness, rw - 2 * thickness, rh - 2 * thickness, Math.max(1, r - thickness));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.05;
  const pad = n * 0.18;
  const boxW = n - pad * 2;
  const boxH = n - pad * 2;
  const radius = n * 0.09;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;

      // Outer rounded frame (calendar / receipt card)
      const frame = onRoundRectBorder(u, v, pad, pad + n * 0.04, boxW, boxH - n * 0.04, radius, stroke);
      // Two calendar binding pins at top
      const pinL = inRoundRect(u, v, n * 0.34, pad - n * 0.02, n * 0.06, n * 0.11, n * 0.025);
      const pinR = inRoundRect(u, v, n * 0.60, pad - n * 0.02, n * 0.06, n * 0.11, n * 0.025);
      // Top 2/3 bar (Férias gozo in cream) + Bottom 1/3 bar (Abono Pecuniário in warm gold)
      const barTop = inRoundRect(u, v, pad + n * 0.10, n * 0.44, boxW - n * 0.20, n * 0.12, n * 0.03);
      const barGold = inRoundRect(u, v, pad + n * 0.10, n * 0.62, (boxW - n * 0.20) * 0.68, n * 0.12, n * 0.03);
      const barGoldSub = inRoundRect(u, v, pad + n * 0.10 + (boxW - n * 0.20) * 0.74, n * 0.62, (boxW - n * 0.20) * 0.26, n * 0.12, n * 0.03);

      const isGold = barGold || barGoldSub;
      const isCream = frame || pinL || pinR || barTop;
      const color = isGold ? 0xd9a441 : isCream ? 0xf5f3ec : 0x20583c;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
