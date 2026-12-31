// The 3D pictures of the website. Every scene is modelled here and shows real screens of the program.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = { red: '#d23f3f', orange: '#f0961f', green: '#2f9460', violet: '#8b4fc4', sea: '#1a86cf', brown: '#8a5a2b', blue: '#6d5cff', dark: '#2d2a63', white: '#e4e2fb', steel: '#b3b0dc', cream: '#f6e3bd' };
const m = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .45, clearcoat: .35, clearcoatRoughness: .35, ...o });
const metal = (color = C.steel) => m(color, { metalness: .85, roughness: .32, clearcoat: 0 });
const add = (g, ...c) => { g.add(...c); return g; };
const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const grp = (...c) => add(new THREE.Group(), ...c);
const mesh = (geo, mat) => { const x = new THREE.Mesh(geo, mat); x.castShadow = x.receiveShadow = true; return x; };
const box = (w, h, d, r, mat) => mesh(new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat);
const cyl = (a, b, h, mat, s = 72) => mesh(new THREE.CylinderGeometry(a, b, h, s), mat);
const ball = (r, mat, w = 48) => mesh(new THREE.SphereGeometry(r, w, w), mat);
const torus = (r, t, mat) => { const x = mesh(new THREE.TorusGeometry(r, t, 24, 90), mat); x.rotation.x = Math.PI / 2; return x; };
const lathe = (pts, mat) => mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 90), mat);

const pics = {};
async function pic(url, crop = 0) {
  const i = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
  const c = document.createElement('canvas'); c.width = i.width; c.height = i.height - crop; c.getContext('2d').drawImage(i, 0, -crop);
  return tex(c);
}
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; }
function paint(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return tex(c); }
/** A lit screen: always as bright as the picture, with a little glass. */
function screen(w, h, t) { const x = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); return x; }

