/* CHN Parts desk: the full stock list (every column of the shop's spreadsheet).
   The list is read in this browser and kept in this browser (IndexedDB). It is never uploaded anywhere, and it is
   not part of the website's files. Cost and remarks stay on the Parts page; only item, description, unit, group and
   price are ever shown to the AI, and only for the few items that look like a customer's enquiry. */
const COLS = [['item', 'Item'], ['desc', 'Description'], ['desc2', '2nd description'], ['grp', 'Group'], ['uom', 'Unit'], ['price', 'Ref. price (RM)'], ['cost', 'Ref. cost (RM)'], ['r1', 'Remark 1'], ['r2', 'Remark 2']];
let CAT = [];            // [{item, desc, desc2, grp, uom, price, cost, r1, r2, extra:{}, _s}]
let CATMETA = { name: '', at: '', cols: [] };
const STK = { busy: false, note: '', server: false };
const PAGE = 100;

/* ---------- storage ---------- */
const idb = () => new Promise((ok, no) => { const q = indexedDB.open('chinaparts-stock', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const idbGet = async k => { const d = await idb(); return new Promise((ok, no) => { const r = d.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
const idbSet = async (k, v) => { const d = await idb(); return new Promise((ok, no) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = () => no(t.error); }); };
const idbDel = async k => { const d = await idb(); return new Promise((ok, no) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = ok; t.onerror = () => no(t.error); }); };
const prep = c => { c._s = [c.item, c.desc, c.desc2, c.grp, c.uom, c.r1, c.r2].join(' ').toLowerCase(); return c; };
(async () => {
  // 1) a password-protected server (Railway) may serve the list as stock.json; 2) otherwise the list kept in this browser
  try { const r = await fetch('stock.json', { credentials: 'same-origin' }); if (r.ok && /json/.test(r.headers.get('content-type') || '')) { const d = await r.json(); if (d && d.rows && d.rows.length) { CAT = d.rows.map(prep); CATMETA = Object.assign({ name: 'stock.json', at: '', cols: [] }, d.meta || {}); STK.server = true; render(); return; } } } catch (e) { /* not on a server with a stock list */ }
  try { const d = await idbGet('stock'); if (d && d.rows) { CAT = d.rows.map(prep); CATMETA = d.meta || CATMETA; render(); } } catch (e) { /* no stock list yet */ }
})();

/* ---------- reading the file: .xlsx (zip + xml, no library) or .csv ---------- */
const un = s => String(s).replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (m, g) => g[0] === '#' ? String.fromCodePoint(g[1].toLowerCase() === 'x' ? parseInt(g.slice(2), 16) : parseInt(g.slice(1), 10)) : ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[g.toLowerCase()]);
async function inflate(bytes) { const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return new Uint8Array(await new Response(s).arrayBuffer()); }
async function unzip(buf) {
  const v = new DataView(buf), u8 = new Uint8Array(buf), dec = new TextDecoder();
  let e = u8.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('This is not an Excel (.xlsx) file.');
  const n = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true); const out = {};
  for (let i = 0; i < n; i++) {
    const method = v.getUint16(p + 10, true), csz = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), el = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nl)); p += 46 + nl + el + cl;
    if (!/^xl\/(sharedStrings\.xml|worksheets\/sheet\d+\.xml)$/.test(name)) continue;
    const ds = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true), raw = u8.subarray(ds, ds + csz);
    out[name] = dec.decode(method === 0 ? raw : await inflate(raw));
  }
  return out;
}
const colIx = ref => { let n = 0; for (const ch of ref.replace(/\d+/g, '')) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
async function readXlsx(buf) {
  const z = await unzip(buf), sheets = Object.keys(z).filter(k => k.includes('worksheets')).sort((a, b) => parseInt(a.match(/\d+/)) - parseInt(b.match(/\d+/)));
  if (!sheets.length) throw new Error('No sheet found in the file.');
  const ss = []; if (z['xl/sharedStrings.xml']) for (const m of z['xl/sharedStrings.xml'].matchAll(/<si[^>]*>([\s\S]*?)<\/si>/g)) ss.push(un([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(t => t[1]).join('')));
  const rows = [];
  for (const rm of z[sheets[0]].matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const row = [];
    for (const cm of rm[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const a = cm[1], ref = (a.match(/\br="([A-Z]+\d+)"/) || [])[1]; if (!ref) continue;
      const t = (a.match(/\bt="(\w+)"/) || [])[1], body = cm[2] || '', v = (body.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
      let val = null;
      if (t === 's') val = ss[parseInt(v)]; else if (t === 'inlineStr') val = un([...body.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x => x[1]).join(''));
      else if (v != null) val = t === 'str' || t === 'b' || t === 'e' ? un(v) : parseFloat(v);
      row[colIx(ref)] = val;
    }
    rows.push(row);
  }
  return rows;
}

/* ---------- turn rows into stock items, keeping every column ---------- */
const HEAD = { item: ['item', 'item code', 'stock code', 'part no', 'code'], desc: ['description', 'desc'], desc2: ['2nd description', 'description 2', 'desc2'], cost: ['ref. cost', 'ref cost', 'cost'], price: ['ref. price', 'ref price', 'price', 'selling price'], r1: ['remark 1', 'remark1'], r2: ['remark 2', 'remark2'], uom: ['uom', 'unit'], grp: ['group', 'category'], stock: ['balance', 'stock', 'qty', 'quantity', 'on hand'] };
function toItems(rows) {
  if (rows.length < 2) throw new Error('The file has no rows.');
  const head = rows[0].map(h => String(h == null ? '' : h).trim().toLowerCase()), map = {};
  for (const [k, names] of Object.entries(HEAD)) { const i = head.findIndex(h => names.includes(h)); if (i >= 0) map[k] = i; }
  if (map.item == null && map.desc == null) throw new Error('Could not find the "Item" and "Description" headings in the first row.');
  const used = new Set(Object.values(map)), extraIx = head.map((h, i) => i).filter(i => !used.has(i) && head[i]);
  const num = v => { if (v == null || v === '') return null; const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[^0-9.\-]/g, '')); return isNaN(n) ? null : n; };
  const txt = v => v == null ? '' : String(v).trim();
  const out = [];
  for (const r of rows.slice(1)) {
    const g = k => map[k] == null ? undefined : r[map[k]];
    const it = { item: txt(g('item')), desc: txt(g('desc')), desc2: txt(g('desc2')), grp: txt(g('grp')), uom: txt(g('uom')), price: num(g('price')), cost: num(g('cost')), r1: txt(g('r1')), r2: txt(g('r2')) };
    if (map.stock != null) it.stock = num(g('stock'));
    for (const i of extraIx) if (txt(r[i])) (it.extra = it.extra || {})[rows[0][i]] = txt(r[i]);
    if (it.item || it.desc) out.push(it);
  }
  return { items: out, cols: head.filter(Boolean) };
}
async function loadStockFile(file) {
  STK.busy = true; STK.note = 'Reading ' + file.name + '…'; render();
  try {
    const rows = /\.xlsx$/i.test(file.name) ? await readXlsx(await file.arrayBuffer()) : parseCsv((await file.text()).replace(/^﻿/, ''));
    const { items, cols } = toItems(rows);
    CAT = items.map(prep); CATMETA = { name: file.name, at: new Date().toLocaleString('en-GB'), cols };
    await idbSet('stock', { rows: items, meta: CATMETA });
    // refresh price (and stock, if the sheet has it) of the quote parts whose part number is in the list
    const idx = new Map(); for (const c of CAT) for (const t of c.item.split(/[\/\s,]+/)) { const k = normNo(t); if (k.length >= 5 && !idx.has(k)) idx.set(k, c); }
    let upd = 0;
    for (const p of ST.parts) { const hit = String(p.no).split('/').map(normNo).filter(k => k.length >= 5).map(k => idx.get(k)).find(Boolean); if (hit) { if (hit.price > 0) p.price = hit.price; if (hit.stock != null) p.stock = hit.stock; upd++; } }
    ST.sel.ptab = 'stock'; ST.sel.pq = ''; ST.sel.pg = 0; save();
    STK.note = `Loaded ${CAT.length.toLocaleString()} items with ${cols.length} columns. ${upd} quote parts matched by part number and refreshed.`;
  } catch (e) { STK.note = 'Could not read the file: ' + (e.message || e); }
  STK.busy = false; render();
}

/* ---------- the Parts page: stock list + quote parts ---------- */
const searchCat = q => { const w = q.toLowerCase().split(/\s+/).filter(Boolean); return w.length ? CAT.filter(c => w.every(t => c._s.includes(t))) : CAT; };
const quoteParts = V.parts;
V.parts = () => {
  const tab = ST.sel.ptab || (CAT.length ? 'stock' : 'quote');
  const tabs = `<div class="seg" style="max-width:420px;margin:8px 0 14px"><button data-do="stk-tab" data-v="stock" aria-pressed="${tab === 'stock'}">Stock list (${CAT.length.toLocaleString()})</button><button data-do="stk-tab" data-v="quote" aria-pressed="${tab === 'quote'}">Quote parts (${ST.parts.length})</button></div>`;
  if (tab === 'quote') { const b = quoteParts(); return { work: b.work.replace(/(<p class="sub">)/, tabs + '$1'), rail: b.rail }; }
  const q = ST.sel.pq || '', hits = searchCat(q), pages = Math.max(1, Math.ceil(hits.length / PAGE)), pg = Math.min(Math.max(0, ST.sel.pg || 0), pages - 1);
  const rows = hits.slice(pg * PAGE, pg * PAGE + PAGE);
  const cell = (c, k) => k === 'price' || k === 'cost' ? `<td class="num">${c[k] == null || c[k] === 0 ? '' : Number(c[k]).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>` : `<td>${esc(c[k])}</td>`;
  const body = !CAT.length ? `<p class="sub">No stock list loaded yet. Press "Load stock list" and choose the Excel file (.xlsx) or a CSV. It is read in this browser only and kept in this browser.</p>`
    : `<label class="field" style="max-width:420px"><span class="flab">Find an item</span><input id="pq" value="${esc(q)}" placeholder="Any word in any column: item, description, group, remark"></label>
    <div class="lab">Stock list<span class="count">${hits.length.toLocaleString()}</span></div>
    <div class="btnrow"><button class="btn2 inline" data-do="stk-prev" ${pg ? '' : 'disabled'}>Previous</button><span class="note">Page ${pg + 1} of ${pages}, ${PAGE} per page</span><button class="btn2 inline" data-do="stk-next" ${pg < pages - 1 ? '' : 'disabled'}>Next</button></div>
    <div style="overflow-x:auto"><table class="arts"><tr>${COLS.map(([k, l]) => `<th${k === 'price' || k === 'cost' ? ' class="num"' : ''}>${l}</th>`).join('')}</tr>${rows.map(c => `<tr class="${c.price > 0 ? '' : 'missing'}">${COLS.map(([k]) => cell(c, k)).join('')}</tr>`).join('')}</table></div>`;
  return { work: `<div class="titlebar"><h1>Parts</h1><label class="btn2 inline file">${CAT.length ? 'Load a new stock list' : 'Load stock list'} (.xlsx or .csv)<input type="file" id="stockfile" accept=".xlsx,.csv,.txt,text/csv" hidden></label></div>${tabs}
    <p class="sub">${CAT.length ? `From ${esc(CATMETA.name)}${CATMETA.at ? ', loaded ' + esc(CATMETA.at) : ''}${STK.server ? ' (kept on the password-protected server)' : ''}. Every column is kept: ${esc((CATMETA.cols || []).join(', '))}. ${CAT.some(c => c.stock != null) ? '' : 'This sheet has no stock-quantity column, so no stock levels are shown.'}` : ''} ${esc(STK.note)}</p>${body}${CAT.length ? '<p class="note"><button class="btn2 inline" data-do="stk-clear">Remove the stock list from this browser</button></p>' : ''}`,
    rail: { facts: '<h2>Stock list</h2><p class="sub">Kept in this browser only. Cost and remarks are never sent to the AI. When a customer writes in, the agent looks up matching items here and offers them for the quote.</p>', label: 'Nothing to do' } };
};
document.addEventListener('change', e => { const t = e.target; if (t.id === 'stockfile' && t.files && t.files[0]) loadStockFile(t.files[0]); });
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-do^="stk-"]'); if (!b) return;
  const d = b.dataset.do; e.stopPropagation();
  if (d === 'stk-tab') ST.sel.ptab = b.dataset.v;
  else if (d === 'stk-prev') ST.sel.pg = Math.max(0, (ST.sel.pg || 0) - 1);
  else if (d === 'stk-next') ST.sel.pg = (ST.sel.pg || 0) + 1;
  else if (d === 'stk-clear') { CAT = []; CATMETA = { name: '', at: '', cols: [] }; idbDel('stock'); STK.note = 'Stock list removed from this browser.'; ST.sel.ptab = 'quote'; }
  save(); render();
}, true);
document.addEventListener('input', e => { if (e.target.id === 'pq') ST.sel.pg = 0; }, true);

