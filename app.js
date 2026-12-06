/* ChinaParts parts desk, phase 1 clickable mock-up.
   Built on the Uniframe portal v2 look (base.css, v2.css, icons.js). Example data only: nothing is really sent,
   e-invoices are simulated, and every change stays in this browser (localStorage). */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KEY = 'chinaparts-demo-v1';
const RM = n => 'RM ' + Number(n).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const LANG = { en: 'English', ms: 'Malay', zh: 'Chinese' };
const STEPS = ['Enquiry', 'Part and price', 'Quote', 'Order', 'Delivery', 'Invoice'];
const STAGE_IX = { enquiry: 0, price: 1, quote: 2, waiting: 2, order: 3, delivery: 4, invoice: 5, done: 6 };
const STAGE_WORD = { enquiry: 'Check the part', price: 'No price yet', quote: 'Quote to approve', waiting: 'Waiting for customer', order: 'Order to confirm', delivery: 'To deliver', invoice: 'To invoice', done: 'Closed' };

/* ---------- state ---------- */
function fresh(examples) {
  return { jobs: examples ? JSON.parse(JSON.stringify(JOBS)) : [], parts: JSON.parse(JSON.stringify(PARTS)), cust: examples ? JSON.parse(JSON.stringify(CUSTOMERS)) : {}, hideExamples: !examples,
    sent: [], incoming: [], log: examples ? [['Agent', 'Read 3 new mails and made 2 enquiries', 'Today 09:13']] : [], sel: {}, form: {}, docLang: {},
    power: { 'Replies to customers': 'Ask me first', 'Quotes': 'Always ask', 'E-invoices': 'Always ask', 'Payment reminders': 'Ask me first' },
    toast: null, sideMin: false, railMin: false, seq: 7, live: { threads: {}, other: [] } };
}
let ST = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { return fresh(); } })();
const save = () => localStorage.setItem(KEY, JSON.stringify(ST));
const job = id => ST.jobs.find(j => j.id === id);
const part = c => ST.parts.find(p => p.code === c);
const custOf = j => ST.cust[j.cust];
const lineTotal = l => (part(l.part).price || 0) * l.qty;
const total = j => j.lines.reduce((s, l) => s + lineTotal(l), 0);
const missingPrice = j => j.lines.find(l => part(l.part).price == null);
const now = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const log = (who, what) => ST.log.unshift([who, what, 'Today ' + now()]);
const nextNo = p => p + '2612-' + String(++ST.seq).padStart(3, '0');
const title = j => `${part(j.lines[0].part).name}${j.lines.length > 1 ? ' and more' : ''}`;

/* change + 10 s undo, as in Uniframe */
let undoSnap = null, toastTimer = null;
function change(fn, text, undoable = true) {
  const snap = JSON.stringify({ ...ST, toast: null });
  fn(); ST.form = {};
  ST.toast = { text, undo: undoable };
  undoSnap = undoable ? snap : null;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { ST.toast = null; undoSnap = null; save(); render(); }, 10000);
  save(); render();
}
function undo() { if (!undoSnap) return; ST = JSON.parse(undoSnap); undoSnap = null; ST.toast = { text: 'Undone. Nothing was sent.', undo: false }; save(); render(); }

/* ---------- what needs a person ---------- */
function needs() {
  const order = ['invoice', 'enquiry', 'price', 'quote', 'order', 'delivery'];
  return ST.jobs.filter(j => order.includes(j.stage)).sort((a, b) => (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0) || order.indexOf(a.stage) - order.indexOf(b.stage));
}
function needWord(j) {
  if (j.stage === 'invoice') return j.einv === 'rejected' ? 'E-invoice rejected' : j.einv === 'submitted' ? 'LHDN checking' : 'To invoice';
  return STAGE_WORD[j.stage];
}