function display(w, h, t, body = m(C.dark)) { const g = grp(box(w + .16, h + .16, .16, .07, body)); const s = screen(w, h, t); s.position.z = .086; return add(g, s); }
function terminal() {
  const g = grp(), top = display(3.76, 2, pics.sale); at(top, 0, 1.75, .1, -.24);
  return add(g, top, at(box(.7, 1.3, .28, .1, m(C.dark)), 0, .85, -.22, -.2), at(box(2.1, .16, 1.5, .08, m(C.dark)), 0, .08, -.05));
}
function receipt(len = 1.9) {
  const geo = new THREE.PlaneGeometry(.92, len, 1, 60), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + len / 2) / len, a = t * 1.5; p.setXYZ(i, p.getX(i), Math.sin(a) * len * .62, (1 - Math.cos(a)) * -len * .55); }
  geo.computeVertexNormals(); return mesh(geo, m('#fff', { map: pics.slip, side: THREE.DoubleSide, clearcoat: 0, roughness: .8 }));
}
function printer() {
  const g = grp(at(box(1.35, .95, 1.45, .16, m(C.white)), 0, .48, 0), at(box(1.36, .1, 1.46, .05, m(C.dark)), 0, .07, 0), at(box(1.06, .05, .16, .02, m('#111')), 0, .955, .12));
  return add(g, at(receipt(), 0, .93, .12), at(box(.1, .05, .1, .02, m('#35d06a', { emissive: '#35d06a', emissiveIntensity: .8 })), .48, .955, .5));
}
function burger() {
  const bun = m('#d98a35', { roughness: .38 }), g = grp();
  add(g, at(lathe([[0, 0], [.78, 0], [.9, .08], [.92, .2], [.86, .3], [0, .3]], bun), 0, 0, 0), at(cyl(.9, .9, .2, m('#5d3420', { roughness: .85, clearcoat: 0 })), 0, .5, 0));
  const leaf = new THREE.TorusGeometry(.86, .1, 20, 160), p = leaf.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); p.setZ(i, p.getZ(i) * .6 + Math.sin(a * 13) * .05); } leaf.computeVertexNormals();
  add(g, at(mesh(leaf, m('#58b53c')), 0, .36, 0, Math.PI / 2));
  add(g, at(box(1.42, .05, 1.42, .02, m('#ffc233')), 0, .63, 0, 0, .5), at(cyl(.84, .84, .11, m('#d93a2b', { roughness: .25 })), 0, .71, 0));
  add(g, at(lathe([[0, 0], [.9, 0], [.95, .1], [.92, .28], [.8, .47], [.58, .62], [.3, .7], [0, .73]], bun), 0, .77, 0));
  for (let i = 0; i < 46; i++) { const r = Math.sqrt((i + .5) / 46) * .72, a = i * 2.4, y = .77 + .73 - r * r * .62; const s = ball(.036, m('#fff1cf')); s.scale.set(1, .6, 1.7); add(g, at(s, Math.cos(a) * r, y, Math.sin(a) * r, 0, a * 3)); }
  return g;
}
function cup(color = C.red) {
  const g = grp(cyl(.5, .37, 1.25, m(color)), at(cyl(.47, .43, .42, m(C.white)), 0, .02, 0)); g.children[1].scale.set(1.035, 1, 1.035); g.children.forEach(c => c.position.y += .625);
  return add(g, at(cyl(.55, .55, .09, m(C.white)), 0, 1.28, 0), at(cyl(.4, .44, .07, m(C.white)), 0, 1.35, 0), at(cyl(.05, .05, 1, m(C.sea)), .08, 1.75, 0, 0, 0, -.16));
}
function pizza() {
  const s = new THREE.Shape(); s.moveTo(0, -1.1); s.lineTo(.68, .62); s.quadraticCurveTo(0, .95, -.68, .62); s.closePath();
  const ex = (sh, d, b, mat) => { const x = mesh(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 40 }), mat); x.rotation.x = -Math.PI / 2; return x; };
  const g = grp(ex(s, .06, .05, m('#e0a24e'))), top = ex(s, .05, .03, m('#ffc845', { roughness: .3 })); top.scale.set(.9, .9, 1); top.position.set(0, .1, .02); g.add(top);
  const crust = mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-.72, .1, -.66), V(0, .1, -1.02), V(.72, .1, -.66)), 50, .14, 24), m('#cf8433')); g.add(crust, at(ball(.14, crust.material), -.72, .1, -.66), at(ball(.14, crust.material), .72, .1, -.66));
  for (const [x, z] of [[-.25, -.38], [.28, -.3], [.02, .1], [0, .6]]) g.add(at(cyl(.15, .15, .05, m('#c8372c')), x, .2, z));
  for (const [x, z, a] of [[.05, -.55, 1], [-.2, .02, 2], [.2, .3, .4]]) g.add(at(torus(.07, .022, m('#3b9a45')), x, .2, z));
  return g;
}
const bars = paint(512, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; let x = 34; [3, 1, 2, 1, 1, 3, 2, 2, 1, 1, 4, 1, 2, 3, 1, 1, 2, 1, 3, 1, 1, 2, 2, 1, 3, 1, 1, 2].forEach((n, i) => { if (i % 2 === 0) c.fillRect(x, 24, n * 9, 160); x += n * 9; }); c.font = '44px Consolas'; c.textAlign = 'center'; c.fillText('8 964000 123457', w / 2, 234); });
function carton(w, h, d, color) { const g = grp(at(box(w, h, d, .05, m(color)), 0, h / 2, 0)); const l = mesh(new THREE.PlaneGeometry(w * .72, w * .36), m('#fff', { map: bars, clearcoat: 0 })); return add(g, at(l, 0, h * .38, d / 2 + .004)); }
function can(color) { return grp(at(cyl(.34, .34, .95, m(color, { metalness: .4, roughness: .3 })), 0, .55, 0), at(cyl(.29, .34, .08, metal()), 0, 1.06, 0), at(cyl(.34, .29, .08, metal()), 0, .04, 0)); }
function scanner() {
  const b = m(C.dark), g = grp(at(box(.52, .44, 1.05, .18, b), 0, 1.35, .12), at(box(.34, 1.2, .38, .15, b), 0, .72, -.12, .22), at(box(.42, .3, .06, .03, m('#ff3b30', { emissive: '#ff2015', emissiveIntensity: .7 })), 0, 1.35, .64));
  return add(g, at(box(.1, .26, .16, .05, m(C.orange)), 0, 1.02, .2, .1));
}
function ticket(color, big) {
  const s = new THREE.Shape(), w = 1.3, h = .62, r = .15; s.moveTo(-w, -h); s.lineTo(.45 - r, -h); s.absarc(.45, -h, r, Math.PI, 0, true); s.lineTo(w, -h); s.lineTo(w, h); s.lineTo(.45 + r, h); s.absarc(.45, h, r, 0, Math.PI, true); s.lineTo(-w, h); s.closePath();
  const g = grp(mesh(new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 4 }), m(color)));
  const face = paint(1024, 490, (c, W, H) => { c.fillStyle = color; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = '700 190px Segoe UI'; c.fillText(big, 60, 260); c.font = '58px Consolas'; c.fillText('No. 000123', 64, 380); for (let y = 30; y < H; y += 44) c.fillRect(684, y, 8, 22); c.save(); c.translate(790, 40); [3, 1, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2].reduce((y, n, i) => { if (i % 2 === 0) c.fillRect(0, y, 160, n * 14); return y + n * 14; }, 20); c.restore(); });
  return add(g, at(mesh(new THREE.PlaneGeometry(w * 1.96, h * 1.9), m('#fff', { map: face })), 0, 0, .075));
}
function tablet(t) { const g = grp(), d = display(2.5, 1.87, t); at(d, 0, 1.35, 0, -.3); return add(g, d, at(box(.5, 1.1, .1, .05, metal()), 0, .55, -.42, .35), at(box(1.5, .1, 1, .05, metal()), 0, .05, -.2)); }
function monitor(t, stand = m(C.white)) { return grp(at(display(3.9, 2.07, t, stand), 0, 1.95, 0, -.04), at(box(.42, 1, .14, .05, stand), 0, .6, -.16), at(cyl(.75, .8, .08, stand), 0, .04, -.1)); }
function coins(n, color = '#f2b632') { const g = grp(); for (let i = 0; i < n; i++) add(g, at(cyl(.3, .3, .085, m(color, { metalness: .6, roughness: .3 })), Math.sin(i * 2.1) * .025, .045 + i * .092, Math.cos(i * 1.7) * .025)); return g; }
function pc() { const g = grp(at(box(.85, 1.9, 1.7, .08, m(C.dark)), 0, .95, 0)); for (let i = 0; i < 3; i++) g.add(at(box(.62, .28, .03, .02, m('#3a4149')), 0, 1.55 - i * .36, .85)); return add(g, at(box(.09, .09, .03, .02, m('#35d06a', { emissive: '#35d06a', emissiveIntensity: 1 })), .24, .38, .86), at(box(.09, .09, .03, .02, m(C.blue, { emissive: C.blue, emissiveIntensity: 1 })), .08, .38, .86)); }
function cable(...p) { return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 90, .045, 14), m(C.blue)); }
function cloud(mat = m(C.white)) { return grp(at(ball(.8, mat), 0, .62, 0), at(ball(.58, mat), -.85, .46, .05), at(ball(.62, mat), .85, .5, 0), at(ball(.5, mat), -.35, .4, .45), at(ball(.5, mat), .45, .38, .4)); }

