import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { build, markdown } from './build.mjs';
import { createSite, lastDay, readKey } from './server.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ginexa-site-')), dist = path.join(dir, 'dist'), downloads = path.join(dir, 'download');
fs.mkdirSync(downloads); fs.writeFileSync(path.join(downloads, 'setup.exe'), '0123456789');
const site = {
  url: '', contact: { company: 'Test', email: 'a@example.com', phone: '', whatsapp: '+92 300 0000000', address: '' }, currency: 'Rs', refundDays: 7,
  plans: [{ id: 'pc', name: 'One PC', price: { month: 100, year: 1000 } }, { id: 'server', name: 'Server', price: { month: null, year: null } }, { id: 'erp', name: 'ERP', price: { month: null, year: null }, key: false }],
  transfer: [{ name: 'Test Bank', title: 'Test', number: '000' }], installer: { file: 'setup.exe', version: '1', sizeMb: 1, sha256: 'x' },
};
build({ site, out: dist, log: () => { } });
const keys = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const publicKey = keys.publicKey.export({ format: 'der', type: 'spki' }).toString('base64');
const today = new Date().toLocaleDateString('sv-SE'), yearEnd = lastDay(today, 12);
function licence(pc, until = yearEnd) { // as License.Make
  const d = Buffer.from(JSON.stringify({ M: pc, S: 'Shop', U: until, C: 0 }));
  return d.toString('base64') + '.' + crypto.sign('sha256', d, { key: keys.privateKey, dsaEncoding: 'ieee-p1363' }).toString('base64');
}
const servers = [];
async function start(o = {}) {
  const s = createSite({ site, dist, downloads, publicKey, dataDir: fs.mkdtempSync(path.join(dir, 'd-')), adminPassword: 'only for this test', ...o });
  await new Promise(r => s.listen(0, '127.0.0.1', r)); servers.push(s);
  const base = `http://127.0.0.1:${s.address().port}`;
  return { base, async call(url, data, headers = {}) { const r = await fetch(base + url, data === undefined ? { headers } : { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(data) }); return { status: r.status, cookie: r.headers.get('set-cookie')?.split(';')[0], ...(await r.json()) }; } };
}
after(async () => { for (const s of servers) { s.closeAllConnections(); await new Promise(r => s.close(r)); } fs.rmSync(dir, { recursive: true, force: true }); });
const buyer = { plan: 'pc', period: 'year', shop: 'Shop', name: 'Ali', phone: '0300 0000000', email: 'ali@example.com' };

test('an order from the form to the key', async () => {
  const { call } = await start();
  const o = await call('/api/orders', { ...buyer, amount: 1, price: 1 });
  assert.equal(o.status, 200); const h = { 'X-Order': o.token };
  let v = await call('/api/order', undefined, h);
  assert.deepEqual([v.number, v.amount, v.status, v.licence, v.token], ['GX-00001', 1000, 'new', '', undefined]);
  assert.equal((await call('/api/order/pay', {}, h)).transfer[0].name, 'Test Bank');
  assert.equal((await call('/api/order/sent', { reference: 'TX1' }, h)).status, 'check');
  const { cookie } = await call('/api/admin/login', { password: 'only for this test' }), a = { cookie };
  assert.equal((await call('/api/admin/licence', { id: 1, licence: licence('AAAA-BBBB-CCCC-DDDD') }, a)).error, 'This order is not paid.');
  assert.equal((await call('/api/admin/paid', { id: 1 }, a)).ok, true);
  assert.match((await call('/api/admin/licence', { id: 1, licence: 'x' }, a)).error, /has not given the code/);
  assert.equal((await call('/api/order/pc', { pc: 'wrong' }, h)).status, 400);
  assert.equal((await call('/api/order/pc', { pc: 'aaaa-bbbb-cccc-dddd' }, h)).pc, 'AAAA-BBBB-CCCC-DDDD');
  assert.match((await call('/api/admin/licence', { id: 1, licence: licence('0000-0000-0000-0000') }, a)).error, /is for the PC 0000/);
  const forged = licence('AAAA-BBBB-CCCC-DDDD').replace(/^[^.]+/, Buffer.from(JSON.stringify({ M: 'AAAA-BBBB-CCCC-DDDD', S: 'Shop', U: null, C: 0 })).toString('base64'));
  assert.match((await call('/api/admin/licence', { id: 1, licence: forged }, a)).error, /not a genuine/);
  const good = licence('AAAA-BBBB-CCCC-DDDD');
  assert.equal((await call('/api/admin/licence', { id: 1, licence: good.slice(0, 20) + '\n' + good.slice(20) }, a)).ok, true);
  v = await call('/api/order', undefined, h);
  assert.deepEqual([v.status, v.licence, v.until], ['done', good, yearEnd]);
  assert.equal((await call('/api/order/pc', { pc: '1111-1111-1111-1111' }, h)).status, 400);
  assert.equal((await call('/api/admin/cancel', { id: 1 }, a)).status, 400);
});