/* ---------- the right panel for one job ---------- */
function railFor(j) {
  const c = custOf(j), f = ST.form, first = part(j.lines[0].part);
  const head = `<h2>${esc(j.id)} ${esc(title(j))}</h2><p class="sub">${esc(c.name)}</p>`;
  const kv = (k, v) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`;
  const base = head + kv('Customer writes in', LANG[c.lang]) + kv('Payment', c.terms === 'monthly' ? 'Monthly account' : 'In full before delivery');
  switch (j.stage) {
    case 'enquiry': {
      const pick = f.pick || j.picked || j.match[0][0];
      return { facts: head + kv('Asked for', esc((j.fields.find(x => x[0] === 'Quantity') || [, '1'])[1] + ' pcs')) + kv('Source', 'Mail of ' + esc(j.mail.at)),
        decide: `<div class="ask">Which part is it?<div class="seg stack">${j.match.map(([code, why]) => `<button data-do="pick" data-v="${code}" aria-pressed="${pick === code}">${esc(part(code).name)}<small>${esc(part(code).no)} · ${esc(why)} · ${part(code).stock} in stock</small></button>`).join('')}</div></div>`,
        label: part(pick).price == null ? 'Use this part' : 'Use this part, make quote', enabled: true, hint: 'The agent matched the part number on the nameplate photo.',
        act: () => change(() => { j.picked = pick; j.lines[0].part = pick; j.stage = missingPrice(j) ? 'price' : 'quote'; log('You', `${j.id}: confirmed ${part(pick).name}`); }, `Part confirmed for ${j.id}`) };
    }
    case 'price': {
      const m = missingPrice(j), p = part(m.part), v = parseFloat(f.price);
      return { facts: base + kv('Part', esc(p.name)) + kv('Part no.', esc(p.no)) + kv('Stock in JB', p.stock + ' pcs'),
        decide: `<div class="ask">No price for ${esc(p.name)} in Parts. Type the price per unit, as you would reply today.<label class="field">Price per unit (RM)<input id="price" inputmode="decimal" value="${esc(f.price || '')}" placeholder="e.g. 2450"></label><p class="alt">Saved to Parts, so the next quote uses it.</p></div>`,
        label: v > 0 ? `Make quote with ${RM(v)} per unit` : 'Type the price first', enabled: v > 0, hint: 'Prices come from Parts or from you, never from the agent.',
        act: () => change(() => { p.price = v; j.stage = 'quote'; log('You', `${j.id}: priced ${p.name} at ${RM(v)}`); }, `Price saved, quote ready for ${j.id}`) };
    }
    case 'quote': {
      const W = DOCWORDS[c.lang], no = j.quoteNo || 'Q' + j.id.slice(1);
      const draft = f.cover != null ? f.cover : W.cover(c.contact, no);
      return { facts: base + kv('Quote total', RM(total(j))),
        decide: `<label class="field">Cover mail to ${esc(c.contact)}, in ${LANG[c.lang]}<textarea id="cover">${esc(draft)}</textarea></label>`,
        label: 'Approve and send quote', enabled: true, hint: `Goes to ${c.mail} with the quote PDF. 10 s to undo.`,
        act: () => change(() => { j.quoteNo = no; j.stage = 'waiting'; j.sentAt = 'Today ' + now(); ST.sent.unshift({ to: c.contact, subject: `${W.quote} ${no}`, at: 'Today ' + now(), job: j.id, body: draft }); log('You', `${j.id}: sent quote ${no} to ${c.contact}`); }, `Quote ${no} sent to ${c.contact}`) };
    }
    case 'waiting':
      return { facts: base + kv('Quote', esc(j.quoteNo)) + kv('Sent', esc(j.sentAt || '')),
        decide: `<p class="plain">The agent will move the job on when ${esc(c.contact)} replies.</p><button class="btn2" data-do="reply" data-v="${j.id}">Demo: ${esc(c.contact)} replies "OK"</button><button class="btn2" data-do="remind" data-v="${j.id}">Send a reminder</button>`,
        label: `Waiting for ${c.contact}`, enabled: false, hint: 'Nothing to do until the customer replies.' };
    case 'order': {
      const full = c.terms !== 'monthly';
      return { facts: base + kv('Order total', RM(total(j))) + kv('Accepted', esc(j.acceptedAt || '')),
        decide: `<div class="ask">${full ? `${esc(c.contact)} pays in full before delivery. Confirming also sends the payment details (DuitNow, PayNow, bank transfer).` : `Monthly account: the parts go out now and the invoice goes on the ${new Date().toLocaleString('en-GB', { month: 'long' })} statement.`}</div>`,
        label: full ? 'Confirm order, send payment details' : 'Confirm order', enabled: true, hint: 'All parts are in stock in Johor Bahru.',
        act: () => change(() => { j.orderNo = 'O' + j.id.slice(1); j.stage = 'delivery'; log('You', `${j.id}: confirmed order ${j.orderNo}`); }, `Order ${'O' + j.id.slice(1)} confirmed`) };
    }
    case 'delivery': {
      const full = c.terms !== 'monthly', paid = f.paid || j.paid, signer = f.signer || '';
      const ok = signer.trim().length > 1 && (!full || paid === 'yes');
      return { facts: base + kv('Order', esc(j.orderNo || '')) + kv('Deliver to', esc(c.city)),
        decide: `${full ? `<div class="ask compact">Payment of ${RM(total(j))} received?<div class="seg"><button data-do="paid" data-v="yes" aria-pressed="${paid === 'yes'}">Yes, received</button><button data-do="paid" data-v="no" aria-pressed="${paid === 'no'}">Not yet</button></div></div>` : ''}<label class="field">Signed for by<input id="signer" value="${esc(signer)}" placeholder="Name of the person who received it"></label>`,
        label: !ok ? (full && paid !== 'yes' ? 'Wait for the payment first' : 'Add who signed first') : 'Confirm delivery', enabled: ok, hint: 'The invoice gets ready after delivery.',
        act: () => change(() => { j.signer = signer; j.paid = paid; j.deliveredAt = 'Today'; j.stage = 'invoice'; log('You', `${j.id}: delivered, signed by ${signer}`); }, `${j.id} delivered`) };
    }
    case 'invoice': {
      if (j.einv === 'submitted') return { facts: base, decide: '<p class="plain">LHDN is checking the e-invoice (simulated).</p>', label: 'Checking with LHDN…', enabled: false };
      const tinOk = (c.tin || '').length >= 10, newTin = f.tin || '';
      if (j.einv === 'rejected' && !tinOk) return { facts: base + kv('Invoice', esc(j.invNo || '')) + kv('Total', RM(total(j))),
        decide: `<div class="ask">LHDN rejected the e-invoice: the buyer's TIN is missing. Nothing was sent to ${esc(c.contact)}.<label class="field">TIN of ${esc(c.name)}<input id="tin" value="${esc(newTin)}" placeholder="e.g. IG21034567080"></label></div>`,
        label: newTin.length >= 10 ? 'Save TIN and resubmit e-invoice' : 'Add the TIN first', enabled: newTin.length >= 10, hint: 'Example data: the check is simulated.',
        act: () => { c.tin = newTin; submitEinv(j, true); } };
      return { facts: base + kv('Invoice total', RM(total(j))) + kv('Delivered', esc(j.deliveredAt || '') + (j.signer ? ', ' + esc(j.signer) : '')),
        decide: `<div class="ask">The invoice goes to LHDN MyInvois first. When it comes back valid, the PDF with its QR code goes to ${esc(c.contact)}.</div>`,
        label: 'Submit e-invoice and send invoice', enabled: true, hint: 'Simulated in this mock-up: no real LHDN call.', act: () => submitEinv(j) };
    }
    default:
      return { facts: head + kv('Customer writes in', LANG[c.lang]) + kv('Invoice', esc(j.invNo || '')) + kv('E-invoice', 'Valid') + kv('Payment', c.terms === 'monthly' ? 'On monthly statement' : 'Paid ' + esc(j.paidAt || 'before delivery')), label: 'Job closed', enabled: false };
  }
}
function submitEinv(j, resubmit) {
  const c = custOf(j);
  change(() => { j.invNo = j.invNo || nextNo('INV'); j.einv = 'submitted'; log('You', `${j.id}: ${resubmit ? 'resubmitted' : 'submitted'} e-invoice ${j.invNo}`); }, `E-invoice ${j.invNo || ''} submitted to LHDN (simulated)`, false);
  setTimeout(() => {
    const k = job(j.id); if (!k || k.einv !== 'submitted') return;
    if ((c.tin || '').length >= 10) {
      k.einv = 'valid'; k.stage = 'done'; if (c.terms !== 'monthly') k.paidAt = k.paidAt || 'before delivery';
      ST.sent.unshift({ to: c.contact, subject: `Invoice ${k.invNo}`, at: 'Today ' + now(), job: k.id, body: `Invoice ${k.invNo} with LHDN validation QR code attached.` });
      log('Agent', `${k.id}: LHDN validated ${k.invNo}; invoice sent to ${c.contact}`);
      ST.toast = { text: `LHDN: ${k.invNo} valid. Invoice sent to ${c.contact}.`, undo: false };
    } else { k.einv = 'rejected'; log('Agent', `${k.id}: LHDN rejected ${k.invNo}, buyer TIN missing`); ST.toast = { text: `LHDN rejected ${k.invNo}: buyer TIN missing`, undo: false }; }
    save(); render();
  }, 1800);
}

