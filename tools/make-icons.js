// Generates PNG app icons without dependencies: blue tile, white speech bubble, tricolour stripes.
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = b => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
function png(size, maskable) {
  const px = Buffer.alloc(size * size * 4);
  const BG = [37, 73, 196], W = [255, 255, 255], B = [47, 107, 255], R = [239, 65, 53];
  const s = size / 512;
  const rr = (x, y, x0, y0, x1, y1, r) => { const cx = Math.min(Math.max(x, x0 + r), x1 - r), cy = Math.min(Math.max(y, y0 + r), y1 - r); return (x - cx) ** 2 + (y - cy) ** 2 <= r * r; };
  const inTri = (x, y, a, b, c) => { const d = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]); const d1 = d([x, y], a, b), d2 = d([x, y], b, c), d3 = d([x, y], c, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
  const k = maskable ? 0.78 : 1, off = 256 * (1 - k);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const X = x / s, Y = y / s; let col = null, a = 255;
    const inTile = maskable ? true : rr(X, Y, 0, 0, 512, 512, 110);
    if (inTile) col = BG; else a = 0;
    const bx = (X - off) / k, by = (Y - off) / k; // bubble coords in 512 space
    const bubbleOuter = rr(bx, by, 86, 110, 426, 350, 70) || inTri(bx, by, [150, 330], [250, 330], [130, 430]);
    const bubbleInner = rr(bx, by, 116, 140, 396, 320, 44);
    if (inTile && bubbleOuter) col = W;
    if (inTile && bubbleInner) col = bx < 209 ? B : bx < 303 ? W : R;
    const i = (y * size + x) * 4;
    if (col) { px[i] = col[0]; px[i + 1] = col[1]; px[i + 2] = col[2]; }
    px[i + 3] = a;
  }
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const out = path.join(__dirname, '..', 'icons');
fs.writeFileSync(path.join(out, 'icon-192.png'), png(192, false));
fs.writeFileSync(path.join(out, 'icon-512.png'), png(512, false));
fs.writeFileSync(path.join(out, 'maskable-512.png'), png(512, true));
fs.writeFileSync(path.join(out, 'icon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="#2549c4"/><rect x="86" y="110" width="340" height="240" rx="70" fill="#fff"/><path d="M150 330h100L130 430z" fill="#fff"/><clipPath id="c"><rect x="116" y="140" width="280" height="180" rx="44"/></clipPath><g clip-path="url(#c)"><rect x="116" y="140" width="93" height="180" fill="#2f6bff"/><rect x="303" y="140" width="93" height="180" fill="#ef4135"/></g></svg>`);
console.log('icons written');
