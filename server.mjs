// Website of Ginexa POS: serves dist/, takes orders and messages, and has a small page for GinexaTech (/admin/).
// No packages needed. Settings (environment variables):
//   PORT            8080
//   HOST            127.0.0.1 (put nginx / Caddy with https in front)
//   DATA_DIR        folder of site.db (orders, messages). Back it up.
//   DOWNLOAD_DIR    folder with the installer
//   ADMIN_PASSWORD  at least 12 characters; without it /admin/ is closed
//   PAYMENT         name of a way to pay in payments.mjs ("transfer")
//   TRUST_PROXY     1 = the visitor's address comes from X-Forwarded-For, 0 = nothing in front
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { providers as builtIn } from './payments.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
// Public half of the licence keys (as in Core/Business/License.cs). The private half never comes near this server.
const PUBLIC_KEY = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE9UYOWbRlNPrRhI6OoeQGXO2j0zfJvkzd0BERxNCx08BJH9yWWHHcCYHIPb2qe3fbEhLxHBItfUwk3+pEzw0MnQ==';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.exe': 'application/octet-stream' };
const PC = /^[0-9A-F]{4}(-[0-9A-F]{4}){3}$/;

/** What is inside a licence key, or null when it is not genuine. */
export function readKey(key, publicKey = PUBLIC_KEY) {
  try {
    const [a, b, more] = String(key).replace(/\s/g, '').split('.');
    if (!b || more !== undefined) return null;
    const data = Buffer.from(a, 'base64');
    const pub = crypto.createPublicKey({ key: Buffer.from(publicKey, 'base64'), format: 'der', type: 'spki' });
    if (!crypto.verify('sha256', data, { key: pub, dsaEncoding: 'ieee-p1363' }, Buffer.from(b, 'base64'))) return null;
    const d = JSON.parse(data);
    return { pc: d.M, shop: d.S, until: d.U, counters: d.C };
  } catch { return null; }
}

/** Last day of a licence that runs `months` from `day` (yyyy-MM-dd). 31 January + 1 month = 28 or 29 February. */
export function lastDay(day, months) {
  const [y, m, d] = day.split('-').map(Number), end = new Date(Date.UTC(y, m + months, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, end))).toISOString().slice(0, 10);
}
export const MONTHS = { month: 1, year: 12 };

class Bad extends Error { constructor(message, status = 400) { super(message); this.status = status; } }