/* ---------- views ---------- */
const V = {};
const row = (attrs, main, sub, tag, meta, sel) => `<a class="row" ${attrs} ${sel ? 'aria-selected="true"' : ''}><span class="code">${main[0]}</span><span class="two"><b>${esc(main[1])}</b><span>${esc(sub)}</span></span>${tag ? `<span class="tag${tag[1] ? ' urgent' : ''}">${esc(tag[0])}</span>` : ''}<span class="meta">${esc(meta || '')}</span></a>`;
const group = (label, rows, empty) => `<div class="lab">${label}<span class="count">${rows.length}</span></div><div class="rows">${rows.join('') || `<p class="empty">${empty}</p>`}</div>`;

V.today = () => {
  const n = needs(), w = ST.jobs.filter(j => j.stage === 'waiting');
  const sel = job(ST.sel.today) && [...n, ...w].includes(job(ST.sel.today)) ? job(ST.sel.today) : n[0] || w[0];
  if (sel) ST.sel.today = sel.id;
  const r = j => row(`href="#/today" data-do="sel" data-r="today" data-v="${j.id}"`, [j.id, title(j)], custOf(j).name, [needWord(j), j.urgent || j.einv === 'rejected'], j.since, sel && sel.id === j.id);
  const agentDid = ST.log.filter(l => l[0] === 'Agent').length;
  return { work: `<h1>Today</h1>${agentDid ? `<a class="agentline" href="#/activity">The agent did ${agentDid} ${agentDid === 1 ? 'thing' : 'things'} since this morning</a>` : `<p class="sub">New enquiries from Gmail show up here. Check for new mail in <a class="link" href="#/inbox">Inbox</a>.</p>`}`
      + group('Needs you', n.map(r), 'All done for today.') + group('Waiting for the customer', w.map(r), 'No quotes out.'),
    rail: sel ? railFor(sel) : { facts: '<h2>All done</h2><p class="sub">Nothing needs you right now.</p>', label: 'Nothing to do' } };
};

