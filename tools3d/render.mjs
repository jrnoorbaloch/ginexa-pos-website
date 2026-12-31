// Makes src/img/3d/*.webp from scenes.js:  node tools3d/render.mjs <folder with node_modules/three> [scene …]
// Needs Microsoft Edge. Only for changing the pictures; the website itself does not need three.js.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), src = path.join(here, '../src'), three = path.join(path.resolve(process.argv[2]), 'node_modules/three'), out = path.join(src, 'img/3d');
const PAGE = `<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module">import * as s from '/scenes.js'; await s.prepare(); window.names=Object.keys(s.scenes); window.shot=s.shot;</script>`;
const srv = http.createServer((q, r) => {
  const u = q.url.split('?')[0], f = u.startsWith('/three/') ? path.join(three, u.slice(7)) : u.startsWith('/img/') ? path.join(src, u) : path.join(here, u);
  if (u === '/') return r.writeHead(200, { 'Content-Type': 'text/html' }).end(PAGE);
  fs.readFile(f, (e, d) => r.writeHead(e ? 404 : 200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'image/png' }).end(d));
}).listen(0, '127.0.0.1', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ginexa-3d-')), port = 9350 + process.pid % 200;
  const p = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--enable-gpu', '--ignore-gpu-blocklist', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, `http://127.0.0.1:${srv.address().port}/`], { stdio: 'ignore' });
  let t; for (let i = 0; i < 60 && !t; i++) { await new Promise(r => setTimeout(r, 200)); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); } catch { } }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let n = 0; const w = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) w.get(m.id)(m.result); else if (m.method === 'Runtime.exceptionThrown') console.log('ERROR', m.params.exceptionDetails.exception?.description); };
  const ev = expression => new Promise(r => { w.set(++n, r); ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } })); });
  ws.send(JSON.stringify({ id: ++n, method: 'Runtime.enable' })); w.set(n, () => { });
  let names; for (let i = 0; i < 60 && !names; i++) { await new Promise(r => setTimeout(r, 250)); names = (await ev('window.names')).result.value; }
  fs.mkdirSync(out, { recursive: true });
  for (const s of names ?? []) { if (process.argv.length > 3 && !process.argv.slice(3).includes(s)) continue; const t0 = Date.now(), r = await ev(`shot('${s}')`); if (!r.result.value) { console.log(s, r.exceptionDetails?.exception?.description); continue; } const b = Buffer.from(r.result.value.split(',')[1], 'base64'); fs.writeFileSync(path.join(out, s + '.webp'), b); console.log(s, (b.length / 1024 | 0) + ' KB', (Date.now() - t0) + ' ms'); }
  ws.close(); p.kill(); srv.close(); setTimeout(() => { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); process.exit(); }, 800);
});
