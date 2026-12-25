'use strict';
/* Máy chủ chơi chung cho We Planet!
   - phát tệp của game ở thư mục cha, kèm online.js để game nối về đây
   - phòng chơi: ai đang mở game thì thấy nhau (chỉ ở bộ nhớ)
   - kho dữ liệu: thẻ người chơi, tin nhắn đã khóa, bản lưu riêng (ghi ra thư mục data)
   Biến môi trường: PORT (8080), DATA (./data), GAME (..), ORIGIN (tên miền được phép, cách nhau bằng dấu phẩy; trống là cùng tên miền) */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { WebSocketServer } = require('ws');
const PORT = +(process.env.PORT || 8080), DATA = path.resolve(process.env.DATA || path.join(__dirname, 'data')), GAME = path.resolve(process.env.GAME || path.join(__dirname, '..'));
const ORIGIN = (process.env.ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
const MAX = { doc: 256 * 1024, user: 4 * 1024 * 1024, docs: 400, msg: 300 * 1024, pres: 4096, rooms: 16, ip: 24, rate: 60, burst: 160 };

/* ---- Tệp của game ---- */
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
/* chỉ những thư mục và loại tệp game cần; mọi thứ khác coi như không có */
const ALLOW = /^(?:index\.html|[\w-]+\.js|thumb\.jpg|tex\/[\w-]+\.(?:jpg|png)|mdl\/[\w-]+\.json|three\.js\/r128\/three\.min\.js)$/;
const srv = http.createServer((q, r) => {
  let p; try { p = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html' } catch { r.writeHead(400); return r.end() }
  if (p == 'healthz') { r.writeHead(200); return r.end('ok') }
  if (q.method != 'GET' && q.method != 'HEAD') { r.writeHead(405); return r.end() }
  const f = p == 'online.js' ? path.join(__dirname, 'online.js') : ALLOW.test(p) ? path.join(GAME, p) : '';
  if (!f) { r.writeHead(404); return r.end() }
  fs.readFile(f, (e, b) => {
    if (e) { r.writeHead(404); return r.end() }
    if (p == 'index.html') b = Buffer.from(String(b).replace(/<script/, '<script src="online.js"></script>\n<script'));
    const tag = '"' + crypto.createHash('sha1').update(b).digest('base64url').slice(0, 20) + '"', h = { 'content-type': TYPE[path.extname(f)], etag: tag, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', 'referrer-policy': 'same-origin' };
    if (q.headers['if-none-match'] == tag) { r.writeHead(304, h); return r.end() }
    r.writeHead(200, h); r.end(q.method == 'HEAD' ? undefined : b);
  });
});

/* ---- Kho dữ liệu: mỗi người một tệp, ghi kiểu thay tệp nên mất điện giữa chừng không hỏng bản cũ ---- */
const ID = /^[a-f0-9]{24}$/, SEG = /^[\w.:@~+-]{1,120}$/;
const users = new Map(), dirty = new Set();
const newU = () => ({ name: '', docs: {} });
fs.mkdirSync(DATA, { recursive: true });
for (const f of fs.readdirSync(DATA)) { const m = /^([a-f0-9]{24})\.json$/.exec(f); if (m) try { const u = JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')); if (u && u.docs) users.set(m[1], u) } catch { console.error('Bỏ qua tệp hỏng', f) } }
function save() { for (const id of dirty) { const f = path.join(DATA, id + '.json'); try { fs.writeFileSync(f + '.tmp', JSON.stringify(users.get(id))); fs.renameSync(f + '.tmp', f); dirty.delete(id) } catch (e) { console.error('Chưa ghi được', e.code) } } }
setInterval(save, 4000).unref();
/* pl là thẻ người chơi, gw là phần mỗi người góp cho Bến Chung */
const COL = ['pl', 'gw'];
/* ai được đọc, ai được ghi: thẻ và phần góp thì ai cũng đọc, tin nhắn chỉ hai người, phần riêng chỉ chính chủ */
function rule(p) {
  const s = typeof p == 'string' ? p.split('/') : []; if (!s.every(x => SEG.test(x) && x != '.' && x != '..')) return null;
  if (s.length == 2 && COL.includes(s[0]) && ID.test(s[1])) return { own: s[1], read: () => true };
  if (s.length == 4 && s[0] == 'ms' && s[2] == 'to' && ID.test(s[1]) && ID.test(s[3])) return { own: s[1], read: me => me == s[1] || me == s[3] };
  if (s.length == 4 && s[0] == 'data' && s[1] == 'users' && ID.test(s[2])) return { own: s[2], read: me => me == s[2] };
  return null;
}
const getD = p => { const r = rule(p); return r && users.get(r.own)?.docs[p] || null };
const plain = v => v && typeof v == 'object' && !Array.isArray(v);
function setD(me, p, v) {
  const r = rule(p); if (!r || r.own != me) return 'invalid_argument';
  const u = users.get(me); if (!u) return 'invalid_argument';
  if (v === null) { delete u.docs[p] } else {
    if (!plain(v)) return 'invalid_argument'; const n = Buffer.byteLength(JSON.stringify(v)); if (n > MAX.doc) return 'invalid_argument';
    const o = { ...u.docs, [p]: v }; if (Object.keys(o).length > MAX.docs || Buffer.byteLength(JSON.stringify(o)) > MAX.user) return 'quota_exceeded'; u.docs[p] = v
  }
  dirty.add(me); for (const c of conns) for (const [q, s] of c.subs) if (s.p == p) { if (r.read(c.id)) tx(c, { t: 'doc', q, v }) } else if (s.col && p.startsWith(s.col + '/')) tx(c, { t: 'col', q, d: [[r.own, v]] });
  return '';
}

/* ---- Kết nối ---- */
const conns = new Set(), rooms = new Map(), ips = new Map();
const tx = (c, o) => { if (c.ws.readyState == 1) c.ws.send(JSON.stringify(o)) };
const nameOk = s => (typeof s == 'string' ? s : '').normalize('NFC').replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cn}<>&"'`]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20);
function leave(c, n) { const R = rooms.get(n); c.rooms.delete(n); if (!R) return; R.delete(c); for (const o of R.keys()) tx(o, { t: 'bye', r: n, peer: c.peer }); if (!R.size) rooms.delete(n) }
const H = {
  hi(c, m) {
    if (c.id || typeof m.tok != 'string' || !/^[a-f0-9]{64}$/.test(m.tok)) return c.ws.close(1008);
    c.id = crypto.createHash('sha256').update('we-planet:' + m.tok).digest('hex').slice(0, 24); c.peer = crypto.randomBytes(9).toString('hex');
    if (!users.has(c.id)) users.set(c.id, newU()); const u = users.get(c.id); if (!u.name) u.name = nameOk(m.name) || 'Phi hành gia ' + (parseInt(c.id.slice(0, 6), 16) % 9000 + 1000);
    tx(c, { t: 'me', id: c.id, peer: c.peer, name: u.name });
  },
  name(c, m) { const n = nameOk(m.name), u = users.get(c.id); if (n) { u.name = n; dirty.add(c.id) } tx(c, { t: 'r', q: m.q, name: u.name }) },
  names(c, m) { const o = {}; for (const i of (Array.isArray(m.ids) ? m.ids : []).slice(0, 300)) if (typeof i == 'string' && users.has(i)) o[i] = users.get(i).name; tx(c, { t: 'r', q: m.q, names: o }) },
  join(c, m) {
    if (typeof m.r != 'string' || !/^(?:|[a-z0-9][a-z0-9_.-]{0,47})$/.test(m.r) || c.rooms.size >= MAX.rooms) return tx(c, { t: 'r', q: m.q, err: 'invalid_argument' });
    let R = rooms.get(m.r); if (!R) rooms.set(m.r, R = new Map()); const pr = R.get(c) || {}; R.set(c, pr); c.rooms.add(m.r); tx(c, { t: 'r', q: m.q });
    tx(c, { t: 'all', r: m.r, L: [...R].filter(([o]) => o != c).slice(0, 256).map(([o, p]) => [o.peer, o.id, p]) }); for (const o of R.keys()) if (o != c) tx(o, { t: 'up', r: m.r, peer: c.peer, by: c.id, p: pr });
  },
  leave(c, m) { leave(c, m.r) },
  pres(c, m) { const R = rooms.get(m.r); if (!R || !R.has(c) || !plain(m.p) || Buffer.byteLength(JSON.stringify(m.p)) > MAX.pres) return; R.set(c, m.p); for (const o of R.keys()) if (o != c && o.ws.bufferedAmount < 1e6) tx(o, { t: 'up', r: m.r, peer: c.peer, by: c.id, p: m.p }) },
  get(c, m) { const r = rule(m.p); tx(c, { t: 'r', q: m.q, v: r && r.read(c.id) ? getD(m.p) : null }) },
  set(c, m) { tx(c, { t: 'r', q: m.q, err: setD(c.id, m.p, m.v ?? null) || undefined }) },
  list(c, m) { const u = users.get(c.id), pre = `data/users/${c.id}/`; tx(c, { t: 'r', q: m.q, d: m.p + '/' == pre ? Object.entries(u.docs).filter(([k]) => k.startsWith(pre)).map(([k, v]) => [k.slice(pre.length), v]) : [] }) },
  sub(c, m) {
    if (c.subs.size >= 64 || !Number.isSafeInteger(m.q)) return tx(c, { t: 'end', q: m.q });
    if (COL.includes(m.col)) { c.subs.set(m.q, { col: m.col }); const L = []; for (const [id, u] of users) { const d = u.docs[m.col + '/' + id]; if (d) L.push([id, d]) } L.sort((a, b) => (b[1].t || 0) - (a[1].t || 0)); return tx(c, { t: 'col', q: m.q, d: L.slice(0, 200), first: 1 }) }
    const r = rule(m.p); if (!r || !r.read(c.id)) return tx(c, { t: 'end', q: m.q }); c.subs.set(m.q, { p: m.p }); tx(c, { t: 'doc', q: m.q, v: getD(m.p) });
  },
  unsub(c, m) { c.subs.delete(m.q) }
};
const wss = new WebSocketServer({ noServer: true, maxPayload: MAX.msg });
srv.on('upgrade', (q, s, h) => {
  let ok = false; try { const o = new URL(q.headers.origin); ok = ORIGIN.length ? ORIGIN.includes(o.hostname) || ORIGIN.includes(o.origin) : o.host == q.headers.host } catch { }
  const ip = q.socket.remoteAddress; if (!ok || q.url.split('?')[0] != '/ws' || (ips.get(ip) || 0) >= MAX.ip && !process.env.TRUST_PROXY) { s.write('HTTP/1.1 403 Forbidden\r\n\r\n'); return s.destroy() }
  wss.handleUpgrade(q, s, h, ws => {
    const c = { ws, id: '', peer: '', rooms: new Set(), subs: new Map(), k: MAX.burst, kt: Date.now(), live: true }; conns.add(c); ips.set(ip, (ips.get(ip) || 0) + 1);
    const late = setTimeout(() => c.id || ws.close(1008), 8000);
    ws.on('pong', () => c.live = true); ws.on('error', () => { });
    ws.on('message', d => {
      const n = Date.now(); c.k = Math.min(MAX.burst, c.k + (n - c.kt) / 1000 * MAX.rate) - 1; c.kt = n; if (c.k < -200) return ws.close(1008);
      let m; try { m = JSON.parse(d) } catch { return ws.close(1007) } if (!plain(m) || typeof m.t != 'string' || !Object.prototype.hasOwnProperty.call(H, m.t)) return;
      if (c.k < 0 && m.t == 'pres') return; if (!c.id && m.t != 'hi') return; try { H[m.t](c, m) } catch (e) { console.error(m.t, e.message) }
    });
    ws.on('close', () => { clearTimeout(late); for (const r of [...c.rooms]) leave(c, r); conns.delete(c); const k = ips.get(ip) - 1; k > 0 ? ips.set(ip, k) : ips.delete(ip) });
  });
});
setInterval(() => { for (const c of conns) { if (!c.live) { c.ws.terminate(); continue } c.live = false; c.ws.ping() } }, 30000).unref();
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { save(); process.exit(0) });
srv.listen(PORT, () => console.log(`We Planet! đang chạy ở http://localhost:${PORT}`));