V.inbox = () => {
  const mails = [];
  ST.incoming.forEach(m => mails.push({ ...m, kind: 'handled' }));
  ST.jobs.forEach(j => mails.push({ id: 'm-' + j.id, live: !!j.live, from: j.mail.from, subject: j.mail.subject, at: j.mail.at, body: j.mail.body, photo: j.mail.photo, job: j.id, kind: ['enquiry', 'price'].includes(j.stage) ? 'needs' : 'handled' }));
  (ST.hideExamples ? [] : OTHER_MAIL).concat((ST.live && ST.live.other) || []).forEach(m => mails.push(m));
  const tab = ST.sel.inboxTab || 'in';
  const list = tab === 'sent' ? ST.sent.map((m, i) => ({ id: 'sent-' + i, from: 'To ' + m.to, subject: m.subject, at: m.at, body: m.body, job: m.job, kind: 'sent' })) : mails;
  const cur = list.find(m => m.id === ST.sel.inbox) || list[0];
  if (cur) ST.sel.inbox = cur.id;
  const item = m => `<a class="row two" data-do="sel" data-r="inbox" data-v="${m.id}" ${cur && cur.id === m.id ? 'aria-selected="true"' : ''}><span><b>${esc(m.from)}</b><small>${m.live ? '<span class="livetag">Gmail</span> ' : ''}${esc(m.subject)}</small></span><span class="meta">${esc(m.at)}</span></a>`;
  const groups = tab === 'sent' ? group('Sent from the portal', list.map(item), 'Nothing sent yet. Approve a quote to see it here.')
    : group('Needs you', list.filter(m => m.kind === 'needs').map(item), 'Nothing new.') + group('Handled by the agent', list.filter(m => m.kind === 'handled').map(item), 'None yet.') + group('Other mail', list.filter(m => m.kind === 'other').map(item), 'None.');
  const j = cur && cur.job && job(cur.job);
  return { full: true, work: `<div class="titlebar"><h1>Inbox</h1><div class="seg" style="width:240px;margin:0"><button data-do="itab" data-v="in" aria-pressed="${tab === 'in'}">Inbox</button><button data-do="itab" data-v="sent" aria-pressed="${tab === 'sent'}">Sent</button></div></div><p class="sub">${ST.hideExamples ? 'Mail from the connected mailbox.' : 'Example mails plus live mail from the connected mailbox.'} Customers write in English, Malay and Chinese.</p>${typeof liveBar === 'function' ? liveBar() : ''}
    <div class="mailsplit"><div class="maillist">${groups}</div><div class="mailread">${cur ? `<div class="mail"><h2>${esc(cur.subject)}</h2><small>${esc(cur.from)} · ${esc(cur.at)}</small>${cur.photo ? `<div class="thumb" style="max-width:320px;margin-top:12px"><span>Photo</span><small>${esc(cur.photo)}</small></div>` : ''}<pre>${esc(cur.body)}</pre></div>` : '<p class="empty">No mail.</p>'}</div></div>`,
    rail: j ? { ...railSummary(j), label: `Open job ${j.id}`, enabled: true, act: () => go('#/job/' + j.id) }
      : cur && cur.note ? { facts: `<h2>${cur.kind === 'needs' ? 'Needs you' : 'Not work'}</h2><p class="sub">${esc(cur.note)}</p>${cur.viewUrl ? `<a class="link" href="${esc(cur.viewUrl)}" target="_blank" rel="noopener">Open in Gmail</a>` : ''}`, label: 'Nothing to do' }
      : cur && cur.kind === 'other' ? { facts: `<h2>Not work</h2><p class="sub">The agent put this in Other mail.</p>`, label: 'Nothing to do' } : { facts: '<h2>Inbox</h2>', label: 'Nothing to do' } };
};
function railSummary(j) {
  const c = custOf(j);
  return { facts: `<h2>${esc(j.id)} ${esc(title(j))}</h2><p class="sub">${esc(c.name)}</p><div class="kv"><span>Step</span><b>${esc(needWord(j))}</b></div><div class="kv"><span>Total</span><b>${missingPrice(j) ? 'No price yet' : RM(total(j))}</b></div><div class="kv"><span>Language</span><b>${LANG[c.lang]}</b></div>` };
}

