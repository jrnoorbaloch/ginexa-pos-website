const area = document.getElementById('admin');
const STATUS = { new: 'Not paid', check: 'Check the payment', paid: 'Make the key', done: 'Done', cancelled: 'Cancelled' };
const when = t => new Date(t).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
function login(text) {
  const f = el('form', {}, el('label', {}, el('span', { textContent: 'Password' }), el('input', { type: 'password', name: 'password', required: true, autocomplete: 'current-password' })), el('p', { className: 'msg bad', hidden: !text, textContent: text ?? '' }), el('button', { type: 'submit', textContent: 'Log in' }));
  onSend(f, '/api/admin/login', load);
  area.replaceChildren(el('h1', { textContent: 'Orders and messages' }), f);
}
async function load() {
  let d;
  try { d = await call('/api/admin/list'); } catch (e) { return login(e.status === 401 ? '' : e.message); }
  const act = (t, url, data, cls, ask) => { const b = el('button', { type: 'button', textContent: t, className: cls ?? '' }); b.addEventListener('click', async () => { if (ask && !confirm(ask)) return; try { await call(url, data); await load(); } catch (e) { alert(e.message); } }); return b; };
  area.replaceChildren(el('h1', { textContent: 'Orders and messages' }), act('Log out', '/api/admin/logout', {}, 'plain small'), el('h2', { textContent: `Orders (${d.orders.length})` }));
  for (const o of d.orders) {
    const s = el('details', { open: o.status === 'check' || o.status === 'paid' }, el('summary', { textContent: `${o.number} · ${o.shop} · ${o.plan}, ${o.period === "month" ? "monthly" : "yearly"} · ${STATUS[o.status]}` }));
    const row = (k, v) => v ? [el('dt', { textContent: k }), el('dd', { textContent: v })] : [];
    s.append(el('dl', { className: 'sum' }, ...row('Amount', area.dataset.currency + o.amount.toLocaleString('en-US')), ...row('Name', o.name), ...row('Phone', o.phone), ...row('Email', o.email), ...row('Code of the PC', o.key && (o.pc || 'not given yet')), ...row('Transaction number', o.reference), ...row('Ordered', when(o.at)), ...row('Paid', o.paidAt && when(o.paidAt)), ...row('Last day for the key', o.due), ...row('Good until', o.until)), el('p', {}, el('a', { href: o.link, target: '_blank', rel: 'noopener', textContent: 'Page of the customer' })));
    const acts = el('div', { className: 'acts' });
    if (o.status === 'new' || o.status === 'check') acts.append(act('The money has arrived', '/api/admin/paid', { id: o.id }, '', `${o.number}: is ${area.dataset.currency}${o.amount.toLocaleString('en-US')} really in the account?`));
    if (!o.licence && o.status !== 'cancelled') acts.append(act('Cancel the order', '/api/admin/cancel', { id: o.id }, 'plain', `Cancel ${o.number}?`));
    if (o.key && (o.status === 'paid' || o.status === 'done')) {
      const f = el('form', {}, el('input', { type: 'hidden', name: 'id', value: o.id }), el('label', {}, el('span', { textContent: o.licence ? 'Other licence key' : 'Licence key from LicenseMaker' }), el('textarea', { name: 'licence', required: true })), el('p', { className: 'msg', hidden: true }), el('button', { type: 'submit', textContent: 'Give it to the customer' }));
      onSend(f, '/api/admin/licence', load); s.append(f);
    }
    s.append(acts); area.append(s);
  }
  area.append(el('h2', { textContent: `Messages (${d.messages.filter(m => !m.done).length} new)` }));
  for (const m of d.messages) area.append(el('details', { open: !m.done }, el('summary', { textContent: `${when(m.at)} · ${m.name} · ${m.topic || 'Message'}` }), el('p', { textContent: m.contact }), el('p', { textContent: m.text, style: 'white-space:pre-wrap' }), act(m.done ? 'Not answered yet' : 'Answered', '/api/admin/message', { id: m.id, done: !m.done }, 'plain')));
}
load();
