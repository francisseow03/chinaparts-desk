/* Step-by-step guide. Shown on the first visit; Skip goes straight to the desk. Settings or the menu can show it again. */
const GUIDE_KEY = 'chinaparts-guide-done';
const GSTEPS = [
  { t: 'Welcome to the CHN Parts desk', p: 'Customer enquiries come in by email. The desk reads them, finds the part and prepares the quote. You check and approve each step with one button.',
    art: () => `<div class="gflow">${['Mail', 'Part and price', 'Quote', 'Order', 'Delivery', 'Invoice'].map((s, i) => `<span class="gstep${i === 0 ? ' on' : ''}"><i>${i + 1}</i>${s}</span>`).join('')}</div>` },
  { t: 'Connect Gmail and the AI once', p: 'In Settings, connect the shop Gmail and paste a Gemini API key. Each phone or laptop does this once. The step-by-step for both is on the Settings page.',
    art: () => { const g = typeof mailMode === 'function' && mailMode(), a = typeof aiMode === 'function' && aiMode();
      return `<div class="gcard"><div class="gline"><b>Gmail</b><span class="pill ${g ? 'on' : ''}">${g ? 'set up' : 'not set up'}</span></div><div class="gline"><b>AI</b><span class="pill ${a ? 'on' : ''}">${a ? (aiName ? aiName() : 'set up') : 'not set up'}</span></div><a class="btn2 inline" href="#/settings" data-do="guide-go">Open Settings</a></div>`; } },
  { t: 'New mail lands in Inbox', p: 'Press Check for new mail, or leave the page open and it checks every 5 minutes. The AI reads each mail once: enquiries become jobs, other mail goes to Other mail.',
    art: () => `<div class="gcard"><div class="gline"><b>Tan Ah Hock</b><small>询价：柳工856启动继电器</small><span class="gtag">New enquiry</span></div><div class="gline"><b>Encik Azman</b><small>Pad brek 2V9136 segera</small><span class="gtag">New enquiry</span></div><div class="gline mute"><b>Shopee</b><small>Weekly seller report</small><span class="gtag">Other</span></div></div>` },
  { t: 'Today shows what needs you', p: 'Each line is one job and its next step. Pick a line: the panel on the right (below on a phone) shows what the AI read and one orange button for the next step.',
    art: () => `<div class="gsplit"><div class="gcard"><div class="gline sel"><b>Starter relay</b><small>Tan Hock Construction</small><span class="gtag">Check the part</span></div><div class="gline"><b>Brake pad</b><small>Ladang Sri Muda</small><span class="gtag">Quote to approve</span></div></div><div class="gcard gpanel"><small>Which part is it?</small><div class="gopt on">CLG856 starter relay</div><div class="gopt">Electrical parts</div><span class="ganchor">Use this part</span></div></div>` },
  { t: 'Check the part and the price', p: 'Confirm the part the AI matched. If the part has no price yet, type it: it is saved to Parts for next time. The AI never makes up a price.',
    art: () => `<div class="gcard gpanel"><small>No price for ZF selector valve. Price per unit (RM)</small><div class="ginput">2450</div><span class="ganchor">Make quote with RM 2,450.00</span></div>` },
  { t: 'Approve the quote', p: 'Read the cover mail in the customer\'s language and press Approve and send quote. It goes by Gmail with the quote PDF after 10 seconds. Press Undo to stop it.',
    art: () => `<div class="gcard gpanel"><small>Cover mail to Mr Tan, in Chinese</small><div class="gmail">陈亚福 您好，<br>感谢您的询价。附上我们的报价单 Q2612-001。</div><div class="gtoast">Quotation Q2612-001 goes by Gmail in a few seconds <b>Undo</b></div><span class="ganchor">Approve and send quote</span></div>` },
  { t: 'Reply, order, delivery, invoice', p: 'When the customer answers "OK", the AI turns it into an order. Confirm the order, mark the delivery, and send the invoice. The e-invoice check is simulated for now.',
    art: () => `<div class="gflow">${['Mail', 'Part and price', 'Quote', 'Order', 'Delivery', 'Invoice'].map((s, i) => `<span class="gstep${i <= 5 ? ' done' : ''}${i === 5 ? ' on' : ''}"><i>${i < 5 ? '✓' : i + 1}</i>${s}</span>`).join('')}</div>` },
  { t: 'Keep the prices up to date', p: 'On Parts, click any price to change it, or import a CSV price list exported from SQL Account. New quotes use the new prices.',
    art: () => `<div class="gcard"><div class="gline"><b>WP6G valve tappet</b><small>12273399</small><span class="ginput sm">48.00</span></div><div class="gline"><b>Brake pad</b><small>2V9136</small><span class="ginput sm">85.00</span></div><span class="btn2 inline">Import price list (CSV)</span></div>` },
  { t: 'You are ready', p: 'Send a test enquiry to the shop mailbox from another address, then press Check for new mail in Inbox. You can see this guide again from Settings.',
    art: () => `<img class="glogo" src="logo-full.png" alt="CHN Parts">` },
];
let gIx = 0;
function guideOpen(start) { gIx = start || 0; guideDraw(); }
function guideClose(go) {
  localStorage.setItem(GUIDE_KEY, '1');
  const el = document.getElementById('guide'); if (el) el.remove();
  document.body.classList.remove('guide-on');
  if (go) location.hash = go;
}
function guideDraw() {
  let el = document.getElementById('guide');
  if (!el) { el = document.createElement('div'); el.id = 'guide'; el.className = 'guide'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'gtitle'); document.body.appendChild(el); document.body.classList.add('guide-on'); }
  const s = GSTEPS[gIx], last = gIx === GSTEPS.length - 1;
  el.innerHTML = `<div class="gbox">
    <div class="ghead"><span class="gcount">Step ${gIx + 1} of ${GSTEPS.length}</span><button class="gskip" data-g="skip">Skip guide →</button></div>
    <div class="gart">${s.art()}</div>
    <h2 id="gtitle">${s.t}</h2><p>${s.p}</p>
    <div class="gdots">${GSTEPS.map((_, i) => `<button data-g="dot" data-i="${i}" aria-label="Step ${i + 1}" ${i === gIx ? 'aria-current="step"' : ''}></button>`).join('')}</div>
    <div class="gnav"><button class="btn2 inline" data-g="back" ${gIx ? '' : 'disabled'}>Back</button><button class="ganchor big" data-g="${last ? 'done' : 'next'}">${last ? 'Start using the desk' : 'Next'}</button></div></div>`;
  const b = el.querySelector('[data-g=next],[data-g=done]'); if (b) b.focus();
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-g]');
  if (g) {
    const a = g.dataset.g;
    if (a === 'skip') guideClose('#/today');
    else if (a === 'done') { const set = typeof mailMode === 'function' && mailMode() && aiMode(); guideClose(set ? '#/inbox' : '#/settings'); }
    else if (a === 'next') { gIx++; guideDraw(); }
    else if (a === 'back') { gIx = Math.max(0, gIx - 1); guideDraw(); }
    else if (a === 'dot') { gIx = +g.dataset.i; guideDraw(); }
    return;
  }
  const t = e.target.closest('[data-do=guide],[data-do=guide-go]');
  if (t && t.dataset.do === 'guide') { e.preventDefault(); guideOpen(0); }
  else if (t && t.dataset.do === 'guide-go') { e.preventDefault(); guideClose('#/settings'); }
});
document.addEventListener('keydown', e => {
  if (!document.getElementById('guide')) return;
  if (e.key === 'Escape') { e.stopImmediatePropagation(); guideClose('#/today'); }
  else if (e.key === 'ArrowRight' && gIx < GSTEPS.length - 1) { gIx++; guideDraw(); }
  else if (e.key === 'ArrowLeft' && gIx > 0) { gIx--; guideDraw(); }
  else if (e.key === 'Enter') e.stopImmediatePropagation();
}, true);
if (!localStorage.getItem(GUIDE_KEY)) guideOpen(0);
