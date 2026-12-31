// Makes the website: src/ + site.json → dist/. No packages needed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { icon, icons, sign } from './icons.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** The small part of Markdown the documentation uses: ## ###, lists, 1. steps, tables, > notes, ``` code, **bold**, *names*, `code`, [links](/x/). */
export function markdown(src) {
  const inline = t => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[\s(|])\*([^*\s](?:[^*]*[^*\s])?)\*(?!\w)/g, '$1<em>$2</em>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
  const id = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const out = [], heads = [], lines = src.replace(/\r/g, '').split('\n');
  for (let i = 0; i < lines.length;) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if (l.startsWith('```')) { const c = []; for (i++; i < lines.length && !lines[i].startsWith('```'); i++) c.push(lines[i]); i++; out.push(`<pre tabindex="0"><code>${esc(c.join('\n'))}</code></pre>`); continue; }
    if ((m = /^(##+) (.+)/.exec(l))) { const n = m[1].length; if (n === 2) heads.push([id(m[2]), m[2]]); out.push(`<h${n} id="${id(m[2])}">${inline(m[2])}</h${n}>`); i++; continue; }
    if ((m = /^!\[([^\]]*)\]\(([^)]+)\)/.exec(l))) { out.push(`<img class="shot" src="${m[2]}" alt="${esc(m[1])}" loading="lazy">`); i++; continue; }
    if (l.startsWith('|')) {
      const rows = []; for (; lines[i]?.startsWith('|'); i++) rows.push(lines[i].slice(1).replace(/\|\s*$/, '').split('|').map(c => inline(c.trim())));
      out.push(`<div class="scroll" tabindex="0"><table><thead><tr>${rows[0].map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.slice(2).map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue;
    }
    if (/^(- |\d+\. )/.test(l)) {
      const tag = l.startsWith('- ') ? 'ul' : 'ol', items = [];
      for (; i < lines.length && /^(- |\d+\. |  \S)/.test(lines[i]); i++) { if (lines[i].startsWith('  ')) items[items.length - 1] += ' ' + lines[i].trim(); else items.push(lines[i].replace(/^(- |\d+\. )/, '')); }
      out.push(`<${tag}>${items.map(t => `<li>${inline(t)}</li>`).join('')}</${tag}>`); continue;
    }
    if (l.startsWith('> ')) { const t = []; for (; lines[i]?.startsWith('> '); i++) t.push(lines[i].slice(2)); out.push(`<div class="note">${icon('info')}<span>${inline(t.join(' '))}</span></div>`); continue; }
    const t = []; for (; i < lines.length && lines[i].trim() && !/^(##|- |\d+\. |\||> |```|!\[)/.test(lines[i]); i++) t.push(lines[i].trim());
    if (!t.length) throw new Error('Cannot read: ' + l);
    out.push(`<p>${inline(t.join(' '))}</p>`);
  }
  return { html: out.join('\n'), heads };
}

function front(file) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(fs.readFileSync(file, 'utf8'));
  if (!m) throw new Error(file + ' has no head (--- title: … ---).');
  return { ...Object.fromEntries(m[1].split(/\r?\n/).map(l => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()])), body: m[2] };
}

export const symbol = c => ({ USD: '$', PKR: 'Rs ' })[c] ?? c + ' ';
export const money = (site, n) => symbol(site.currency) + Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

const TOPICS = {
  'Start here': { icon: 'rocket', text: 'Install the program, try the demo and set up your shop.' },
  'Selling': { icon: 'cart', text: 'The sale screen, payments, refunds, credit and closing the day.' },
  'Restaurant': { icon: 'table', text: 'Tables, add-ons, kitchen tickets and the kitchen screen.' },
  'Retail and tickets': { icon: 'barcode', text: 'Barcodes, scales, labels, batches and printed tickets.' },
  'Back office': { icon: 'chart', text: 'Products, stock, purchases, expenses, offers and reports.' },
  'Several counters': { icon: 'server', text: 'One server PC for all counters of a shop.' },
  'ERPNext': { icon: 'cloud', text: 'Connect your ERPNext and keep the sales in sync.' },
  'Settings': { icon: 'gear', text: 'Users, printers, receipts, backups and the licence.' },
  'Problems': { icon: 'help', text: 'What to look at first when something does not work.' },
};