// name: [width, height, camera position, looks at, field of view, floor, objects]
export const scenes = {
  terminal: [1500, 1150, [3.1, 2.7, 7.6], [.42, 1.2, 0], 38, 1, () => [at(terminal(), -.35, 0, 0, 0, .1), at(printer(), 2.05, 0, 1.15, 0, -.3)]],
  burger: [700, 700, [1.2, 2.3, 4.6], [0, .72, 0], 27, 0, () => [at(burger(), 0, 0, 0, .1, 0, -.12)]],
  cup: [560, 800, [.9, 1.9, 5], [.06, 1.1, 0], 30, 0, () => [at(cup(), 0, 0, 0, 0, 0, .14)]],
  pizza: [700, 700, [.4, 3.6, 3.2], [0, .1, -.12], 31, 0, () => [at(pizza(), 0, 0, 0, .15, .5, .1)]],
  restaurant: [900, 720, [1.6, 2.5, 6.4], [.15, .9, 0], 36, 1, () => [at(burger(), -.75, 0, .5), at(cup(C.orange), .75, 0, .1), at(pizza(), .95, .05, 1.35, 0, 1)]],
  retail: [900, 720, [1.6, 2.4, 6.4], [.15, .9, 0], 33, 1, () => [at(carton(.95, 1.45, .7, C.orange), -.95, 0, -.1, 0, .35), at(carton(.8, .8, .8, C.green), -.1, 0, .55, 0, .1), at(can(C.red), .55, 0, -.35), at(scanner(), 1.3, 0, .6, 0, -.75)]],
  ticket: [900, 720, [.9, 1.7, 6.4], [.15, 1.02, 0], 32, 1, () => [at(ticket(C.orange, 'DAY'), .35, 1.32, -.5, -.12, -.25, .18), at(ticket(C.red, 'VIP'), -.2, .86, .25, -.16, -.12, -.1)]],
  kitchen: [1300, 1080, [-1.9, 2.3, 6.2], [.2, 1.1, 0], 41, 1, () => [at(tablet(pics.kds), -.15, 0, 0, 0, -.12), at(burger(), 1.72, 0, .9).translateY(0), at(cup(C.sea), -1.75, 0, -.3)]],
  office: [1500, 1120, [-2.6, 2.8, 7.4], [.1, 1.35, 0], 38, 1, () => [at(monitor(pics.dashboard), 0, 0, 0, 0, -.08), at(coins(9), 1.65, 0, 1.35), at(coins(5), 2.3, 0, 1.1), at(coins(3), 1.95, 0, 1.95), ...[[.45, C.sea], [.75, C.green], [1.1, C.orange], [1.5, C.red]].map(([h, c], i) => at(box(.34, h, .34, .06, m(c)), -2.35 + i * .43, h / 2, 1.45))]],
  one: [900, 660, [2, 2.4, 6.6], [0, 1.2, 0], 37, 1, () => [at(terminal(), 0, 0, 0, 0, .1)]],
  many: [900, 660, [2.4, 4, 8.4], [0, .75, 0], 37, 1, () => [at(pc(), 0, 0, -1.5, 0, .15), ...[[-2.25, .45, .4], [0, 1.25, 0], [2.25, .45, -.4]].map(([x, z, r]) => { const t = at(terminal(), x, 0, z, 0, r); t.scale.setScalar(.5); return t; }), cable(V(-.3, .1, -.8), V(-1, .05, -.4), V(-2.1, .05, .1)), cable(V(0, .1, -.7), V(.05, .05, .2), V(0, .05, .9)), cable(V(.3, .1, -.8), V(1, .05, -.4), V(2.1, .05, .1))]],
  erp: [900, 660, [2, 2.6, 7.4], [.1, 1.45, 0], 38, 1, () => { const t = at(terminal(), -.9, 0, .5, 0, .25); t.scale.setScalar(.75); return [t, at(cloud(), 1.25, 1.75, -.6), cable(V(-.5, .1, -.2), V(.4, .04, -.5), V(1.2, .4, -.6), V(1.25, 2, -.6)), at(carton(.5, .6, .5, C.orange), 1.15, 0, .9, 0, -.2), at(coins(4), 1.95, 0, .7)]; }],
};

