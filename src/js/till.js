// The small till on the first page. It follows two offers a shop can set in Ginexa POS: buy 2 get 1 free, and a percentage off.
const till = document.getElementById('till');
const goods = [
  ['Zinger Burger', 490, 'red', 'deal'], ['Tikka Pizza', 1190, 'orange'], ['Chicken Karahi', 1650, 'green'],
  ['Biryani', 390, 'green'], ['Seekh Kabab', 450, 'brown'], ['Cold Coffee', 390, 'sea', 'happy'],
  ['Mint Margarita', 280, 'sea', 'happy'], ['Kulfi', 180, 'violet'], ['Gulab Jamun', 220, 'violet'],
];
const n = v => v.toLocaleString('en-US');
let bill = new Map(), number = 1;
const slip = el('div', { className: 'slip' }), done = el('button', { type: 'button', textContent: 'F12  Quick Cash' });
slip.setAttribute('aria-live', 'polite');
function draw() {
  slip.replaceChildren(el('p', {}, el('b', { textContent: 'YOUR SHOP' })), el('p', { textContent: 'Bill #' + number }), el('hr'));
  let sum = 0, saved = 0;
  for (const [i, q] of bill) {
    const [name, price, , offer] = goods[i];
    const off = offer === 'deal' ? Math.floor(q / 3) * price : offer === 'happy' ? Math.round(q * price * .2) : 0;
    sum += q * price - off; saved += off;
    slip.append(el('div', {}, el('span', { textContent: `${q} ${name}` }), el('span', { textContent: n(q * price) })));
    if (off) slip.append(el('div', { className: 'off' }, el('span', { textContent: offer === 'deal' ? 'Buy 2 get 1' : 'Happy hour' }), el('span', { textContent: '-' + n(off) })));
  }
  if (!bill.size) slip.append(el('p', { textContent: 'Tap a product' }));
  slip.append(el('hr'), el('div', { className: 'sum' }, el('span', { textContent: 'TOTAL' }), el('span', { textContent: n(sum) })));
  if (saved) slip.append(el('div', {}, el('span', { textContent: 'You saved' }), el('span', { textContent: n(saved) })));
  done.disabled = !bill.size;
}
const keys = el('div', { className: 'keys' });
goods.forEach(([name, price, colour], i) => {
  const b = el('button', { type: 'button' }, name, el('small', { textContent: 'Rs ' + n(price) }));
  b.style.setProperty('--c', colour === 'orange' ? '#a85f0a' : `var(--${colour})`);
  b.addEventListener('click', () => { bill.set(i, (bill.get(i) ?? 0) + 1); draw(); });
  keys.append(b);
});
keys.append(el('p', { className: 'hint', textContent: 'Try it: three Zinger Burgers, or a cold drink. The offers come by themselves.' }));
done.addEventListener('click', () => {
  slip.classList.add('out'); done.disabled = true;
  setTimeout(() => { bill = new Map(); number++; slip.classList.remove('out'); draw(); slip.classList.add('in'); setTimeout(() => slip.classList.remove('in'), 400); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 430);
});
till.replaceChildren(keys, el('div', { className: 'side' }, slip, done));
till.classList.add('till');
bill.set(0, 3); bill.set(5, 1); draw();