export function build({ site = JSON.parse(fs.readFileSync(path.join(here, 'site.json'), 'utf8')), out = path.join(here, 'dist'), log = console.log, preview = '' } = {}) {
  // a preview has only the pages, no server: no orders, no messages, no installer. `preview` is the folder it is opened in, such as /name
  if (preview) site = { ...site, gateway: false, transfer: [] };
  const src = path.join(here, 'src'), c = site.contact, warn = [];
  fs.rmSync(out, { recursive: true, force: true });
  for (const d of ['img', 'css', 'js', 'font']) fs.cpSync(path.join(src, d), path.join(out, d), { recursive: true });
  const priced = p => ['month', 'year'].filter(t => p.price[t] > 0);
  const canBuy = site.plans.some(p => priced(p).length) && (site.transfer.length > 0 || site.gateway === true);
  const off = p => priced(p).length === 2 ? Math.floor(100 - p.price.year / p.price.month / 12 * 100) : 0; // yearly instead of monthly, in percent
  const least = Math.min(...site.plans.map(off));
  const wa = c.whatsapp.replace(/\D/g, '');

  const NAV = [['/features/', 'Features'], ['/pricing/', 'Pricing'], ['/erpnext/', 'ERPNext'], ['/docs/', 'Help'], ['/faq/', 'Questions'], ['/contact/', 'Contact']];
  const plan = id => site.plans.find(p => p.id === id);
  const parts = {
    version: site.installer.version, size: site.installer.sizeMb, file: site.installer.file, sha256: site.installer.sha256,
    ...Object.fromEntries(site.plans.flatMap(p => [
      ['price.' + p.id, ['month', 'year'].map(t => `<div data-period="${t}">` + (!(p.price[t] > 0) ? '<p class="cost"><b class="price">Ask us</b></p>'
        : t === 'year' ? `<p class="cost">${off(p) > 0 ? `<s><span class="sr">Instead of </span>${esc(money(site, p.price.month))}</s>` : ''}<b class="price">${esc(money(site, p.price.year / 12))}</b><span>/month</span></p>`
          : `<p class="cost"><b class="price">${esc(money(site, p.price.month))}</b><span>/month</span></p>`) + '</div>').join('')],
      ['today.' + p.id, priced(p).map(t => `<p class="today" data-period="${t}">Today you pay ${esc(money(site, p.price[t]))} for ${t === 'year' ? '12 months' : 'one month'}. It does not renew by itself.</p>`).join('')],
      ['off.' + p.id, off(p) > 0 ? `<span class="off" data-period="year">${off(p)}% off</span>` : ''],
      ['buy.' + p.id, ['month', 'year'].map(t => p.price[t] > 0 && canBuy ? `<a class="btn" data-period="${t}" href="/buy/?plan=${p.id}&amp;period=${t}">Choose plan</a>` : `<a class="btn" data-period="${t}" href="/contact/?topic=${encodeURIComponent(`Price: ${p.name}, ${t === 'month' ? 'monthly' : 'yearly'}`)}">${p.price[t] > 0 ? 'Ask about this plan' : 'Ask for the price'}</a>`).join('')],
      ['option.' + p.id, priced(p).length ? `<label class="pick"><input type="radio" name="plan" value="${p.id}"${p.key === false ? ' data-nokey' : ''} required><span><b>${esc(p.name)}</b>${priced(p).map(t => ` <span data-period="${t}">${esc(money(site, p.price[t]))} for ${t === 'year' ? '12 months' : 'one month'}</span>`).join('')}</span></label>` : ''],
    ])),
    contactlist: [
      c.whatsapp && `<li><span>WhatsApp</span><a href="https://wa.me/${wa}">${esc(c.whatsapp)}</a></li>`,
      c.phone && `<li><span>Phone</span><a href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}">${esc(c.phone)}</a></li>`,
      c.email && `<li><span>Email</span><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>`,
      c.address && `<li><span>Address</span>${esc(c.address)}</li>`,
    ].filter(Boolean).join(''),
    ...Object.fromEntries(icons.map(n => ['i.' + n, icon(n)])), sign, helppages: String(Math.floor(fs.readdirSync(path.join(src, 'docs')).filter(f => f.endsWith('.md')).length / 5) * 5),
    currency: symbol(site.currency), yearly: least > 0 ? ` <em>save ${least}%</em>` : '', company: esc(c.company), refund: String(site.refundDays ?? ''),
  };
  const fill = t => t.replace(/\{\{([\w.0-9]+)\}\}/g, (_, k) => { if (!(k in parts)) throw new Error('Unknown {{' + k + '}}'); return parts[k]; });

  const offline = b => b.replace(/<form id="contact">[\s\S]*?<\/form>/, '<p class="msg">This is a preview of the website. Messages cannot be sent from here yet.</p>')
    .replace(/<a class="btn" href="\/download\/\{\{file\}\}">[\s\S]*?<\/a>/, '<span class="msg">This is a preview of the website. The installer is not here yet.</span>');

  const urls = [];
  function page(url, { title, description = '', body, cls = '', script = '', hidden, bar, motion = !hidden && cls !== 'docs' }) {
    const home = url === '/';
    // a page that starts with its title gets it in a dark room; pages of the shop only get a strip for the menu
    if (bar) body = '<section class="room head bar"></section>' + body;
    else body = body.replace(/^\s*<div class="wrap page([^"]*)"><h1>([\s\S]*?)<\/h1>\s*(<p class="lead">[\s\S]*?<\/p>)?/, (_, c, h, l = '') => `<section class="room head solo"><div class="wrap"><div><h1 data-in>${h}</h1>${l.replace('<p', '<p data-in')}</div></div></section>\n<div class="wrap page${c}">`);
    const nav = NAV.map(([h, t]) => `<a href="${h}"${url.startsWith(h) ? ' aria-current="page"' : ''}>${t}</a>`).join('');
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(home ? title : title + ' – Ginexa POS')}</title>
<meta name="description" content="${esc(description)}">
${hidden || preview ? '<meta name="robots" content="noindex">' : ''}${site.url && !hidden ? `<link rel="canonical" href="${site.url}${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${site.url}/img/sale.png">` : ''}
<link rel="icon" href="/img/favicon.ico">
<link rel="stylesheet" href="/css/site.css">
${motion ? '<script src="/js/early.js"></script>\n' : ''}<script src="/js/site.js" defer></script>${motion ? ['gsap/gsap.min.js', 'gsap/ScrollTrigger.min.js', 'gsap/ScrollSmoother.min.js'].map(s => `\n<script src="/js/${s}" defer></script>`).join('') : ''}${script.split(' ').filter(Boolean).map(s => `\n<script src="/js/${s}" defer></script>`).join('')}${motion ? '\n<script src="/js/motion.js" defer></script>' : ''}
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to the content</a>
<header class="top"><div class="wrap">
<a class="logo" href="/">${sign}Ginexa POS</a>
<button class="burger" aria-expanded="false" aria-controls="nav">Menu</button>
<nav id="nav" aria-label="Main">${nav}<a class="btn small" href="/download/">${icon('download')}Get the demo</a></nav>
</div></header>
${motion ? '<div id="smooth-wrapper"><div id="smooth-content">' : ''}
<main id="main">
${body}
</main>
<footer class="room"><div class="wrap">
<div><a class="logo" href="/">${sign}Ginexa POS</a><p>Point of sale for restaurants, shops and ticket counters on Windows. Made by ${esc(c.company)}.</p></div>
<div><b>Product</b><a href="/features/">Features</a><a href="/pricing/">Pricing</a><a href="/erpnext/">With ERPNext</a><a href="/download/">Download</a></div>
<div><b>Help</b><a href="/docs/">Documentation</a><a href="/faq/">Questions</a><a href="/contact/">Contact</a></div>
<div><b>Legal</b><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a>${site.refundDays != null ? '<a href="/refunds/">Refunds</a>' : ''}</div>
</div></footer>${motion ? '\n</div></div>' : ''}
</body>
</html>
`;
    const f = url === '/404.html' ? path.join(out, '404.html') : path.join(out, url, 'index.html');
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, html);
    if (!hidden) urls.push(url);
  }

  for (const f of fs.readdirSync(path.join(src, 'pages')).filter(f => f.endsWith('.html'))) {
    const name = f.slice(0, -5), p = front(path.join(src, 'pages', f));
    if (preview && ['buy', 'order', 'admin'].includes(name)) continue;
    if (name === 'refunds' && site.refundDays == null) continue;
    page(name === 'home' ? '/' : name === '404' ? '/404.html' : `/${name}/`, { ...p, body: fill(preview ? offline(p.body) : p.body) });
  }

  // documentation: files are named 01-install.md; the head has title, group, description
  const docs = fs.readdirSync(path.join(src, 'docs')).filter(f => f.endsWith('.md')).sort().map(f => {
    const d = front(path.join(src, 'docs', f)), m = markdown(fill(d.body));
    return { ...d, ...m, url: `/docs/${f.replace(/^\d+-|\.md$/g, '')}/` };
  });
  const groups = [...new Set(docs.map(d => d.group))].map(name => ({ name, url: `/docs/topic-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}/`, docs: docs.filter(d => d.group === name), ...TOPICS[name] }));
  const finder = (hint = 'Search the help') => `<div class="finder"><label class="find"><span class="sr">Search the help</span>${icon('search')}<input type="search" id="find" autocomplete="off" placeholder="${hint}"></label><div id="found" hidden></div></div>`;
  const strip = '<section class="room head bar"></section>', helpbar = (g, last) => `${strip}<div class="wrap helpbar"><p class="crumb"><a href="/docs/">Help Center</a> › ${last ? `<a href="${g.url}">${esc(g.name)}</a> › ${esc(last)}` : esc(g.name)}</p>${finder()}</div>`;
  const words = d => new Set((d.title + ' ' + d.description).toLowerCase().match(/[a-z]{4,}/g));
  docs.forEach((d, i) => {
    const g = groups.find(g => g.name === d.group), a = docs[i - 1], b = docs[i + 1];
    // related: what the text links to, then pages that share words
    const linked = [...d.html.matchAll(/href="(\/docs\/[^"#]+)/g)].map(m => m[1]), mine = words(d);
    const related = docs.filter(x => x !== d && x !== a && x !== b).map(x => [x, (linked.includes(x.url) ? 9 : 0) + (x.group === d.group ? 1 : 0) + [...words(x)].filter(w => mine.has(w)).length]).sort((p, q) => q[1] - p[1]).slice(0, 5).map(x => x[0]);
    page(d.url, {
      title: d.title, description: d.description, cls: 'docs', script: 'docs.js',
      body: `${helpbar(g, d.title)}
