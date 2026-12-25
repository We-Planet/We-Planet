'use strict';
/* Kiểm máy chủ: chạy `npm test`. Dựng máy chủ ở cổng riêng với thư mục dữ liệu tạm. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), assert = require('assert'), WebSocket = require('ws');
const PORT = 18000 + Math.floor(Math.random() * 2000), DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'wp-')), wait = t => new Promise(r => setTimeout(r, t));
let P; const start = async () => { P = spawn(process.execPath, [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT, DATA }, stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise(r => P.stdout.once('data', r)) }, stop = () => new Promise(r => { P.once('exit', r); P.kill('SIGTERM') });
const cl = (tok, origin = `http://localhost:${PORT}`) => new Promise((ok, no) => { const w = new WebSocket(`ws://localhost:${PORT}/ws`, { origin }), L = []; let q = 0; const c = { L, w, tx: o => w.send(JSON.stringify(o)), ask: o => new Promise(r => { const i = ++q; L.push(m => m.t == 'r' && m.q == i && (r(m), true)); c.tx({ ...o, q: i }) }), got: [], close: () => w.close() }; w.on('error', no); w.on('open', () => c.tx({ t: 'hi', tok })); w.on('message', d => { const m = JSON.parse(d); if (m.t == 'me') { c.id = m.id; c.peer = m.peer; c.name = m.name; return ok(c) } const i = L.findIndex(f => f(m)); if (i >= 0) L.splice(i, 1); else c.got.push(m) }) });
const tok = () => crypto.randomBytes(32).toString('hex'), get = p => fetch(`http://localhost:${PORT}/${p}`).then(r => r.status);
(async () => {
  await start(); const ta = tok(), A = await cl(ta), B = await cl(tok()), C = await cl(tok());
  assert.equal(await get('healthz'), 200); for (const p of ['server/server.js', 'server/data/x.json', '.git/config', '%2e%2e/etc/passwd', 'README.md', 'package.json']) assert.equal(await get(p), 404, p);
  await assert.rejects(cl(tok(), 'https://la.example'), 'nguồn lạ phải bị từ chối');
  await A.ask({ t: 'join', r: '' }); await B.ask({ t: 'join', r: '' }); A.tx({ t: 'pres', r: '', p: { v: 1, w: 'moon' } }); await wait(80);
  assert(B.got.some(m => m.t == 'up' && m.by == A.id && m.p.w == 'moon')); assert(!C.got.length, 'người ngoài phòng không nhận gì');
  A.tx({ t: 'pres', r: '', p: { x: 'a'.repeat(5000) } }); await wait(60); assert(!B.got.some(m => m.p && m.p.x), 'gói quá cỡ bị bỏ');
  assert(!(await A.ask({ t: 'set', p: 'pl/' + A.id, v: { v: 1, t: 5 } })).err); assert((await B.ask({ t: 'set', p: 'pl/' + A.id, v: { v: 9 } })).err, 'không ghi thay người khác được');
  const mp = `ms/${A.id}/to/${B.id}`; assert(!(await A.ask({ t: 'set', p: mp, v: { l: ['x'] } })).err); assert.deepEqual((await B.ask({ t: 'get', p: mp })).v, { l: ['x'] }); assert.equal((await C.ask({ t: 'get', p: mp })).v, null, 'người thứ ba không đọc được tin');
  C.tx({ t: 'sub', q: 900, p: mp }); B.tx({ t: 'sub', q: 901, p: mp }); await wait(60); assert(C.got.some(m => m.t == 'end' && m.q == 900)); await A.ask({ t: 'set', p: mp, v: { l: ['x', 'y'] } }); await wait(60); assert(B.got.some(m => m.t == 'doc' && m.v.l.length == 2)); assert(!C.got.some(m => m.t == 'doc'));
  const pv = `data/users/${A.id}/khoa`; await A.ask({ t: 'set', p: pv, v: { k: 1 } }); assert.equal((await B.ask({ t: 'get', p: pv })).v, null); assert((await A.ask({ t: 'set', p: `data/users/${B.id}/khoa`, v: {} })).err); for (const p of ['pl/../x', '__proto__/x', 'pl/__proto__', 'ms/a', null, 5]) assert((await A.ask({ t: 'set', p, v: {} })).err, String(p));
  assert((await A.ask({ t: 'set', p: pv, v: { k: 'a'.repeat(270000) } })).err, 'tài liệu quá cỡ bị từ chối'); assert.equal((await A.ask({ t: 'name', name: '<b>Lan\u202e</b>' })).name, 'bLan/b'); assert.equal((await B.ask({ t: 'names', ids: [A.id, '__proto__'] })).names[A.id], 'bLan/b');
  A.tx({ t: 'constructor' }); A.tx({ t: 'pres', r: 'la', p: {} }); B.close(); await wait(80); assert(A.got.some(m => m.t == 'bye'));
  await stop(); await start(); const A2 = await cl(ta); assert.equal(A2.id, A.id); assert.equal(A2.name, 'bLan/b'); assert.deepEqual((await A2.ask({ t: 'get', p: pv })).v, { k: 1 }, 'dữ liệu còn sau khi khởi động lại'); A2.close(); await stop(); fs.rmSync(DATA, { recursive: true }); console.log('Máy chủ: đạt')
})().catch(e => { console.error('HỎNG', e.message, e.stack.split('\n')[1]); P && P.kill(); process.exit(1) });