V.jobs = () => {
  const open = ST.jobs.filter(j => j.stage !== 'done'), closed = ST.jobs.filter(j => j.stage === 'done');
  const r = j => row(`href="#/job/${j.id}"`, [j.id, title(j)], custOf(j).name, [needWord(j), j.urgent], j.since);
  return { work: `<h1>Jobs</h1><p class="sub">One job per enquiry, from the first mail to the e-invoice. About 30% of enquiries become orders.</p>` + group('Open', open.map(r), 'No open jobs.') + group('Closed', closed.map(r), 'None.'),
    rail: { facts: `<h2>${open.length} open jobs</h2><p class="sub">Pick a job to see every step.</p>`, label: 'Open the first job', enabled: !!open[0], act: () => go('#/job/' + open[0].id) } };
};

V.job = id => {
  const j = job(id); if (!j) return V.jobs();
  const c = custOf(j), ix = STAGE_IX[j.stage], lang = ST.docLang[j.id] || c.lang, W = DOCWORDS[lang];
  const stepper = `<div class="stepper" style="grid-template-columns:repeat(6,1fr)">${STEPS.map((s, i) => `<span class="step ${i < ix ? 'done' : i === ix ? 'now' : ''}"><i></i>${s}</span>`).join('')}</div>`;
  const hl = (body, q) => esc(body).replace(esc(q), `<mark>${esc(q)}</mark>`);
  const src = ST.sel.src != null && j.fields[ST.sel.src] ? j.fields[ST.sel.src][2] : null;
  const fields = `<div class="lab">What the agent read</div><table><tr><th>Field</th><th>Value</th><th>From the mail</th></tr>${j.fields.map(([k, v, q], i) => `<tr><td>${esc(k)}</td><td><b>${esc(v)}</b></td><td>${q === 'whole mail' ? '<small>Whole mail</small>' : `<a href="#/job/${j.id}" data-do="src" data-v="${i}" class="link" style="margin:0">“${esc(q)}”</a>`}</td></tr>`).join('')}</table>
    <details ${src ? 'open' : ''} style="margin-top:12px"><summary>Original mail from ${esc(j.mail.from)}, ${esc(j.mail.at)}</summary>${j.mail.photo ? `<div class="thumb" style="max-width:320px;margin-top:12px"><span>Photo</span><small>${esc(j.mail.photo)}</small></div>` : ''}<pre class="original">${src ? hl(j.mail.body, src) : esc(j.mail.body)}</pre></details>`;
  const lines = `<div class="lab">Parts</div><table><tr><th>Part</th><th>Part no.</th><th class="num">Stock</th><th class="num">Qty</th><th class="num">Price</th><th class="num">Amount</th></tr>${j.lines.map(l => { const p = part(l.part); return `<tr class="${p.price == null ? 'missing' : ''}"><td>${esc(p.name)}${l.extra ? `<br><small>${esc(l.extra)}</small>` : ''}</td><td>${esc(p.no)}</td><td class="num">${p.stock}</td><td class="num">${l.qty}</td><td class="num">${p.price == null ? '<mark class="gap">no price yet</mark>' : RM(p.price)}</td><td class="num">${p.price == null ? '' : RM(lineTotal(l))}</td></tr>`; }).join('')}<tr><td colspan="5"><b>Total</b></td><td class="num"><b>${missingPrice(j) ? '' : RM(total(j))}</b></td></tr></table>`;
  const docOn = ix >= 2 && !missingPrice(j);
  const doc = docOn ? `<div class="titlebar"><div class="lab">${ix >= 5 && j.invNo ? 'Invoice' : 'Quote'} as the customer sees it</div><div class="seg seg3" style="width:300px;margin-top:20px">${['en', 'ms', 'zh'].map(l => `<button data-do="dlang" data-v="${l}" aria-pressed="${lang === l}">${l === 'en' ? 'English' : l === 'ms' ? 'Malay' : '中文'}</button>`).join('')}</div></div>${quoteDoc(j, W, ix >= 5 && j.invNo)}` : '';
  const acts = ST.log.filter(l => l[1].startsWith(j.id)).map(l => `<tr><td>${esc(l[2])}</td><td>${esc(l[0])}</td><td>${esc(l[1].slice(j.id.length + 2))}</td></tr>`).join('');
  return { work: `<a class="back" href="#/jobs">← Jobs</a><h1>${esc(j.id)} ${esc(title(j))}</h1><p class="sub">${esc(c.name)}, ${esc(c.city)}. ${LANG[c.lang]}, ${c.terms === 'monthly' ? 'monthly account' : 'pays in full'}.</p>${stepper}${fields}${lines}${doc}${acts ? `<div class="lab">Activity on this job</div><table>${acts}</table>` : ''}`,
    rail: railFor(j) };
};
function quoteDoc(j, W, isInv) {
  const c = custOf(j), no = isInv ? j.invNo : (j.quoteNo || 'Q' + j.id.slice(1));
  const qr = isInv && j.einv === 'valid' ? `<div style="display:flex;gap:12px;align-items:center;margin-top:16px">${fakeQr(no)}<small>LHDN MyInvois validation QR<br>Example only, not a real validation link</small></div>` : '';
  return `<div class="doc"><div class="head"><div><img src="logo-full.png" alt="CHN Parts"><small>China wheel loader and machinery parts<br>Johor Bahru, Malaysia</small></div><div style="text-align:right"><b>${isInv ? W.invoice : W.quote}</b><br><small>${isInv ? W.invno : W.no}: ${esc(no)}<br>${W.date}: 5 Dec 2026</small></div></div>
    <p><small>${W.to}</small><br><b>${esc(c.name)}</b><br>${esc(c.contact)}<br>${esc(c.city)}${isInv ? `<br><small>TIN: ${esc(c.tin || '—')}</small>` : ''}</p>
    <table><tr><th>${W.item}</th><th>${W.partno}</th><th class="num">${W.qty}</th><th class="num">${W.unit}</th><th class="num">${W.amt}</th></tr>${j.lines.map(l => { const p = part(l.part); return `<tr><td>${esc(p.name)}</td><td>${esc(p.no)}</td><td class="num">${l.qty}</td><td class="num">${RM(p.price)}</td><td class="num">${RM(lineTotal(l))}</td></tr>`; }).join('')}<tr class="total"><td colspan="4">${W.total}</td><td class="num">${RM(total(j))}</td></tr></table>
    <p><small>${W.valid}<br>${W.pay[c.terms === 'monthly' ? 'monthly' : 'full']}</small></p>${qr}</div>`;
}
function fakeQr(seed) {
  let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  let cells = ''; const n = 21;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
    let on;
    if (finder) { const fx = x > 13 ? x - 14 : x, fy = y > 13 ? y - 14 : y; on = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5); }
    else { h = (h * 1103515245 + 12345) >>> 0; on = (h >> 16) & 1; }
    if (on) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  return `<svg viewBox="-1 -1 23 23" width="84" height="84" style="background:#fff" aria-label="Example QR code"><g fill="#10282E">${cells}</g></svg>`;
}