<div class="wrap doc"><aside><nav aria-label="Articles in this section"><h2>Articles in this section</h2>${g.docs.map(x => `<a href="${x.url}"${x === d ? ' aria-current="page"' : ''}>${esc(x.title)}</a>`).join('')}<a class="all" href="/docs/">All topics</a></nav></aside>
<article data-title="${esc(d.title)}"><h1>${esc(d.title)}</h1>
<div class="by">${sign}<span><b>Ginexa Support</b>For version ${esc(site.installer.version)} · ${Math.max(1, Math.round(d.html.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 200))} min to read</span></div>
<p class="lead">${esc(d.description)}</p>
${d.heads.length > 2 ? `<nav class="toc" aria-label="On this page"><b>On this page</b><ul>${d.heads.map(([h, t]) => `<li><a href="#${h}">${esc(t)}</a></li>`).join('')}</ul></nav>` : ''}
${d.html}
<nav class="pager" aria-label="More pages">${a ? `<a href="${a.url}"><span>Previous</span>${esc(a.title)}</a>` : '<span></span>'}${b ? `<a href="${b.url}"><span>Next</span>${esc(b.title)}</a>` : ''}</nav>
<div class="stuck"><p><b>Still stuck?</b>Tell us what you did and what you see.</p><a class="btn" href="/contact/?topic=${encodeURIComponent('Help: ' + d.title)}">Ask us</a></div>
<div class="rel"><section><h2>Related articles</h2>${related.map(x => `<a href="${x.url}">${esc(x.title)}</a>`).join('')}</section><section id="recent" hidden><h2>Recently viewed</h2></section></div></article></div>`,
    });
  });
  for (const g of groups) page(g.url, {
    title: g.name, description: g.text, cls: 'docs', script: 'docs.js',
    body: `${helpbar(g)}<div class="wrap doc"><aside><nav aria-label="Topics"><h2>All topics</h2>${groups.map(x => `<a href="${x.url}"${x === g ? ' aria-current="page"' : ''}>${esc(x.name)}</a>`).join('')}</nav></aside>
