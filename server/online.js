/* Nối game về máy chủ chơi chung. Cho game đúng ba thứ nó hỏi qua window.claude.use: 'user', 'room', 'db'.
   Mỗi trình duyệt có một mã bí mật; mã người chơi suy ra từ đó nên không ai giả làm người khác được. */
(() => {
  if (window.claude && window.claude.use) return;
  const K = 'nganha-tok', get = k => { try { return localStorage.getItem(k) } catch { return null } }, set = (k, v) => { try { localStorage.setItem(k, v) } catch { } };
  let tok = get(K); if (!/^[a-f0-9]{64}$/.test(tok || '')) { tok = [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join(''); set(K, tok) }
  let ws, me = null, q = 0, back = 800, ready; const first = new Promise(r => ready = r), wait = new Map(), subs = new Map(), rooms = new Map(), conn = new Set();
  const err = (code, message = code) => Object.assign(new Error(message), { code });
  const tx = o => { if (ws && ws.readyState == 1 && me) { ws.send(JSON.stringify(o)); return true } return false };
  const ask = o => new Promise((ok, no) => { const i = ++q; if (!tx({ ...o, q: i })) return no(err('unavailable')); const t = setTimeout(() => { wait.delete(i); no(err('unavailable')) }, 12000); wait.set(i, m => { clearTimeout(t); m.err ? no(err(m.err)) : ok(m) }) });
  function open() {
    ws = new WebSocket((location.protocol == 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
    ws.onopen = () => ws.send(JSON.stringify({ t: 'hi', tok }));
    ws.onclose = () => { const was = me; me = null; if (was) conn.forEach(f => f(false)); for (const [i, f] of [...wait]) { wait.delete(i); f({ err: 'unavailable' }) } for (const r of rooms.values()) { r.P.clear(); r.fire() } setTimeout(open, back); back = Math.min(20000, back * 1.7) };
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data) } catch { return }
      if (m.t == 'me') { me = m; api.id = m.id; back = 800; ready(); conn.forEach(f => f(true)); for (const [n, r] of rooms) { ask({ t: 'join', r: n }).catch(() => { }); tx({ t: 'pres', r: n, p: r.my }); r.fire() } for (const [i, s] of subs) tx({ t: 'sub', q: i, ...s.o }); return }
      if (m.t == 'r') { const f = wait.get(m.q); wait.delete(m.q); return f && f(m) }
      if (m.t == 'doc' || m.t == 'col' || m.t == 'end') { const s = subs.get(m.q); return s && s.f(m) }
      const r = rooms.get(m.r); if (!r) return; const pe = (peer, by, p) => r.P.set(peer, Object.freeze({ peer, by, isMe: by == api.id, sameTab: false, kind: 'viewer', guest: false, presence: p, updatedAt: Date.now() }));
      if (m.t == 'all') { r.P.clear(); m.L.forEach(a => pe(...a)) } else if (m.t == 'up') pe(m.peer, m.by, m.p); else if (m.t == 'bye') r.P.delete(m.peer); r.fire();
    };
  }
  const api = { id: null };
  /* ---- Phòng chơi ---- */
  function room(n) {
    const L = new Set(); let tm = 0, fr = 0; const r = {
      my: {}, P: new Map(), fire() { if (fr) return; fr = 1; setTimeout(() => { fr = 0; const peers = o.peers(); L.forEach(f => f({ peers, joined: [], left: [], updated: [] })) }, 16) }
    }; const o = {
      name: n, peers: () => [...(me ? [{ peer: me.peer, by: api.id, isMe: true, sameTab: true, kind: 'viewer', guest: false, presence: r.my }] : []), ...r.P.values()],
      async presence(p) { const x = { ...r.my, ...p }; for (const k in x) if (x[k] === null) delete x[k]; if (new TextEncoder().encode(JSON.stringify(x)).length > 4096) throw err('invalid_argument'); r.my = x; if (!tm) tm = setTimeout(() => { tm = 0; tx({ t: 'pres', r: n, p: r.my }) }, 45) },
      onPeers(f) { L.add(f); r.fire(); return () => L.delete(f) }, connected: () => !!me, onConnection(f) { conn.add(f); setTimeout(() => f(!!me)); return () => conn.delete(f) },
      async leave() { rooms.delete(n); clearTimeout(tm); L.clear(); tx({ t: 'leave', r: n }) }
    }; r.o = o; rooms.set(n, r); return r
  }
  const join = async n => { if (rooms.has(n)) return rooms.get(n).o; const r = room(n); try { await ask({ t: 'join', r: n }) } catch (e) { rooms.delete(n); throw e } return r.o };
  /* ---- Kho dữ liệu ---- */
  const meta = { fromCache: false, hasPendingWrites: false }, snap = (id, v) => ({ id, exists: v != null, data: () => v ?? undefined, metadata: meta });
  const sub = (o, f) => { const i = ++q; subs.set(i, { o, f }); tx({ t: 'sub', q: i, ...o }); return () => { subs.delete(i); tx({ t: 'unsub', q: i }) } };
  const doc = p => ({ id: p.split('/').pop(), path: p, get: async () => snap(p.split('/').pop(), (await ask({ t: 'get', p })).v), set: async v => { await ask({ t: 'set', p, v }) }, delete: async () => { await ask({ t: 'set', p, v: null }) }, onSnapshot: (f, e) => sub({ p }, m => m.t == 'end' ? e && e(err('invalid_argument')) : f(snap(p.split('/').pop(), m.v))) });
  const col = p => { const c = { path: p, doc: i => doc(p + '/' + i), where: () => c, orderBy: () => c, limit: () => c, get: async () => ({ docs: (await ask({ t: 'list', p })).d.map(([i, v]) => snap(i, v)), metadata: meta }), onSnapshot: (f, e) => { const M = new Map(); return sub({ col: p }, m => { if (m.t == 'end') return e && e(err('invalid_argument')); if (m.first) M.clear(); for (const [i, v] of m.d) v == null ? M.delete(i) : M.set(i, v); f({ docs: [...M].map(([i, v]) => snap(i, v)), metadata: meta }) }) } }; return c };
  const user = { id: async () => api.id, me: async () => ({ id: api.id, name: me?.name || '' }), can: async () => true, isOwner: async () => false, canEdit: async () => false, name: () => me?.name || '', rename: async n => { const r = await ask({ t: 'name', name: n }); if (me) me.name = r.name; return r.name }, profiles: async L => { if (!L.length) return {}; const r = await ask({ t: 'names', ids: L }); return Object.fromEntries(L.map(i => [i, { name: r.names[i] || '' }])) } };
  const all = Promise.race([first.then(() => true), new Promise(r => setTimeout(() => r(false), 9000))]);
  window.claude = { use: async n => { if (!await all) return null; return n == 'user' ? user : n == 'db' ? { doc, collection: col } : n == 'room' ? hub || (hub = Object.assign(await join(''), { join })) : null } }; let hub = null;
  open();
})();