let ren, pm;
export async function prepare() {
  pics.sale = await pic('/img/sale.png', 29); pics.dashboard = await pic('/img/dashboard.png', 29); pics.kds = await pic('/img/kds.jpg');
  pics.slip = paint(460, 950, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#16191c'; c.textAlign = 'center'; c.font = '700 44px Consolas'; c.fillText('SPICE GARDEN', w / 2, 90); c.font = '30px Consolas'; c.fillText('Table T6', w / 2, 140); const row = (y, a, b, f = '30px Consolas') => { c.font = f; c.textAlign = 'left'; c.fillText(a, 34, y); c.textAlign = 'right'; c.fillText(b, w - 34, y); }; c.fillRect(34, 170, w - 68, 3); row(225, '3 Zinger', '1,470'); row(270, ' Burger deal', '-490'); row(315, '2 Cold Coffee', '780'); row(360, ' Happy hour', '-156'); row(405, '1 Tikka Pizza', '1,190'); row(450, '1 Kulfi', '180'); c.fillRect(34, 480, w - 68, 3); row(550, 'TOTAL', '2,974', '700 46px Consolas'); c.textAlign = 'center'; c.font = '30px Consolas'; c.fillText('Thank you!', w / 2, 630); let x = 80; for (let i = 0; i < 44; i++) { const n = [3, 5, 9][(i * 7) % 3]; if (i % 2 === 0) c.fillRect(x, 670, n, 110); x += n + 1; } });
  ren = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true });
  ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFShadowMap; ren.toneMapping = THREE.NeutralToneMapping; ren.setClearColor(0, 0);
  pm = new THREE.PMREMGenerator(ren).fromScene(new RoomEnvironment(), .04).texture;
}
/** Many passes with a moving light and a camera moved by parts of a pixel: soft shadows and smooth edges. */
export function shot(name, passes = 40) {
  const [w, h, pos, look, fov, floor, make] = scenes[name];
  const sc = new THREE.Scene(); sc.environment = pm; sc.environmentIntensity = .5; make().forEach(o => sc.add(o));
  if (floor) { const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .5, color: '#0a0530' })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; sc.add(f); }
  const lamp = i => { const l = new THREE.DirectionalLight('#fff', i); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 30 }); l.shadow.bias = -.0006; l.shadow.normalBias = .02; sc.add(l); return l; };
  const key = lamp(2.1), dome = lamp(1.3);
  const cam = new THREE.PerspectiveCamera(fov, w / h, .1, 60); cam.position.set(...pos); cam.lookAt(...look);
  ren.setSize(w, h, false); const gl = ren.getContext(), sum = new Float32Array(w * h * 4), buf = new Uint8Array(w * h * 4);
  for (let i = 0; i < passes; i++) {
    const u = (i + .5) / passes, a = i * 2.39996, r = Math.sqrt(u);
    key.position.set(-4 + Math.cos(a) * r * 1.6, 9, 5 + Math.sin(a) * r * 1.6); dome.position.set(Math.cos(a * 1.7) * r * 8, 12 * Math.sqrt(1 - u * .7), Math.sin(a * 1.7) * r * 8);
    cam.setViewOffset(w, h, (i * .618) % 1 - .5, (i * .755) % 1 - .5, w, h);
    ren.render(sc, cam); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf); for (let k = 0; k < buf.length; k++) sum[k] += buf[k];
  }
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) { const s = ((h - 1 - y) * w + q) * 4, t = (y * w + q) * 4, al = sum[s + 3] / passes, fade = floor ? Math.min(1, Math.min(q, w - 1 - q) / (w * .09), Math.min(y, h - 1 - y) / (h * .09)) : 1; for (let k = 0; k < 3; k++) d.data[t + k] = al ? Math.min(255, sum[s + k] / passes * 255 / al) : 0; d.data[t + 3] = al > 250 ? al : al * fade * fade * (3 - 2 * fade); }
  x.putImageData(d, 0, 0); return c.toDataURL('image/webp', .88);
}