export function createSite(o = {}) {
  const env = process.env;
  const site = o.site ?? JSON.parse(fs.readFileSync(path.join(here, 'site.json'), 'utf8'));
  const dist = path.resolve(o.dist ?? path.join(here, 'dist'));
  const dataDir = o.dataDir ?? env.DATA_DIR ?? path.join(here, 'data');
  const downloads = path.resolve(o.downloads ?? env.DOWNLOAD_DIR ?? path.join(dataDir, 'download'));
  const adminPassword = o.adminPassword ?? env.ADMIN_PASSWORD ?? '';
  const publicKey = o.publicKey ?? PUBLIC_KEY;
  const trustProxy = (o.trustProxy ?? env.TRUST_PROXY) === '1';
  const pay = (o.providers ?? builtIn)[o.payment ?? env.PAYMENT ?? 'transfer']?.(o.env ?? env);
  if (!pay) throw new Error('PAYMENT is not a way to pay in payments.mjs.');
  if (adminPassword && adminPassword.length < 12) throw new Error('ADMIN_PASSWORD needs at least 12 characters.');

  fs.mkdirSync(dataDir, { recursive: true });
  const db = new DatabaseSync(path.join(dataDir, 'site.db'));
  db.exec(`PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, token TEXT NOT NULL UNIQUE, at TEXT NOT NULL, plan TEXT NOT NULL,
      amount INTEGER NOT NULL, shop TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL, pc TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL, reference TEXT NOT NULL DEFAULT '', paid_at TEXT, licence TEXT NOT NULL DEFAULT '', until TEXT, period TEXT NOT NULL DEFAULT 'year');
    CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, at TEXT NOT NULL, name TEXT NOT NULL, contact TEXT NOT NULL, topic TEXT NOT NULL,
      text TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS payments (tracker TEXT PRIMARY KEY, order_id INTEGER NOT NULL, at TEXT NOT NULL, currency TEXT NOT NULL, minor INTEGER NOT NULL);`);

  if (!db.prepare('PRAGMA table_info(orders)').all().some(c => c.name === 'period')) db.exec("ALTER TABLE orders ADD COLUMN period TEXT NOT NULL DEFAULT 'year'");

  const now = () => new Date().toISOString();
  const number = id => 'GX-' + String(id).padStart(5, '0');
  const sessions = new Map();
  const hits = new Map();
  /** At most `max` calls in `minutes` for one visitor. */
  function limit(what, who, max, minutes) {
    const t = Date.now(), k = what + '|' + who;
    if (hits.size > 5000) for (const [x, v] of hits) if (v.end < t) hits.delete(x);
    let h = hits.get(k);
    if (!h || h.end < t) hits.set(k, h = { n: 0, end: t + minutes * 60000 });
    if (++h.n > max) throw new Bad('Too many tries. Please wait a few minutes.', 429);
  }
  function text(b, field, label, max, required = true) {
    const v = typeof b[field] === 'string' ? b[field].replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim() : '';
    if (required && !v) throw new Bad(`Please fill in: ${label}.`);
    if (v.length > max) throw new Bad(`${label} is too long.`);
    return v;
  }
  function pcCode(b) {
    const v = text(b, 'pc', 'Code of the PC', 40, false).toUpperCase();
    if (v && !PC.test(v)) throw new Bad('The code of the PC looks like 3F2A-91BC-07DE-5A11.');
    return v;
  }
  function orderOf(req) {
    const t = String(req.headers['x-order'] ?? '');
    const r = /^[\w-]{32}$/.test(t) && db.prepare('SELECT * FROM orders WHERE token=?').get(t);
    if (!r) throw new Bad('This order was not found. Please use the whole link of your order.', 404);
    return r;
  }
  const plan = id => site.plans.find(p => p.id === id);
  const hasKey = r => plan(r.plan)?.key !== false;
  /** What the customer can pay: the price, and with "pkrRate" also in rupees, for cards, banks and wallets of Pakistan. */
  function charges(r) {
    const list = [{ currency: site.currency, amount: r.amount }];
    if (pay.paid && site.currency === 'USD' && site.pkrRate > 0) list.push({ currency: 'PKR', amount: Math.ceil(r.amount * site.pkrRate) });
    return list.map(c => ({ ...c, minor: Math.round(c.amount * 100) }));
  }
  /** The day the key of a paid order must run to. A shop that renews early keeps the days it still has. */
  function due(r) {
    const paid = new Date(r.paid_at ?? Date.now()).toLocaleDateString('sv-SE');
    const left = !hasKey(r) ? db.prepare("SELECT MAX(until) AS d FROM orders WHERE plan=? AND lower(email)=lower(?) AND id<>? AND status='done'").get(r.plan, r.email, r.id).d
      : r.pc ? db.prepare("SELECT MAX(until) AS d FROM orders WHERE pc=? AND id<>? AND status='done'").get(r.pc, r.id).d : null;
    return lastDay(left && left > paid ? left : paid, MONTHS[r.period]);
  }
  const shown = r => ({ number: number(r.id), at: r.at, plan: plan(r.plan)?.name ?? r.plan, period: r.period, amount: r.amount, shop: r.shop, pc: r.pc, status: r.status, reference: r.reference, licence: r.licence, until: r.until, key: hasKey(r) });

  function admin(req) {
    const s = /(?:^|;\s*)admin=([\w-]+)/.exec(req.headers.cookie ?? '')?.[1];
    if (!s || !(sessions.get(s) > Date.now())) throw new Bad('Please log in.', 401);
    return s;
  }
  const row = id => { const r = db.prepare('SELECT * FROM orders WHERE id=?').get(Number(id) || 0); if (!r) throw new Bad('No such order.', 404); return r; };
  function markPaid(id, reference) {
    const changed = setPaid(id, reference), r = row(id);
    if (changed && !hasKey(r)) db.prepare("UPDATE orders SET status='done', until=? WHERE id=?").run(due(r), id);
    return changed;
  }
  /** Money of the payment company. Money that does not fit the order is never lost: the order asks for a look by hand. */
  function arrived(payment, minor, currency) {
    const r = row(payment.order_id), name = (pay.test ? 'TEST ' : '') + payment.tracker;
    if (r.reference.includes(payment.tracker)) return; // the same message again
    if (r.status === 'paid' || r.status === 'done') return void db.prepare('UPDATE orders SET reference=? WHERE id=?').run(`${r.reference} · PAID TWICE: ${name}`, r.id);
    const wrong = r.status === 'cancelled' ? 'PAID AFTER CANCELLING' : minor !== payment.minor || currency !== payment.currency ? `OTHER AMOUNT: ${currency} ${minor / 100}` : '';
    if (wrong) db.prepare("UPDATE orders SET status='check', reference=? WHERE id=?").run(`${wrong} · ${name}`, r.id);
    else markPaid(r.id, name);
  }
  const setPaid = (id, reference) => db.prepare("UPDATE orders SET status='paid', paid_at=?, reference=CASE WHEN ?='' THEN reference ELSE ? END WHERE id=? AND status IN ('new','check')").run(now(), reference, reference, id).changes > 0;

  const api = {
    'POST /api/orders'({ b, who }) {
      limit('order', who, 10, 60);
      const p = plan(b.plan);
      if (!p) throw new Bad('Please choose a plan.');
      if (!Object.hasOwn(MONTHS, String(b.period))) throw new Bad('Please choose monthly or yearly.');
      const price = p.price[b.period];
      if (!(price > 0) || !pay.ready(site)) throw new Bad('This plan cannot be ordered online yet. Please send us a message.');
      const email = text(b, 'email', 'Email', 120);
      if (!/^\S+@\S+\.\S+$/.test(email)) throw new Bad('Please check the email address.');
      const phone = text(b, 'phone', 'Phone', 30);
      if (phone.replace(/\D/g, '').length < 7) throw new Bad('Please check the phone number.');
      const token = crypto.randomBytes(24).toString('base64url');
      const r = db.prepare("INSERT INTO orders(token,at,plan,amount,period,shop,name,phone,email,pc,status) VALUES(?,?,?,?,?,?,?,?,?,?,'new')")
        .run(token, now(), p.id, price, b.period, text(b, 'shop', 'Shop', 80), text(b, 'name', 'Your name', 80), phone, email, pcCode(b));
      return { token, number: number(r.lastInsertRowid) };
    },
    'GET /api/order'({ req }) {
      const r = orderOf(req);
      return { ...shown(r), ...(pay.paid ? { gateway: { charges: charges(r).map(({ currency, amount }) => ({ currency, amount })), test: pay.test, tried: !!db.prepare('SELECT 1 FROM payments WHERE order_id=?').get(r.id) } } : {}) };
    },
    async 'POST /api/order/pay'({ req, b, who, base }) {
      const r = orderOf(req);
      if (r.status !== 'new' && r.status !== 'check') throw new Bad('This order does not need a payment.');
      if (!pay.ready(site)) throw new Bad('Online payment is not open at the moment. Please send us a message.');
      if (!pay.paid) return pay.start({ ...shown(r), id: r.id }, site, base);
      limit('pay', who, 20, 60);
      const charge = charges(r).find(c => c.currency === b.currency) ?? charges(r)[0];
      let s; try { s = await pay.start({ ...shown(r), id: r.id, charge }, site, base); } catch (e) { console.error(e); throw new Bad('The payment page does not answer. Please try again in a few minutes.', 502); }
      db.prepare('INSERT INTO payments(tracker,order_id,at,currency,minor) VALUES(?,?,?,?,?)').run(s.tracker, r.id, now(), charge.currency, charge.minor);
      return { redirect: s.redirect };
    },
    /** The customer is back from the payment page: ask the payment company, its message may come later. */
    async 'POST /api/order/confirm'({ req, who }) {
      limit('confirm', who, 60, 60);
      const r = orderOf(req);
      if (pay.paid && r.status === 'new') for (const p of db.prepare('SELECT * FROM payments WHERE order_id=? ORDER BY at DESC LIMIT 5').all(r.id)) {
        try { if (await pay.paid(p.tracker)) arrived(p, p.minor, p.currency); } catch (e) { console.error(e); }
      }
      return { status: row(r.id).status };
    },
    'POST /api/order/sent'({ req, b, who }) {
      limit('sent', who, 20, 60);
      const r = orderOf(req);
      if (r.status !== 'new' && r.status !== 'check') throw new Bad('This order does not need a payment.');
      db.prepare("UPDATE orders SET status='check', reference=? WHERE id=?").run(text(b, 'reference', 'Transaction number', 80), r.id);
      return shown(row(r.id));
    },
    'POST /api/order/pc'({ req, b, who }) {
      limit('pc', who, 20, 60);
      const r = orderOf(req), v = pcCode(b);
      if (!hasKey(r)) throw new Bad('This plan needs no code.');
      if (!v) throw new Bad('Please type the code of the PC.');
      if (r.licence || r.status === 'cancelled') throw new Bad('The code of this order cannot be changed any more. Please send us a message.');
      db.prepare('UPDATE orders SET pc=? WHERE id=?').run(v, r.id);
      return shown(row(r.id));
    },
    'POST /api/contact'({ b, who }) {
      limit('contact', who, 6, 60);
      if (b.website) return { ok: true }; // a box people do not see: filled in by a robot
      db.prepare('INSERT INTO messages(at,name,contact,topic,text) VALUES(?,?,?,?,?)').run(now(), text(b, 'name', 'Your name', 80), text(b, 'contact', 'Phone or email', 120), text(b, 'topic', 'Topic', 60, false), text(b, 'text', 'Message', 3000));
      return { ok: true };
    },
    async 'POST /api/payment'({ raw, req }) {
      const p = await pay.verify(raw, req.headers);
      if (!p) throw new Bad('Not accepted.', 403);
      const known = p.tracker && db.prepare('SELECT * FROM payments WHERE tracker=?').get(p.tracker);
      if (known) arrived(known, p.minor, p.currency); // other payments of the same account are not ours
      return { ok: true };
    },

    'POST /api/admin/login'({ b, who, res, https }) {
      if (!adminPassword) throw new Bad('Closed: ADMIN_PASSWORD is not set on the server.', 403);
      limit('login', who, 8, 15);
      const h = v => crypto.createHash('sha256').update(String(v)).digest();
      if (!crypto.timingSafeEqual(h(b.password), h(adminPassword))) throw new Bad('Wrong password.', 401);
      const s = crypto.randomBytes(24).toString('base64url');
      for (const [k, end] of sessions) if (end < Date.now()) sessions.delete(k);
      sessions.set(s, Date.now() + 12 * 3600000);
      res.setHeader('Set-Cookie', `admin=${s}; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200${https ? '; Secure' : ''}`);
      return { ok: true };
    },
    'POST /api/admin/logout'({ req }) { sessions.delete(admin(req)); return { ok: true }; },
    'GET /api/admin/list'({ req }) {
      admin(req);
      return {
        orders: db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 500').all().map(r => ({ ...shown(r), id: r.id, name: r.name, phone: r.phone, email: r.email, paidAt: r.paid_at, due: r.status === 'paid' && hasKey(r) ? due(r) : null, link: '/order/#' + r.token })),
        messages: db.prepare('SELECT * FROM messages ORDER BY done, id DESC LIMIT 500').all(),
      };
    },
    'POST /api/admin/paid'({ req, b }) { admin(req); if (!markPaid(row(b.id).id, '')) throw new Bad('This order is not waiting for a payment.'); return { ok: true }; },
    'POST /api/admin/cancel'({ req, b }) {
      admin(req);
      if (row(b.id).licence) throw new Bad('This order already has its key.');
      db.prepare("UPDATE orders SET status='cancelled' WHERE id=?").run(b.id);
      return { ok: true };
    },
    'POST /api/admin/licence'({ req, b }) {
      admin(req);
      const r = row(b.id), key = String(b.licence ?? '').replace(/\s/g, '');
      if (!hasKey(r)) throw new Bad('This plan has no key.');
      if (r.status !== 'paid' && r.status !== 'done') throw new Bad('This order is not paid.');
      if (!r.pc) throw new Bad('The customer has not given the code of the PC yet.');
      const k = readKey(key, publicKey);
      if (!k) throw new Bad('This is not a genuine licence key.');
      if (k.pc !== r.pc) throw new Bad(`This key is for the PC ${k.pc}, the order is for ${r.pc}.`);
      const until = r.status === 'done' ? r.until : due(r);
      if (!k.until) throw new Bad(`This key never ends. The order needs a key until ${until}.`);
      if (k.until < until) throw new Bad(`This key ends on ${k.until}, but the customer paid until ${until}.`);
      db.prepare("UPDATE orders SET licence=?, until=?, status='done' WHERE id=?").run(key, k.until, r.id);
      return { ok: true };
    },
    'POST /api/admin/message'({ req, b }) { admin(req); db.prepare('UPDATE messages SET done=? WHERE id=?').run(b.done ? 1 : 0, Number(b.id) || 0); return { ok: true }; },
  };

  function body(req) {
    return new Promise((ok, no) => {
      const parts = [], max = req.url.startsWith('/api/payment') ? 200000 : 20000; let n = 0;
      req.on('data', d => { n += d.length; if (n > max) { no(new Bad('Too much text.', 413)); req.pause(); } else parts.push(d); });
      req.on('end', () => ok(Buffer.concat(parts)));
      req.on('error', no);
    });
  }

  function sendFile(req, res, file, extra = {}) {
    let s;
    try { s = fs.statSync(file); } catch { return false; }
    if (!s.isFile()) return false;
    const tag = `"${s.size.toString(36)}-${Math.floor(s.mtimeMs).toString(36)}"`;
    const h = { 'Content-Type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream', ETag: tag, 'Accept-Ranges': 'bytes', ...extra };
    if (req.headers['if-none-match'] === tag) { res.writeHead(304, h).end(); return true; }
    let from = 0, to = s.size - 1, code = extra.status ?? 200;
    const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
    if (m && +m[1] < s.size) { from = +m[1]; if (m[2]) to = Math.min(to, +m[2]); if (to >= from) { code = 206; h['Content-Range'] = `bytes ${from}-${to}/${s.size}`; } else { from = 0; to = s.size - 1; } }
    delete h.status;
    res.writeHead(code, { ...h, 'Content-Length': s.size ? to - from + 1 : 0 });
    if (req.method === 'HEAD' || !s.size) res.end();
    else fs.createReadStream(file, { start: from, end: to }).on('error', () => res.destroy()).pipe(res);
    return true;
  }
  const inside = (root, p) => { const f = path.resolve(root, '.' + p); return f === root || f.startsWith(root + path.sep) ? f : null; };

  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
    const json = (code, v) => { if (!res.headersSent) res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(v)); };
    try {
      let p;
      try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { throw new Bad('Bad address.'); }
      if (p.startsWith('/api/')) {
        const call = Object.hasOwn(api, `${req.method} ${p}`) && api[`${req.method} ${p}`];
        if (!call) throw new Bad('Not found.', 404);
        const https = trustProxy && req.headers['x-forwarded-proto'] === 'https';
        // Another website may not use a visitor's login. Messages of a payment company have no Origin; verify() checks them.
        if (req.method === 'POST' && req.headers.origin && p !== '/api/payment') {
          let host = ''; try { host = new URL(req.headers.origin).host; } catch { }
          if (host !== req.headers.host) throw new Bad('Not allowed.', 403);
        }
        const raw = req.method === 'POST' ? await body(req) : Buffer.alloc(0);
        let b = {};
        if (raw.length && p !== '/api/payment') { try { b = JSON.parse(raw); } catch { throw new Bad('Bad request.'); } if (!b || typeof b !== 'object') throw new Bad('Bad request.'); }
        const who = (trustProxy && String(req.headers['x-forwarded-for'] ?? '').split(',').pop().trim()) || req.socket.remoteAddress;
        return json(200, await call({ req, res, b, raw, who, https, base: site.url || `http${https ? 's' : ''}://${req.headers.host}` }));
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') throw new Bad('Not allowed.', 405);
      if (p === '/download/' + site.installer.file) {
        if (sendFile(req, res, path.join(downloads, site.installer.file), { 'Content-Disposition': `attachment; filename="${site.installer.file}"` })) return;
      } else {
        const f = inside(dist, p);
        if (f && !p.endsWith('/') && fs.existsSync(path.join(f, 'index.html'))) { res.writeHead(301, { Location: p.replace(/^\/+/, '/') + '/' }).end(); return; }
        if (f && sendFile(req, res, p.endsWith('/') ? path.join(f, 'index.html') : f, { 'Cache-Control': 'no-cache' })) return;
      }
      if (!sendFile({ method: req.method, headers: {} }, res, path.join(dist, '404.html'), { status: 404 })) res.writeHead(404).end('Not found');
    } catch (e) {
      if (!(e instanceof Bad)) console.error(e);
      json(e.status ?? 500, { error: e instanceof Bad ? e.message : 'Something went wrong. Please try again.' });
    }
  });
  server.on('close', () => db.close());
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 8080), host = process.env.HOST ?? '127.0.0.1';
  createSite().listen(port, host, () => console.log(`Website: http://${host}:${port}/`));
}