/* ---------- let the agent see matching stock items when a customer writes in ---------- */
const STOP = new Set(['the', 'and', 'for', 'you', 'please', 'quote', 'need', 'want', 'with', 'from', 'this', 'that', 'have', 'price', 'ada', 'dan', 'untuk', 'harga', 'boleh', 'tolong']);
function promoteMatches(text) {
  if (!CAT.length) return;
  const toks = [...new Set(String(text).toLowerCase().match(/[a-z0-9][a-z0-9.\-]{2,}|[一-鿿]{2,}/g) || [])].filter(t => !STOP.has(t)).slice(0, 60);
  if (!toks.length) return;
  const scored = [];
  for (let i = 0; i < CAT.length; i++) {
    const c = CAT[i]; let s = 0;
    for (const t of toks) if (c._s.includes(t)) s += /\d/.test(t) ? 3 : 1;
    if (s >= 3) scored.push([s, i]);
  }
  scored.sort((a, b) => b[0] - a[0]);
  for (const [, i] of scored.slice(0, 40)) {
    const c = CAT[i], code = 'S' + String(i + 1).padStart(5, '0');
    if (ST.parts.some(p => p.code === code)) continue;
    ST.parts.push({ code, name: c.desc || c.item, no: c.item || '—', brand: '', cat: c.grp && c.grp !== '-' ? c.grp : '', price: c.price > 0 ? c.price : null, stock: c.stock != null ? c.stock : '—', fromStock: true });
  }
  save();
}
const enquiryPromptBase = enquiryPrompt;
enquiryPrompt = (from, subject, body) => { promoteMatches(subject + ' ' + body); return enquiryPromptBase(from, subject, body); };
