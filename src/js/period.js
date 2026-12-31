// Monthly / yearly: shows the prices of the chosen one. Without JavaScript both are shown.
const period = document.getElementById('period');
const chosen = new URLSearchParams(location.search).get('period');
if (chosen === 'month' || chosen === 'year') period.querySelector(`[value=${chosen}]`).checked = true;
function showPeriod() { const v = period.querySelector(':checked').value; for (const e of document.querySelectorAll('[data-period]')) e.hidden = e.dataset.period !== v; }
period.addEventListener('change', showPeriod); showPeriod();