V.invoices = () => {
  const inv = ST.jobs.filter(j => ['invoice', 'done'].includes(j.stage));
  const r = j => row(`href="#/job/${j.id}"`, [j.invNo || '—', title(j)], custOf(j).name, [j.stage === 'done' ? 'E-invoice valid' : needWord(j), j.einv === 'rejected'], j.stage === 'done' ? (custOf(j).terms === 'monthly' ? 'Monthly statement' : 'Paid') : j.deliveredAt ? 'Delivered ' + j.deliveredAt : '');
  const monthly = Object.entries(ST.cust).filter(([, c]) => c.terms === 'monthly');
  return { work: `<h1>Invoices</h1><p class="sub">Every invoice goes to LHDN MyInvois first (simulated here). Monthly-account customers get one statement at month end.</p>`
      + group('To invoice or fix', inv.filter(j => j.stage === 'invoice').map(r), 'Nothing to invoice.') + group('Done', inv.filter(j => j.stage === 'done').map(r), 'None yet.')
      + group('Monthly accounts', monthly.map(([k, c]) => `<div class="row"><span class="two"><b>${esc(c.name)}</b><span>December statement: ${RM(ST.jobs.filter(j => j.cust === k && j.stage === 'done').reduce((s, j) => s + total(j), 0))} so far</span></span><button class="btn2 inline" data-do="stmt" data-v="${k}">Preview statement</button></div>`), 'None.'),
    rail: { facts: '<h2>Invoices</h2><p class="sub">Open a job to submit or fix its e-invoice.</p>', label: 'Nothing to do' } };
};

V.parts = () => {
  const q = (ST.sel.pq || '').toLowerCase();
  const list = ST.parts.filter(p => !q || (p.name + p.no + p.brand + p.cat).toLowerCase().includes(q));
  return { work: `<div class="titlebar"><h1>Parts</h1><label class="btn2 inline file">Import price list (CSV)<input type="file" id="pcsv" accept=".csv,text/csv,.txt" hidden></label></div><p class="sub">${ST.parts.length} parts. ${ST.pricesImported ? 'Prices from your imported price list.' : 'The products on chinaparts.asia with example prices. Import a CSV export from SQL Account to use real prices.'} Click a price to change it.</p>
    <label class="field" style="max-width:360px"><span class="flab">Find a part</span><input id="pq" value="${esc(ST.sel.pq || '')}" placeholder="Name, part no. or brand"></label>
    <div class="lab">Parts<span class="count">${list.length}</span></div><table class="arts"><tr><th>Code</th><th>Name</th><th>Part no.</th><th>Brand</th><th>Group</th><th class="num">Price (RM)</th><th class="num">Stock</th></tr>${list.map(p => `<tr class="${p.price == null ? 'missing' : ''}"><td>${p.code}</td><td>${esc(p.name)}</td><td>${esc(p.no)}</td><td>${esc(p.brand)}</td><td>${esc(p.cat)}</td><td class="num"><input class="pin" data-code="${p.code}" inputmode="decimal" value="${p.price == null ? '' : p.price}" placeholder="No price" aria-label="Price of ${esc(p.name)} in RM"></td><td class="num">${p.stock}</td></tr>`).join('')}</table>`,
    rail: { facts: '<h2>Parts</h2><p class="sub">Only new quotes use a changed price. The agent never invents a price.</p>', label: 'Nothing to do' } };
};