<article><h1>${esc(g.name)}</h1><p class="lead">${esc(g.text)}</p><ul class="arts">${g.docs.map(d => `<li><a href="${d.url}"><b>${esc(d.title)}</b><span>${esc(d.description)}</span></a></li>`).join('')}</ul></article></div>`,
  });
  page('/docs/', {
    title: 'Help Center', description: 'Everything in Ginexa POS, step by step.', cls: 'docs', script: 'docs.js',
    body: `<section class="room head solo helphead"><div class="wrap"><div><h1>How can we help?</h1><p class="lead">Every screen of Ginexa POS, step by step.</p>${finder('Search: printer, refund, stock, static IP …')}<p class="pop">Popular: <a href="/docs/printers/">Printers</a><a href="/docs/products/">Products</a><a href="/docs/kitchen-screen/">Kitchen screen</a><a href="/docs/server/">Several counters</a></p></div></div></section>
<div class="wrap page"><ul class="topics">${groups.map(g => `<li><a href="${g.url}"><span class="disc">${icon(g.icon)}</span><b>${esc(g.name)}</b><small>${esc(g.text)}</small></a></li>`).join('')}</ul>
<div class="allarts">${groups.map(g => `<section><h2>${esc(g.name)}</h2>${g.docs.map(d => `<a href="${d.url}">${esc(d.title)}</a>`).join('')}</section>`).join('')}</div></div>`,
  });
  const plain = h => h.replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
  fs.writeFileSync(path.join(out, 'js/search.json'), JSON.stringify(docs.map(d => ({ u: d.url, t: d.title, g: d.group, d: d.description, x: plain(d.html) }))));

  fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nDisallow: /admin/\nDisallow: /order/\n${site.url ? `Sitemap: ${site.url}/sitemap.xml\n` : ''}`);
  if (site.url) fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${site.url}${u}</loc></url>`).join('')}</urlset>\n`);

  // every link and picture must exist
  const broken = [];
  for (const f of fs.readdirSync(out, { recursive: true }).filter(f => f.endsWith('.html'))) {
    const h = fs.readFileSync(path.join(out, f), 'utf8');
    for (const [, u] of h.matchAll(/(?:href|src)="(\/[^"]*|#[^"]*)"/g)) {
      const [p, hash] = u.split('?')[0].split('#');
      if (p === '/download/' + site.installer.file || (p === '/refunds/' && site.refundDays == null)) continue;
      const t = p ? path.join(out, p, p.endsWith('/') ? 'index.html' : '') : path.join(out, f);
      if (!fs.existsSync(t)) broken.push(`${f} → ${u}`);
      else if (hash && !u.includes('?') && !fs.readFileSync(t, 'utf8').includes(`id="${hash}"`)) broken.push(`${f} → ${u}`);
    }
  }
  if (broken.length) throw new Error('Broken links:\n' + broken.join('\n'));

  if (preview) {
    for (const f of fs.readdirSync(out, { recursive: true }).filter(f => /\.(html|css)$|search\.json$|docs\.js$/.test(f))) {
      const p = path.join(out, f);
      fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/((?:href|src)="|url\(|"u":"|fetch\(')\/(?!\/)/g, `$1${preview}/`));
    }
    fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
    fs.writeFileSync(path.join(out, '.nojekyll'), '');
  }

  if (!site.url) warn.push('url: the address of the website (for Google)');
  for (const p of site.plans) for (const t of ['month', 'year']) if (!(p.price[t] > 0)) warn.push(`plans: the price of "${p.name}" for a ${t}`);
  if (!site.transfer.length && !site.gateway) warn.push('transfer: accounts customers can pay to – ordering is off until then');
  if (!c.whatsapp && !c.phone && !c.email) warn.push('contact: WhatsApp, phone or email');
  if (site.refundDays == null) warn.push('refundDays: how many days a buyer can get the money back (0 = never)');
  if (site.gateway && site.currency === 'USD' && !(site.pkrRate > 0)) warn.push('pkrRate: rupees for one dollar, so that customers in Pakistan can pay in rupees');
  log(`${urls.length} pages, ${docs.length} of them help.` + (warn.length ? '\nStill empty in site.json:\n  - ' + warn.join('\n  - ') : ''));
  return { warn, urls };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const preview = process.argv[2] === '--preview' && process.argv[3];
  build(preview ? { preview: '/' + preview, out: path.join(here, 'dist-preview') } : {});
}
