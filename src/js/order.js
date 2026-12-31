const view = document.getElementById('order');
// Back from the payment page the address has no secret part; it was kept in this tab.
const back = new URLSearchParams(location.search).has('tracker');
let secret = location.hash.slice(1);
if (!secret) try { secret = sessionStorage.getItem('order') ?? ''; if (secret) history.replaceState(null, '', '/order/#' + secret); } catch { }
const head = { 'X-Order': secret };
const cash = (currency, n) => (currency === 'USD' ? '$' : currency === 'PKR' ? 'Rs ' : currency + ' ') + n.toLocaleString('en-US');
const NAMES = { new: 'Waiting for your payment', check: 'We are checking your payment', paid: 'Paid. We are making your licence key', done: 'Ready', cancelled: 'Cancelled' };
const say = (t, bad) => el('p', { className: 'msg' + (bad ? ' bad' : ''), textContent: t });
function form(label, name, value, button, hint, url) {
  const f = el('form', {}, el('label', {}, el('span', { textContent: label }), el('input', { name, value, required: true, autocomplete: 'off' }), el('span', { className: 'hint', textContent: hint })), el('p', { className: 'msg', hidden: true }), el('button', { type: 'submit', textContent: button }));
  onSend(f, url, show, head);
  return f;
}
async function show(o) {
  const row = (k, v) => [el('dt', { textContent: k }), el('dd', { textContent: v })];
  view.replaceChildren(el('h1', { textContent: 'Order ' + o.number }), el('p', { className: 'lead', textContent: NAMES[o.status] }),
    el('dl', { className: 'sum' }, ...row('Plan', `${o.plan}, ${o.period === 'month' ? 'monthly' : 'yearly'}`), ...row('Amount', view.dataset.currency + o.amount.toLocaleString('en-US')), ...row('Shop', o.shop), ...(o.key ? row('Code of the PC', o.pc || 'not given yet') : []), ...(o.reference ? row('Transaction number', o.reference) : [])),
    el('p', { className: 'quiet', textContent: 'Keep the link of this page (bookmark it). It is the only way back to your order' + (o.key ? ' and your key.' : '.') }));
  if (o.gateway && o.status === 'new') {
    const box = el('section', {}, el('h2', { textContent: 'Pay' })), note = say('', true); note.hidden = true; view.append(box);
    if (o.gateway.test) box.append(say('Test mode: no real money is taken.'));
    const acts = el('div', { className: 'acts' });
    for (const c of o.gateway.charges) {
      const b = el('button', { type: 'button', textContent: 'Pay ' + cash(c.currency, c.amount) });
      b.addEventListener('click', async () => {
        b.disabled = true; note.hidden = true;
        try { const p = await call('/api/order/pay', { currency: c.currency }, head); try { sessionStorage.setItem('order', secret); } catch { } location.href = p.redirect; }
        catch (e) { note.textContent = e.message; note.hidden = false; b.disabled = false; }
      });
      acts.append(b);
    }
    box.append(acts, note, el('p', { className: 'quiet', textContent: 'You pay on the page of Safepay. It shows the cards and other ways you can use.' + (o.gateway.charges.length > 1 ? ' Choose rupees for a card, bank or wallet of Pakistan.' : '') }));
  } else if (!o.gateway && (o.status === 'new' || o.status === 'check')) {
    const box = el('section'); view.append(box);
    try {
      const p = await call('/api/order/pay', {}, head);
      {
        box.append(el('h2', { textContent: 'Pay by transfer' }), el('p', { textContent: `Send the amount to one of these accounts and write ${o.number} as the note.` }),
          el('ul', { className: 'contacts' }, ...p.transfer.map(t => el('li', {}, el('b', { textContent: t.name }), el('br'), `${t.number} · ${t.title}`))),
          form('Transaction number', 'reference', o.reference, o.reference ? 'Change it' : 'I have paid', 'From the message or slip of your bank or wallet.', '/api/order/sent'));
      }
    } catch (e) { box.append(say(e.message, true)); }
  }
  if (!o.key && o.status === 'done') view.append(el('h2', { textContent: 'Your plan is active' }), el('p', { textContent: `Paid until ${o.until}. Counters with ERPNext need no licence key.` }), el('a', { className: 'btn', href: '/docs/connect-erpnext/', textContent: 'Connect ERPNext' }));
  if (o.key && !o.licence && o.status !== 'cancelled') view.append(el('h2', { textContent: 'Code of your PC' }), form('Code', 'pc', o.pc, o.pc ? 'Change the code' : 'Save the code', 'In Ginexa POS: Back office › Licence & backup. For several counters: the code of the server PC. The key works on this PC only.', '/api/order/pc'));
  if (o.licence) {
    const copy = el('button', { type: 'button', textContent: 'Copy the key' });
    copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(o.licence); copy.textContent = 'Copied'; } catch { copy.textContent = 'Please mark and copy it'; } });
    view.append(el('h2', { textContent: 'Your licence key' }), el('p', { className: 'key', textContent: o.licence }), copy,
      el('p', { textContent: `Paste it in Ginexa POS: Back office › Licence & backup › Activate.${o.until ? ' It is good until ' + o.until + '.' : ''}` }));
  }
}
async function load() {
  let o = await call('/api/order', undefined, head);
  await show(o);
  // Paid a moment ago? The payment company is asked a few times; its own message to us may be slower.
  if (o.gateway?.tried && o.status === 'new') for (let i = 0; i < (back ? 5 : 1); i++) {
    if (back) document.querySelector('.lead').textContent = 'Checking your payment …';
    if ((await call('/api/order/confirm', {}, head)).status !== 'new') return show(await call('/api/order', undefined, head));
    if (back) await new Promise(r => setTimeout(r, 3000));
  }
  if (back && o.status === 'new') document.querySelector('.lead').textContent = 'No payment has arrived yet. If you have paid, do not pay again; open this page a little later.';
}
load().catch(e => view.replaceChildren(el('h1', { textContent: 'Your order' }), say(e.message, true)));
addEventListener('hashchange', () => location.reload());