V.customers = () => ({ work: `<h1>Customers</h1><p class="sub">Example customers in Johor and Singapore.</p><table><tr><th>Name</th><th>Contact</th><th>City</th><th>Language</th><th>Payment</th><th>TIN</th></tr>${Object.values(ST.cust).map(c => `<tr class="${c.tin ? '' : 'missing'}"><td>${esc(c.name)}</td><td>${esc(c.contact)}</td><td>${esc(c.city)}</td><td>${LANG[c.lang]}</td><td>${c.terms === 'monthly' ? 'Monthly account' : 'In full'}</td><td>${esc(c.tin || 'Missing')}</td></tr>`).join('')}</table>`,
  rail: { facts: '<h2>Customers</h2><p class="sub">A TIN is needed before an e-invoice can be valid.</p>', label: 'Nothing to do' } });

V.activity = () => ({ work: `<h1>Activity</h1><p class="sub">What you and the agent did. Every change can be undone for 10 seconds.</p><table><tr><th>When</th><th>Who</th><th>What</th></tr>${ST.log.map(l => `<tr><td>${esc(l[2])}</td><td>${esc(l[0])}</td><td>${esc(l[1])}</td></tr>`).join('')}</table>`,
  rail: { facts: '<h2>Agent</h2><p class="sub">Working. It reads new mail, matches parts and drafts quotes.</p>', label: 'Nothing to do' } });

V.settings = () => ({ work: `<h1>Settings</h1><div class="lab">What the agent may do alone</div><table>${Object.entries(ST.power).map(([k, v]) => `<tr><td><b>${k}</b></td><td><div class="seg seg3" style="margin:0">${['Always ask', 'Ask me first', 'Do it alone'].map(o => `<button data-do="power" data-k="${k}" data-v="${o}" aria-pressed="${v === o}" ${k === 'Quotes' && o !== 'Always ask' ? 'disabled title="Locked by the owner"' : ''}>${o}</button>`).join('')}</div></td></tr>`).join('')}</table>
    <div class="lab">Connections</div><table><tr><td><b>Mailbox</b></td><td>Live: chnpartss@gmail.com through your Gmail connector. Claude Haiku reads each new mail once. Replies go out only after you approve. The example jobs stay as they are.</td></tr><tr><td><b>LHDN MyInvois</b></td><td>Simulated. The client has a login and certificate; the real API comes later.</td></tr><tr><td><b>WhatsApp Business</b></td><td>Not connected. Added when the client has a WhatsApp Business number (phase 5).</td></tr><tr><td><b>SQL Account price list</b></td><td>Not connected. Parts use the website products with example prices.</td></tr></table>
    <div class="lab">Demo</div><div class="rows"><div class="row"><span class="two"><b>Start the demo again</b><span>Puts every job, price and mail back to the example data.</span></span><button class="btn2 inline" data-do="reset">Reset demo</button></div></div>`,
  rail: { facts: '<h2>Settings</h2><p class="sub">Quotes always ask, for everyone but the owner.</p>', label: 'Nothing to do' } });