test('what is refused', async () => {
  const { call, base } = await start();
  for (const [change, says] of [[{ plan: 'server' }, /cannot be ordered online/], [{ plan: 'x' }, /choose a plan/], [{ period: 'week' }, /monthly or yearly/], [{ period: undefined }, /monthly or yearly/], [{ period: 'constructor' }, /monthly or yearly/], [{ shop: ' ' }, /Shop/], [{ email: 'no' }, /email/], [{ phone: 'abc' }, /phone/], [{ name: 'x'.repeat(99) }, /too long/]])
    assert.match((await call('/api/orders', { ...buyer, ...change })).error, says);
  assert.equal((await call('/api/order', undefined, { 'X-Order': 'x' })).status, 404);
  for (const u of ['/api/admin/paid', '/api/admin/licence', '/api/admin/cancel', '/api/admin/message', '/api/admin/logout']) assert.equal((await call(u, { id: 1 }, { cookie: 'admin=abc' })).status, 401);
  assert.equal((await call('/api/admin/list')).status, 401);
  assert.equal((await call('/api/contact', { name: 'a', contact: 'b', text: 'c' }, { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await call('/api/payment', { orderId: 1, amount: 1000 })).status, 403);
  assert.equal((await call('/api/contact', { text: 'x'.repeat(30000) }).catch(() => ({ status: 413 }))).status, 413);
  assert.equal((await call('/api/constructor')).status, 404);
  let last; for (let i = 0; i < 9; i++) last = await call('/api/admin/login', { password: 'guess' });
  assert.equal(last.status, 429);
  assert.equal((await fetch(base + '/api/orders', { method: 'POST', body: 'null' })).status, 400);
});

test('without a password the orders page is closed, and a short one is not accepted', async () => {
  const { call } = await start({ adminPassword: '' });
  assert.equal((await call('/api/admin/login', { password: '' })).status, 403);
  assert.throws(() => createSite({ site, dist, dataDir: dir, adminPassword: 'short' }), /12 characters/);
});

/** Answers like Safepay, as far as payments.mjs uses it. */
async function safepay() {
  const asked = [], states = {};
  const f = http.createServer(async (q, r) => {
    let t = ''; for await (const d of q) t += d;
    const b = t && JSON.parse(t), send = (c, v) => { r.writeHead(c, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(v)); };
    if (q.headers['x-sfpy-merchant-secret'] !== 'secret-1') return send(401, { status: { errors: ['wrong key'] } });
    if (q.url === '/order/payments/v3/') { const token = 'track_' + (asked.push(b)); states[token] = 'TRACKER_STARTED'; return send(201, { data: { tracker: { token } } }); }
    if (q.url === '/client/passport/v1/token') return send(200, { data: 'tbt+1' });
    const m = /^\/reporter\/api\/v1\/payments\/(.+)$/.exec(q.url); return m && states[m[1]] ? send(200, { data: { tracker: { state: states[m[1]] } } }) : send(404, {});
  });
  await new Promise(r => f.listen(0, '127.0.0.1', r)); servers.push(f);
  const env = { SAFEPAY_ENV: 'production', SAFEPAY_SECRET_KEY: 'secret-1', SAFEPAY_API_KEY: 'sec_1', SAFEPAY_WEBHOOK_SECRET: 'hook-1', SAFEPAY_TEST_SERVER: `http://127.0.0.1:${f.address().port}` };
  const dollars = { ...site, currency: 'USD', pkrRate: 280.5, gateway: true, transfer: [], plans: [{ id: 'pc', name: 'One PC', price: { month: 29, year: 290 } }, { id: 'erp', name: 'With ERPNext', price: { month: 20, year: 200 }, key: false }] };
  const s = await start({ payment: 'safepay', env, site: dollars });
  const told = async (tracker, minor, currency = 'USD', o = {}) => {
    const raw = JSON.stringify({ token: 'evt_1', version: '2.0.0', type: o.type ?? 'payment.succeeded', data: { tracker, state: o.state ?? 'TRACKER_ENDED', amount: minor, currency, metadata: {} } });
    const r = await fetch(s.base + '/api/payment', { method: 'POST', headers: { 'X-SFPY-SIGNATURE': o.sign ?? crypto.createHmac('sha512', 'hook-1').update(raw).digest('hex') }, body: raw }); return r.status;
  };
  const order = async (change = {}) => { const o = await s.call('/api/orders', { ...buyer, ...change }), h = { 'X-Order': o.token }; return { h, view: () => s.call('/api/order', undefined, h), pay: currency => s.call('/api/order/pay', { currency }, h) }; };
  return { ...s, asked, states, told, order, env, dollars };
}

test('Safepay: dollars, a genuine message pays once, everything else does not', async () => {
  const { asked, told, order } = await safepay(), o = await order();
  assert.deepEqual((await o.view()).gateway, { charges: [{ currency: 'USD', amount: 290 }, { currency: 'PKR', amount: 81345 }], test: false, tried: false });
  const u = new URL((await o.pay('USD')).redirect);
  assert.deepEqual([u.pathname, u.searchParams.get('tracker'), u.searchParams.get('tbt'), u.searchParams.get('environment'), u.searchParams.has('order_id')], ['/embedded/', 'track_1', 'tbt+1', 'production', true]);
  assert.ok(!u.href.includes(o.h['X-Order']), 'the secret link stays with us');
  assert.deepEqual([asked[0].amount, asked[0].currency, asked[0].merchant_api_key, asked[0].metadata.order_id], [29000, 'USD', 'sec_1', 'GX-00001']);
  assert.equal(await told('track_1', 29000, 'USD', { sign: 'bad' }), 403); assert.equal(await told('track_1', 29000, 'USD', { sign: '' }), 403);
  assert.equal(await told('track_1', 29000, 'USD', { type: 'payment.failed', state: 'TRACKER_STARTED' }), 200); assert.equal(await told('track_other', 29000), 200);
  assert.equal((await o.view()).status, 'new');
  for (let i = 0; i < 2; i++) assert.equal(await told('track_1', 29000), 200);
  let v = await o.view(); assert.deepEqual([v.status, v.reference], ['paid', 'track_1']);
  assert.equal((await o.pay('USD')).status, 400);
});

test('Safepay: rupees, two payments, a wrong amount and a cancelled order', async () => {
  const { asked, told, order, call } = await safepay(), { cookie } = await call('/api/admin/login', { password: 'only for this test' });
  const a = await order({ period: 'month' }); await a.pay('PKR'); await a.pay('USD');
  assert.deepEqual([asked[0].amount, asked[0].currency, asked[1].amount], [813500, 'PKR', 2900]);
  await told('track_1', 813500, 'PKR'); await told('track_2', 2900); await told('track_2', 2900);
  assert.deepEqual([(await a.view()).status, (await a.view()).reference], ['paid', 'track_1 · PAID TWICE: track_2']);
  const b = await order(); await b.pay(); await told('track_3', 29000, 'PKR');
  assert.deepEqual([(await b.view()).status, (await b.view()).reference], ['check', 'OTHER AMOUNT: PKR 290 · track_3']);
  const c = await order(); await c.pay(); await call('/api/admin/cancel', { id: 3 }, { cookie }); await told('track_4', 29000);
  assert.deepEqual([(await c.view()).status, (await c.view()).reference], ['check', 'PAID AFTER CANCELLING · track_4']);
});

test('Safepay: the customer is back before the message; ERPNext needs no key and keeps its days', async () => {
  const { states, told, order, call } = await safepay();
  let end = today;
  for (const n of [1, 2]) {
    const o = await order({ plan: 'erp', period: 'month' }); await o.pay();
    assert.equal((await call('/api/order/confirm', {}, o.h)).status, 'new');
    states['track_' + n] = 'TRACKER_ENDED';
    assert.equal((await call('/api/order/confirm', {}, o.h)).status, 'done');
    await told('track_' + n, 2000); end = lastDay(end, 1);
    const v = await o.view(); assert.deepEqual([v.status, v.until, v.key, v.licence, v.reference], ['done', end, false, '', 'track_' + n]);
    assert.match((await call('/api/order/pc', { pc: 'AAAA-BBBB-CCCC-DDDD' }, o.h)).error, /needs no code/);
  }
});

test('Safepay: closed without all keys, and a wrong key is not shown to the customer', async () => {
  const { env, dollars } = await safepay();
  const shut = await start({ payment: 'safepay', env: {}, site: dollars });
  assert.match((await shut.call('/api/orders', buyer)).error, /cannot be ordered online/);
  const wrong = await start({ payment: 'safepay', env: { ...env, SAFEPAY_SECRET_KEY: 'x' }, site: dollars }), log = console.error; console.error = () => { };
  const o = await wrong.call('/api/orders', buyer), r = await wrong.call('/api/order/pay', {}, { 'X-Order': o.token }); console.error = log;
  assert.deepEqual([r.status, r.error], [502, 'The payment page does not answer. Please try again in a few minutes.']);
  assert.throws(() => createSite({ payment: 'safepay', env: { SAFEPAY_ENV: 'live' }, site, dist, dataDir: dir }), /sandbox or production/);
});

test('prices: yearly by the month, and what is paid today', () => {
  const out = path.join(dir, 'usd'), plans = JSON.parse(fs.readFileSync(new URL('site.json', import.meta.url))).plans;
  build({ out, log: () => { }, site: { ...site, currency: 'USD', gateway: true, plans } });
  const h = fs.readFileSync(path.join(out, 'pricing/index.html'), 'utf8');
  for (const t of ['$24.17', '$32.50', '$16.67', '>$29<', '>$39<', '>$20<', 'pay $290 for 12 months', 'pay $39 for one month', 'save 16%', '/buy/?plan=erp&amp;period=month']) assert.ok(h.includes(t), t);
});

test('messages arrive, robots do not', async () => {
  const { call } = await start();
  await call('/api/contact', { name: 'A', contact: '1', text: '<b>hello</b>' }); await call('/api/contact', { name: 'R', contact: '1', text: 'spam', website: 'x' });
  const { cookie } = await call('/api/admin/login', { password: 'only for this test' });
  const l = await call('/api/admin/list', undefined, { cookie }); assert.deepEqual(l.messages.map(m => m.text), ['<b>hello</b>']);
});

test('files: pages, installer, nothing outside', async () => {
  const { base } = await start();
  for (const u of ['/', '/pricing/', '/docs/install/', '/refunds/', '/js/search.json', '/img/sale.png']) assert.equal((await fetch(base + u)).status, 200, u);
  assert.equal((await fetch(base + '/pricing', { redirect: 'manual' })).headers.get('location'), '/pricing/');
  assert.equal((await fetch(base + '/nothing')).status, 404);
  assert.equal(await (await fetch(base + '/download/setup.exe')).text(), '0123456789');
  const part = await fetch(base + '/download/setup.exe', { headers: { Range: 'bytes=4-6' } }); assert.deepEqual([part.status, await part.text()], [206, '456']);
  for (const p of ['/../site.json', '/..%2fsite.json', '/%2e%2e%5csite.json', '/download/..%2f..%2fsite.json', '/..%2f..%2flicense/private.pem']) {
    const s = await new Promise(ok => http.get({ host: '127.0.0.1', port: new URL(base).port, path: p }, r => { r.resume(); ok(r.statusCode); })); assert.equal(s, 404, p);
  }
  assert.match((await fetch(base + '/')).headers.get('content-security-policy'), /default-src 'self'/);
});

test('empty settings: no price, no order button, no refund page', () => {
  const out = path.join(dir, 'empty');
  const { warn } = build({ out, log: () => { }, site: { ...site, transfer: [], refundDays: null, plans: site.plans.map(p => ({ ...p, price: { month: null, year: null } })), contact: { company: 'T', email: '', phone: '', whatsapp: '', address: '' } } });
  const h = fs.readFileSync(path.join(out, 'pricing/index.html'), 'utf8');
  assert.match(h, /Ask us/); assert.doesNotMatch(h, /href="\/buy\//); assert.ok(!fs.existsSync(path.join(out, 'refunds'))); assert.equal(warn.length, 10);
});

test('the website never holds the admin password or a private key', () => {
  for (const f of fs.readdirSync(dist, { recursive: true }).filter(f => /\.(html|js|json|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(dist, f), 'utf8'), /Ginexa\d{3,}|PRIVATE KEY/, f);
});

test('markdown and licence keys', () => {
  assert.equal(markdown('Press *Save as*, 2*3*4').html, '<p>Press <em>Save as</em>, 2*3*4</p>');
  assert.equal(markdown('a <b> **c** `d` [e](/f/)').html, '<p>a &lt;b&gt; <b>c</b> <code>d</code> <a href="/f/">e</a></p>');
  assert.equal(readKey('nonsense'), null); assert.equal(readKey(licence('A'), publicKey).pc, 'A'); assert.equal(readKey(licence('A')), null);
});

test('monthly: its own price, a key for a month, and days left are kept', async () => {
  assert.deepEqual([lastDay('2027-01-31', 1), lastDay('2028-01-31', 1), lastDay('2027-12-15', 1), lastDay('2028-02-29', 12)], ['2027-02-28', '2028-02-29', '2028-01-15', '2029-02-28']);
  const { call } = await start(), pc = 'AAAA-BBBB-CCCC-DDDD', { cookie } = await call('/api/admin/login', { password: 'only for this test' }), a = { cookie };
  let end = today;
  for (const id of [1, 2]) { // the second is ordered while the first still runs
    const o = await call('/api/orders', { ...buyer, period: 'month', pc }), v = await call('/api/order', undefined, { 'X-Order': o.token });
    assert.deepEqual([v.amount, v.period], [100, 'month']);
    await call('/api/admin/paid', { id }, a);
    end = lastDay(end, 1);
    assert.equal((await call('/api/admin/list', undefined, a)).orders.find(x => x.id === id).due, end);
    assert.match((await call('/api/admin/licence', { id, licence: licence(pc, today) }, a)).error, /customer paid until/);
    assert.match((await call('/api/admin/licence', { id, licence: licence(pc, null) }, a)).error, /never ends/);
    assert.equal((await call('/api/admin/licence', { id, licence: licence(pc, end) }, a)).ok, true);
  }
});

test('preview: opens in a folder, and offers nothing that needs the server', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'preview-'));
  build({ out, preview: '/shop', log() { } });
  const all = fs.readdirSync(out, { recursive: true }).filter(f => f.endsWith('.html')).map(f => fs.readFileSync(path.join(out, f), 'utf8')).join('');
  assert.doesNotMatch(all, /(href|src)="\/(?!shop\/)/); assert.doesNotMatch(all, /id="contact"|\/buy\/|href="\/shop\/download\/[^"]/);
  assert.match(fs.readFileSync(path.join(out, 'css/site.css'), 'utf8'), /url\(\/shop\/font/); assert.match(fs.readFileSync(path.join(out, 'js/docs.js'), 'utf8'), /fetch\('\/shop\/js/);
  assert.match(fs.readFileSync(path.join(out, 'index.html'), 'utf8'), /Get the demo <svg|Get the demo\s*</); assert.doesNotMatch(fs.readFileSync(path.join(out, 'index.html'), 'utf8'), /preview of the website/);
  assert.match(fs.readFileSync(path.join(out, 'download/index.html'), 'utf8'), /href="https:\/\/[^"]+\.exe"/);
  assert.equal(fs.existsSync(path.join(out, 'admin')), false);
  fs.rmSync(out, { recursive: true });
});
