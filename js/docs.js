const box = document.getElementById('find'), found = document.getElementById('found');
let pages;
box.addEventListener('input', async () => {
  const words = box.value.toLowerCase().split(/\s+/).filter(Boolean);
  found.hidden = !words.length;
  if (!words.length) return;
  try { pages ??= await (await fetch('/ginexa-pos-website/js/search.json')).json(); } catch { found.textContent = 'The search does not work without a connection.'; return; }
  const hits = pages.map(p => {
    const t = p.t.toLowerCase(), all = (p.t + ' ' + p.g + ' ' + p.d + ' ' + p.x).toLowerCase();
    return { p, s: words.every(w => all.includes(w)) ? words.reduce((s, w) => s + (t.includes(w) ? 50 : 0) + (p.d.toLowerCase().includes(w) ? 10 : 0) + Math.min(9, all.split(w).length), 0) : 0 };
  }).filter(h => h.s).sort((a, b) => b.s - a.s).slice(0, 8);
  found.replaceChildren(...(hits.length ? hits.map(({ p }) => {
    const at = Math.max(0, p.x.toLowerCase().indexOf(words[0]) - 40);
    return el('a', { href: p.u }, p.t, el('small', { textContent: (at ? '… ' : '') + p.x.slice(at, at + 120) + ' …' }));
  }) : [el('p', { textContent: 'Nothing found. Try one simple word, for example: printer.' })]));
});
box.addEventListener('keydown', e => { if (e.key === 'Escape') { found.hidden = true; } else if (e.key === 'ArrowDown' && !found.hidden) { e.preventDefault(); found.querySelector('a')?.focus(); } else if (e.key === 'Enter') found.querySelector('a')?.click(); });
found.addEventListener('keydown', e => { const go = { ArrowDown: 'nextElementSibling', ArrowUp: 'previousElementSibling' }[e.key]; if (go) { e.preventDefault(); (document.activeElement[go] ?? box).focus(); } else if (e.key === 'Escape') { found.hidden = true; box.focus(); } });
document.addEventListener('click', e => { if (!e.target.closest('.finder')) found.hidden = true; });

// Recently viewed: kept only in this browser.
const here = document.querySelector('article[data-title]'), recent = document.getElementById('recent');
if (here) try {
  const old = JSON.parse(localStorage.getItem('recent') ?? '[]').filter(r => r.u !== location.pathname);
  for (const r of old.slice(0, 5)) recent.append(el('a', { href: r.u, textContent: r.t }));
  recent.hidden = !old.length;
  localStorage.setItem('recent', JSON.stringify([{ u: location.pathname, t: here.dataset.title }, ...old].slice(0, 6)));
} catch { }
