const buy = document.getElementById('buy');
const want = new URLSearchParams(location.search).get('plan');
const picks = [...buy.querySelectorAll('[name=plan]')];
if (!picks.length) buy.replaceWith(el('p', { className: 'msg' }, 'Ordering online is not open yet. ', el('a', { href: '/contact/?topic=Price', textContent: 'Ask us for the price' }), '.'));
else {
  (picks.find(p => p.value === want) ?? (picks.length === 1 ? picks[0] : {})).checked = true;
  const check = () => { for (const p of picks) { const ok = !!p.closest('label').querySelector(`[data-period=${buy.period.value}]`); p.disabled = !ok; if (!ok) p.checked = false; p.closest('label').hidden = !ok; } document.getElementById('pcbox').hidden = !!picks.find(p => p.checked)?.matches('[data-nokey]'); };
  buy.addEventListener('change', check); check();
  onSend(buy, '/api/orders', r => { location.href = '/order/#' + r.token; });
}
