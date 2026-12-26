// Custom minimalist stepped-bars & severance emblem icon for id-pesangon (#f5f3ec ink on #2f5746 forest green).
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

function inRoundRect(px, py, x, y, w, h, r) {
  const rx = Math.max(x + r, Math.min(x + w - r, px));
  const ry = Math.max(y + r, Math.min(y + h - r, py));
  return Math.hypot(px - rx, py - ry) <= r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const r = n * 0.03;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Three stepped horizontal bars representing UP, UPMK, UPH + a crisp gold accent cap
      const bar1 = inRoundRect(u, v, n * 0.18, n * 0.24, n * 0.64, n * 0.13, r);
      const bar2 = inRoundRect(u, v, n * 0.18, n * 0.435, n * 0.46, n * 0.13, r);
      const bar3 = inRoundRect(u, v, n * 0.18, n * 0.63, n * 0.28, n * 0.13, r);
      const goldCap = inRoundRect(u, v, n * 0.52, n * 0.63, n * 0.30, n * 0.13, r);
      const color = goldCap ? 0xd9a441 : (bar1 || bar2 || bar3) ? 0xf5f3ec : 0x2f5746;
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