/* ---------- chrome ---------- */
const NAVS = [['today', 'Today', 'today'], ['inbox', 'Inbox', 'inbox'], ['jobs', 'Jobs', 'project'], ['invoices', 'Invoices', 'invoices'], ['parts', 'Parts', 'articles'], ['customers', 'Customers', 'relations'], ['activity', 'Activity', 'activity'], ['settings', 'Settings', 'settings']];
function side(r) {
  const act = r === 'job' ? 'jobs' : r;
  const count = { today: needs().length, inbox: ST.jobs.filter(j => ['enquiry', 'price'].includes(j.stage)).length, invoices: ST.jobs.filter(j => j.stage === 'invoice').length };
  $('#side').innerHTML = `<div class="logo"><img class="mark" src="logo-mark.png" alt=""><img class="word" src="logo-word.png" alt="CHN Parts"><button class="sidebtn" data-do="sidemin" aria-label="Hide menu">${ic('collapse')}</button></div>
    <div class="navgroup">${NAVS.slice(0, 6).map(([k, l, i]) => `<a class="nav" href="#/${k}" ${k === act ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span>${count[k] ? `<b>${count[k]}</b>` : ''}</a>`).join('')}</div>
    <div class="navbottom">${NAVS.slice(6).map(([k, l, i]) => `<a class="nav" href="#/${k}" ${k === act ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span></a>`).join('')}<p style="font-size:12px;color:var(--mute);padding:8px 12px;margin:0">${ST.hideExamples ? 'Replies go out only when you approve.' : 'Example jobs send nothing. Live Gmail jobs send real mail, only when you approve.'}</p></div>`;
  document.querySelector('.app').classList.toggle('side-min', !!ST.sideMin);
}
let CUR = null;
function go(h) { if (location.hash === h) render(); else location.hash = h; }
function render() {
  const [, r = 'today', a] = location.hash.split('/');
  const v = (V[r] || V.today)(a); CUR = v;
  const R = v.rail || {};
  $('#page').className = 'page' + (ST.railMin ? ' rail-min' : '');
  $('#page').innerHTML = `<section class="work${v.full ? ' full' : ''}" id="work">${v.work}</section>` + (ST.railMin
    ? `<aside class="rail strip"><button class="railbtn" data-do="railmin" aria-label="Show panel">‹</button><span class="striplabel">Panel</span></aside>`
    : `<aside class="rail${!R.enabled && !R.decide ? ' idle' : ''}" aria-label="Decision"><button class="railbtn" data-do="railmin" aria-label="Hide panel">›</button><div class="facts">${R.facts || ''}</div>${R.decide ? `<div class="decide">${R.decide}</div>` : ''}
      ${ST.toast ? `<div class="toast" role="status"><span>${esc(ST.toast.text)}</span>${ST.toast.undo && undoSnap ? '<button data-do="undo">Undo</button>' : ''}</div>` : ''}
      <div class="hint">${esc(R.hint || '')}</div><button class="anchor" id="anchor" ${!R.enabled ? 'disabled' : ''}>${esc(R.label || 'Nothing to do')}${R.enabled ? '<kbd>⏎</kbd>' : ''}</button></aside>`);
  side(r);
  document.querySelectorAll('.rail textarea').forEach(t => { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; });
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  if (e.target.closest('#anchor')) { CUR && CUR.rail && CUR.rail.enabled && CUR.rail.act && CUR.rail.act(); return; }
  const t = e.target.closest('[data-do]'); if (!t) return;
  const v = t.dataset.v, d = t.dataset.do;
  if (t.tagName === 'A' && d !== 'src') e.preventDefault();
  if (d === 'sel') { ST.sel[t.dataset.r] = v; ST.form = {}; ST.sel.src = null; if (matchMedia('(max-width: 900px)').matches) setTimeout(() => { const r = document.querySelector(t.dataset.r === 'inbox' ? '.mailread' : '.rail'); r && r.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); }
  else if (d === 'pick') ST.form.pick = v;
  else if (d === 'paid') ST.form.paid = v;
  else if (d === 'src') { e.preventDefault(); ST.sel.src = ST.sel.src === +v ? null : +v; }
  else if (d === 'dlang') { const [, , id] = location.hash.split('/'); ST.docLang[id] = v; }
  else if (d === 'itab') { ST.sel.inboxTab = v; ST.sel.inbox = null; }
  else if (d === 'power') ST.power[t.dataset.k] = v;
  else if (d === 'undo') return undo();
  else if (d === 'railmin') ST.railMin = !ST.railMin;
  else if (d === 'sidemin') ST.sideMin = !ST.sideMin;
  else if (d === 'reset') { const keep = ST.live; localStorage.removeItem(KEY); ST = fresh(true); ST.live = { threads: (keep && keep.threads) || {}, other: [] }; ST.toast = { text: 'Example jobs loaded. Clear them in Settings when you are done.', undo: false }; }
  else if (d === 'remind') return change(() => log('You', `${v}: sent a reminder to ${custOf(job(v)).contact}`), `Reminder sent to ${custOf(job(v)).contact}`);
  else if (d === 'stmt') return change(() => {}, `Statement preview for ${ST.cust[v].name} (example only)`, false);
  else if (d === 'reply') {
    const j = job(v), c = custOf(j), words = { en: 'OK, please proceed. Thanks.', ms: 'OK, teruskan. Terima kasih.', zh: 'OK，请安排发货，谢谢。' };
    return change(() => { ST.incoming.unshift({ id: 'in-' + Date.now(), from: c.contact, subject: 'RE: ' + (j.quoteNo || ''), at: 'Today ' + now(), body: words[c.lang], job: j.id }); j.stage = 'order'; j.acceptedAt = 'Today ' + now(); log('Agent', `${j.id}: read "${words[c.lang]}" from ${c.contact} as a yes; made the order`); }, `${c.contact} said yes. The agent made the order.`, false);
  }
  save(); render();
});
document.addEventListener('input', e => {
  const id = e.target.id, f = ST.form;
  if (id === 'price') f.price = e.target.value; else if (id === 'cover') { f.cover = e.target.value; return; } else if (id === 'signer') f.signer = e.target.value; else if (id === 'tin') f.tin = e.target.value.trim(); else if (id === 'pq') { ST.sel.pq = e.target.value; } else return;
  const pos = e.target.selectionStart; render();
  const el = document.getElementById(id); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (x) {} }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') return go('#/today');
  if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && !e.target.closest('button,a')) { const a = $('#anchor'); if (a && !a.disabled) { e.preventDefault(); a.click(); } }
});
window.addEventListener('hashchange', () => { ST.sel.src = null; ST.form = {}; render(); });
document.querySelectorAll('[data-ic]').forEach(e => e.outerHTML = ic(e.dataset.ic));
render();
