/* Lưu trữ nhiều lớp
   1. localStorage, mỗi mục một khóa "nganha.*": bản đang chơi, ghi ngay khi có thay đổi
   2. hai bản chụp luân phiên có mã kiểm "nganha-s0/s1": cứu lại khi khóa ở lớp 1 hỏng hoặc mất
   3. IndexedDB: các điểm khôi phục theo thời gian, kèm ảnh kỷ niệm
   4. kho riêng theo tài khoản, không kèm ảnh: đổi máy vẫn còn; mỗi thứ trong tuần giữ thêm một bản
   5. tệp xuất ra, nhập vào
   Phần kiểm tra dữ liệu, giao diện và nạp lại trạng thái nằm ở vault.js */
const SCHEMA=4,PFX='nganha.',ONDEV=/^(q|snd|vol|sv|tab|msg|ky)$/;
const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(b>>>0).toString(36)+(a>>>0).toString(36)};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const SV={raw:new Map(),ls:true,full:false,dirty:false,chg:0,snapT:0,ptT:Date.now(),cs:'wait',ct:0,cr:0,busy:0,pas:false,tab:uid(),bad:[],fixed:0,
 lsGet(k){try{return localStorage.getItem(k)}catch{SV.ls=false;return null}},
 lsSet(k,s){try{localStorage.setItem(k,s);return true}catch(e){return false}},
 lsDel(k){try{localStorage.removeItem(k)}catch{}},
 /* bản chụp: z là chuỗi dữ liệu, c là mã kiểm của z */
 snap(photo){const d={};for(const k of[...SV.raw.keys()].sort())if(!ONDEV.test(k)&&(photo||!k.startsWith('ph_')))d[k]=JSON.parse(SV.raw.get(k));const z=JSON.stringify(d);return{app:'we-planet',v:SCHEMA,rev:SV.m.rev,t:Date.now(),dev:SV.m.dev,sum:SV.sum?.()||{},c:hash(z),z}},
 read(s){if(!s||typeof s.z!='string'||s.v>SCHEMA||hash(s.z)!==s.c)return null;try{const d=JSON.parse(s.z);return d&&typeof d=='object'&&!Array.isArray(d)?d:null}catch{return null}},
 slots(){return[0,1].map(i=>{try{return JSON.parse(SV.lsGet('nganha-s'+i)||'null')}catch{return null}}).filter(s=>SV.read(s)).sort((a,b)=>b.t-a.t)},
 has:()=>[...SV.raw.keys()].some(k=>/^(b_|m_|p_|bag$|seen$|gear$)/.test(k)||k=='gd'&&SV.raw.get(k)!='0'),
 meta(o){Object.assign(SV.m,o);SV.raw.set('sv',JSON.stringify(SV.m));if(!SV.pas)SV.lsSet(PFX+'sv',SV.raw.get('sv'))},
 write(k,s){if(SV.pas)return;if(SV.lsSet(PFX+k,s)){SV.full=false;return}
  /* hết chỗ: bỏ bản chụp cũ rồi thử lại, dữ liệu chính luôn được ưu tiên */
  SV.lsDel('nganha-s'+(SV.si||0));if(SV.lsSet(PFX+k,s))return;SV.lsDel('nganha-s0');SV.lsDel('nganha-s1');if(!SV.lsSet(PFX+k,s))SV.full=true},
 mark(k){SV.dirty=true;if(!SV.play)return;SV.dc=true;SV.chg=Date.now();SV.m.rev++;if(!SV.m.dl)SV.meta({dl:1})},
 /* chụp vào localStorage, hai ô thay nhau nên luôn còn một bản lành */
 keep(){if(!SV.dirty||SV.pas||!SV.has())return;SV.dirty=false;SV.snapT=Date.now();SV.si=1-(SV.si??1);SV.meta({});if(!SV.lsSet('nganha-s'+SV.si,JSON.stringify(SV.snap())))SV.lsDel('nganha-s'+SV.si)},
 /* ---- IndexedDB ---- */
 idb:null,open(){return SV.idb||(SV.idb=new Promise((ok,no)=>{const r=indexedDB.open('nganha',1);r.onupgradeneeded=()=>r.result.createObjectStore('bk',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(new Error('blocked'));setTimeout(()=>no(new Error('chậm')),6000)}).catch(e=>{SV.idb=null;throw e}))},
 async tx(mode,f){const d=await SV.open();return new Promise((ok,no)=>{const t=d.transaction('bk',mode),r=f(t.objectStore('bk'));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})},
 /* tạo một điểm khôi phục; w: tu tự động, tay người chơi tạo, truoc ngay trước khi thay dữ liệu */
 async point(w='tu'){if(!SV.has())return false;const s=SV.snap(true);SV.ptT=Date.now();try{await SV.tx('readwrite',o=>o.put({...s,id:s.t+'-'+SV.tab.slice(-4),w}));const L=await SV.points();for(const[k,n]of[['tu',8],['tay',6],['truoc',5]])for(const x of L.filter(p=>p.w==k).slice(n))await SV.tx('readwrite',o=>o.delete(x.id));return true}catch{return false}},
 async points(){try{return((await SV.tx('readonly',o=>o.getAll()))||[]).sort((a,b)=>b.t-a.t)}catch{return[]}},
 /* ---- Kho theo tài khoản ---- */
 async link(){const cl=window.claude;if(!cl||!cl.use){SV.cs='off';return}try{const[db,user]=await Promise.all([cl.use('db'),cl.use('user')]),id=user&&await user.id();if(!db||!id){SV.cs='off';SV.on?.();return}SV.col=db.collection('data/users/'+id);
   SV.col.doc('main').onSnapshot(s=>{if(s.metadata.fromCache||s.metadata.hasPendingWrites)return;const d=s.exists?s.data():null;if(d&&d.tab==SV.tab){SV.cr=max_(SV.cr,d.rev);return}SV.cloud?.(d)},e=>{SV.cs=e&&e.code=='revoked'?'off':'err';SV.on?.()})}catch{SV.cs='off'}SV.on?.()},
 /* đọc đủ các phần của một bản trên tài khoản */
 async full_(d,id='main'){if(!d)return null;let z=d.z;for(let i=1;i<(d.n||1);i++){const p=await SV.col.doc(id+'-'+i).get();if(!p.exists||p.data().rev!=d.rev)return null;z+=p.data().z}return{app:d.app,v:d.v,rev:d.rev,t:d.t,dev:d.dev,sum:d.sum,c:d.c,z}},
 async putDoc(id,s){const L=[];for(let i=0;i<s.z.length;i+=60000)L.push(s.z.slice(i,i+60000));for(let i=1;i<L.length;i++)await SV.col.doc(id+'-'+i).set({rev:s.rev,z:L[i]});await SV.col.doc(id).set({...s,z:L[0]||'{}',n:max_(1,L.length),tab:SV.tab})},
 async push(){if(SV.cs!='ok'||SV.busy||!SV.dc||SV.pas||!SV.has())return;SV.busy=1;SV.dc=false;try{SV.m.rev=max_(SV.m.rev,SV.cr+1);const s=SV.snap();await SV.putDoc('main',s);SV.cr=s.rev;SV.ct=Date.now();SV.meta({cl:s.rev,dl:SV.dc?1:0});const day=new Date().getDay();if(SV.m.day!==day+'/'+new Date().getDate()){await SV.putDoc('day-'+day,s);SV.meta({day:day+'/'+new Date().getDate()})}SV.fail=0}
   catch(e){SV.dc=true;SV.fail=(SV.fail||0)+1;const c=e&&e.code;if(c=='revoked'||c=='not_granted'||c=='capability_disabled')SV.cs='off';else if(c=='quota_exceeded'||c=='invalid_argument')SV.cs='err'}
   SV.busy=0;SV.on?.()},
 flush(){SV.keep();SV.push()},
 tick(){const n=Date.now();if(SV.dirty&&n-SV.snapT>45e3)SV.keep();if(SV.dc&&n-SV.ct>25e3*(1+(SV.fail||0)*3))SV.push();if(n-SV.ptT>6e5&&n-SV.chg<6e5)SV.point()}};
const max_=(a,b)=>Math.max(a||0,b||0);
/* dữ liệu của nơi đang ghé và bản xem thử chỉ ở trong bộ nhớ, không ghi vào bản lưu */
const TMPK=/_(gx|mz)$/,TMPV={};
const store={get(k){if(TMPK.test(k))return k in TMPV?JSON.parse(TMPV[k]):null;const s=SV.raw.get(k);if(s==null)return null;try{return JSON.parse(s)}catch{return null}},
 set(k,v){if(TMPK.test(k)){if(v!==undefined)TMPV[k]=JSON.stringify(v);return}const s=JSON.stringify(v);if(s===undefined||SV.raw.get(k)===s)return;SV.raw.set(k,s);SV.write(k,s);if(!ONDEV.test(k))SV.mark(k)},
 del(k){if(!SV.raw.has(k))return;SV.raw.delete(k);if(!SV.pas)SV.lsDel(PFX+k);SV.mark(k)}};
/* ---- Đọc lúc mở game: kiểm từng khóa, khóa hỏng thì lấy lại từ bản chụp lành gần nhất ---- */
(()=>{const K=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(PFX))K.push(k.slice(PFX.length))}}catch{SV.ls=false}
 for(const k of K){const s=SV.lsGet(PFX+k);if(s==null)continue;try{JSON.parse(s);SV.raw.set(k,s)}catch{SV.bad.push(k)}}
 let m=null;try{m=JSON.parse(SV.raw.get('sv')||'null')}catch{}SV.m=m&&typeof m=='object'&&m.dev?m:{rev:0,cl:0,dl:0,dev:uid()};SV.m.rev=+SV.m.rev||0;
 {const s=SV.slots()[0],d=s&&SV.read(s);if(d){for(const k in d)if(!SV.raw.has(k)){const x=JSON.stringify(d[k]);SV.raw.set(k,x);SV.lsSet(PFX+k,x);SV.fixed++}try{const z=JSON.parse(SV.lsGet('nganha-s1')||'null');SV.si=z&&z.t==s.t?1:0}catch{}}}
 SV.raw.set('sv',JSON.stringify(SV.m));
 /* hai cửa sổ cùng mở: cửa sổ mở sau giữ quyền ghi, cửa sổ trước ngừng ghi để không đè nhau */
 SV.lsSet(PFX+'tab',JSON.stringify(SV.tab));addEventListener('storage',e=>{if(e.key==PFX+'tab'&&e.newValue&&e.newValue!=JSON.stringify(SV.tab)&&!SV.pas){SV.pas=true;SV.passive?.()}});
 addEventListener('pagehide',()=>SV.flush());document.addEventListener('visibilitychange',()=>{if(document.hidden)SV.flush()});setInterval(()=>SV.tick(),5000);
 try{navigator.storage?.persist?.().catch(()=>{})}catch{}})();
