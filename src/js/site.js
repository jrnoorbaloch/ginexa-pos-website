const burger = document.querySelector('.burger'), menu = document.getElementById('nav');
burger?.addEventListener('click', () => burger.setAttribute('aria-expanded', menu.classList.toggle('open')));

/** Calls the server; the message of an error can be shown as it is. */
async function call(url, data, headers = {}) {
  let r, v;
  try {
    r = await fetch(url, data === undefined ? { headers } : { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(data) });
    v = await r.json();
  } catch { throw new Error('No connection. Please try again.'); }
  if (!r.ok) throw Object.assign(new Error(v.error), { status: r.status });
  return v;
}
function el(tag, props = {}, ...children) { const e = Object.assign(document.createElement(tag), props); e.append(...children.filter(c => c != null)); return e; }
/** Sends a form; `done` gets the answer. */
function onSend(form, url, done, headers) {
  const msg = form.querySelector('.msg');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const b = form.querySelector('button[type=submit]'); b.disabled = true; msg.hidden = true;
    try { await done(await call(url, Object.fromEntries(new FormData(form)), headers)); }
    catch (x) { msg.textContent = x.message; msg.className = 'msg bad'; msg.hidden = false; }
    b.disabled = false;
  });
}

const contact = document.getElementById('contact');
if (contact) {
  const topic = new URLSearchParams(location.search).get('topic');
  if (topic) contact.topic.value = topic.slice(0, 60);
  onSend(contact, '/api/contact', () => contact.replaceWith(el('p', { className: 'msg', tabIndex: -1, textContent: 'Thank you. Your message has arrived; we will answer you on the phone number or email you gave.' })));
}
