/* Builds a one-page A4 PDF of a quote or invoice in the browser: draws the document on a canvas
   (so Chinese and Malay text use the viewer's fonts), then wraps the JPEG in a minimal PDF. No libraries. */
const PDF_FONT = '"Instrument Sans", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", sans-serif';
let logoImg = null;
function loadLogo() {
  if (logoImg) return logoImg;
  logoImg = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'logo-full.png'; });
  return logoImg;
}
function fitText(ctx, s, w) { s = String(s); if (ctx.measureText(s).width <= w) return s; while (s.length && ctx.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; }
function wrapText(ctx, s, w) {
  const out = []; let line = '';
  for (const ch of String(s).split(/(\s+)/).flatMap(t => /[　-鿿＀-￯]/.test(t) ? [...t] : [t])) {
    if (ctx.measureText(line + ch).width > w && line.trim()) { out.push(line.trim()); line = ch.trimStart(); } else line += ch;
  }
  if (line.trim()) out.push(line.trim()); return out;
}
async function docCanvas(j, isInv) {
  const c = custOf(j), W = DOCWORDS[c.lang], no = isInv ? j.invNo : (j.quoteNo || 'Q' + j.id.slice(1));
  const cv = document.createElement('canvas'); cv.width = 1240; cv.height = 1754;
  const x = cv.getContext('2d'), L = 100, R = 1140, NAVY = '#283845', ORANGE = '#FFA94C', MUTE = '#5E6873';
  const f = (size, bold) => { x.font = `${bold ? '700 ' : ''}${size}px ${PDF_FONT}`; };
  x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
  x.fillStyle = ORANGE; x.fillRect(0, 0, cv.width, 14);
  const logo = await loadLogo();
  if (logo) x.drawImage(logo, L, 70, 160 * logo.width / logo.height, 160);
  x.textBaseline = 'alphabetic'; x.fillStyle = MUTE; f(22); x.fillText('China wheel loader and machinery parts', L + 170, 200); x.fillText('Johor Bahru, Malaysia', L + 170, 232);
  x.textAlign = 'right'; x.fillStyle = NAVY; f(52, true); x.fillText(isInv ? W.invoice : W.quote, R, 130);
  f(24); x.fillStyle = '#222';
  x.fillText(`${isInv ? W.invno : W.no}: ${no}`, R, 180);
  x.fillText(`${W.date}: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`, R, 214);
  x.textAlign = 'left';
  x.fillStyle = ORANGE; x.fillRect(L, 280, R - L, 6);
  let y = 340; x.fillStyle = MUTE; f(22); x.fillText(W.to, L, y);
  x.fillStyle = '#222'; f(30, true); x.fillText(c.name, L, y += 42); f(26);
  if (c.contact && c.contact !== c.name) x.fillText(c.contact, L, y += 38);
  if (c.city && c.city !== '—') x.fillText(c.city, L, y += 36);
  if (j.live) { x.fillStyle = MUTE; f(22); x.fillText(j.live.email, L, y += 34); }
  if (isInv) { x.fillStyle = '#222'; f(22); x.fillText('TIN: ' + (c.tin || '—'), L, y += 34); }
  y += 60;
  const cols = [[W.item, L + 16, 'left'], [W.partno, 500, 'left'], [W.qty, 780, 'right'], [W.unit, 950, 'right'], [W.amt, R - 16, 'right']];
  x.fillStyle = NAVY; x.fillRect(L, y, R - L, 56); x.fillStyle = '#fff'; f(22, true);
  cols.forEach(([t, cx, a]) => { x.textAlign = a; x.fillText(t, cx, y + 36); });
  y += 56; f(22);
  j.lines.forEach((l, i) => {
    const p = part(l.part);
    if (i % 2) { x.fillStyle = '#F5F6F8'; x.fillRect(L, y, R - L, 60); }
    x.fillStyle = '#222';
    x.textAlign = 'left'; x.fillText(fitText(x, p.name, 380), L + 16, y + 38); x.fillText(fitText(x, p.no, 260), 500, y + 38);
    x.textAlign = 'right'; x.fillText(String(l.qty), 780, y + 38); x.fillText(RM(p.price), 950, y + 38); x.fillText(RM(lineTotal(l)), R - 16, y + 38);
    y += 60;
  });
  x.fillStyle = ORANGE; x.fillRect(L, y, R - L, 4); y += 4;
  f(26, true); x.fillStyle = NAVY; x.textAlign = 'left'; x.fillText(W.total, L + 16, y + 44); x.textAlign = 'right'; x.fillText(RM(total(j)), R - 16, y + 44);
  y += 110; x.textAlign = 'left'; x.fillStyle = '#222'; f(22);
  for (const s of [W.valid, W.pay[c.terms === 'monthly' ? 'monthly' : 'full']]) for (const ln of wrapText(x, s.replace(/<[^>]+>/g, ' '), R - L)) x.fillText(ln, L, y += 34);
  if (isInv) {
    y += 50; const qr = qrCells(no), s = 8;
    qr.forEach(([qx, qy]) => { x.fillStyle = '#10282E'; x.fillRect(L + qx * s, y + qy * s, s, s); });
    x.fillStyle = MUTE; f(20); x.fillText('LHDN MyInvois validation QR', L + 200, y + 70); x.fillText('Test run: example only, not a real validation', L + 200, y + 100);
  }
  x.fillStyle = MUTE; f(20); x.textAlign = 'center'; x.fillText('CHN Parts · Johor Bahru, Malaysia · chinaparts.asia', cv.width / 2, 1680);
  return cv;
}
function qrCells(seed) {
  let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const out = [];
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); let on;
    if (finder) { const fx = x > 13 ? x - 14 : x, fy = y > 13 ? y - 14 : y; on = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5); }
    else { h = (h * 1103515245 + 12345) >>> 0; on = (h >> 16) & 1; }
    if (on) out.push([x, y]);
  }
  return out;
}
function jpegToPdf(jpeg, w, h) {
  const enc = s => new TextEncoder().encode(s), parts = [], offs = [];
  let len = 0; const push = b => { parts.push(b); len += b.length; };
  const obj = (n, body, stream) => { offs[n] = len; push(enc(`${n} 0 obj\n${body}\n`)); if (stream) { push(enc('stream\n')); push(stream); push(enc('\nendstream\n')); } push(enc('endobj\n')); };
  push(enc('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'));
  const content = enc('q 595.28 0 0 841.89 0 0 cm /Im0 Do Q');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  obj(4, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
  obj(5, `<< /Length ${content.length} >>`, content);
  const xref = len;
  push(enc(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(n => String(offs[n]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`));
  const out = new Uint8Array(len); let p = 0; parts.forEach(b => { out.set(b, p); p += b.length; }); return out;
}
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
/* returns a Gmail attachment {filename, mimeType, content(base64)} */
async function docPdf(j, isInv) {
  const cv = await docCanvas(j, isInv);
  const jpeg = Uint8Array.from(atob(cv.toDataURL('image/jpeg', 0.9).split(',')[1]), ch => ch.charCodeAt(0));
  const no = isInv ? j.invNo : (j.quoteNo || 'Q' + j.id.slice(1));
  return { filename: `CHN-Parts-${no}.pdf`, mimeType: 'application/pdf', content: b64(jpegToPdf(jpeg, cv.width, cv.height)) };
}
