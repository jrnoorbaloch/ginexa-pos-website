// Questions by topic. Without JavaScript all of them are shown.
const tabs = document.querySelector('.tabs'), asks = [...document.querySelectorAll('.faq [data-topic]')];
if (tabs) {
  const names = ['All', ...new Set(asks.map(a => a.dataset.topic))];
  tabs.append(...names.map((n, i) => el('button', { type: 'button', textContent: n, ariaPressed: String(!i) })));
  tabs.hidden = false;
  tabs.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    for (const x of tabs.children) x.ariaPressed = String(x === b);
    for (const a of asks) a.hidden = b.textContent !== 'All' && a.dataset.topic !== b.textContent;
    for (const h of document.querySelectorAll('.faq h2[data-of]')) h.hidden = b.textContent !== 'All' && h.dataset.of !== b.textContent;
    window.ScrollTrigger?.refresh();
  });
}
