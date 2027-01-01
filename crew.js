/* ---- Chung tay: dân cư và robot hái nhà kính, dỡ kho đầy, dựng nhà cùng nhau ---- */
Object.assign(JBN,{hai:'hái rau',gom:'dọn khoang mỏ',cho:'chở hàng',keo:'kéo lưới về',dung:'dựng nhà',buoc:'mang đồ về kho'});
const crRp=(b,id)=>{const h=b.h;return h&&h.it?h.it.filter(o=>o.k=='gbd'&&o.p&&gbP(o,id)>=1).length:0};
/* việc đang chờ người: [loại, động tác, thời gian, lời] */
function crWant(q,e,s=bs_(q.w.id)){const b=e.b,k=b.k,u=uM(b),id=q.w.id;if(b.br||e.cn||q.co)return null;
 if(k=='grn')return stored(b)>=min(3,floor(3*u))||crRp(b,id)?['meal','plant',5.5,'hai']:null;
 if(/^(usw|ufc)$/.test(k))return stored(b)>=min(3,floor(3*u))?['meal','note',5,'keo']:null;
 if(k=='min')return stored(b)>=min(MCAP*u,floor(MCAP*u))?['box','fix',4.5,'gom']:null;
 if(k=='frm')return(b.p||0)>=recT(b,id)+15&&(gdO(s).fod||0)<capG(s)?['r_fod','hoe',6,'hai']:null;
 if(BD[k].pr&&!b.off){const r=prodSt(b,s,id,vit(q.w,s),capG(s));if(r[0]=='full'&&(r[2]||BD[k].pr.o=='raw'))return['box','grab',1.4,'cho',r[2]]}return null}
const crBg=(q,k,n)=>{bag[k]=(bag[k]||0)+n;bagS()};
/* hàng về tới nơi mới tính, nên bỏ dở giữa chừng cũng không mất gì */
function crTake(q,e,x,z){const W=crWant(q,e);if(!W)return 0;const b=e.b,id=q.w.id,s=bs_(id),g=gdO(s),cp=capG(s),L=(RICH[id]||'met sil car ice').split(' ');let t='';
 if(W[0]=='meal'){const n=stored(b);if(n){bag.i.meal=(bag.i.meal||0)+n;bagS();b.t=Date.now();t+=ic('meal')+`<b>+${n}</b>`}if(b.k=='grn'){const f=gbTend(b,id,0,1);if(f)t+=ic('r_fod')+`<b>+${f}</b>`}}
 else if(b.k=='min'){const n=stored(b);b.t=Date.now();crBg(q,L[0],Math.ceil(n/2));if(n>1)crBg(q,L[1+floor(rnd()*(L.length-1))],floor(n/2));t=ic('box')+`<b>+${n}</b>`}
 else if(b.k=='frm'){const c=CROP[b.cr||'let'],n=min(c.f,cp-(g.fod||0));g.fod=(g.fod||0)+n;b.p=0;t=ic('r_fod')+`<b>+${n}</b>`}
 else{const k=W[4]||L.find(k=>(g[k]||0)>=cp);if(!k)return 0;const n=min(8,floor((g[k]||0)*.2));g[k]-=n;crBg(q,L[0],2);t=ic('r_'+k)+`<b>−${n}</b>`+ic('r_'+L[0])+'<b>+2</b>'}
 bsS(id);if(x!=null&&!q.hm&&hypot(x-q.P.x,z-q.P.z)<16){toast(t);A.fx('pick',1)}hudUp(1);return 1}
const crBusy=(q,f,e)=>q.fk.some(o=>o!=f&&o.gt&&o.gt.cw==e)||(q.rbL||[]).some(o=>o.jb&&o.jb.hv&&o.jb.e==e);
function crPick(q,f){if(q.co||q.w.id=='gx')return null;const s=bs_(q.w.id);if(s.pop<1)return null;const N=q.bl.filter(e=>hypot(e.b.x-f.x,e.b.z-f.z)<55).sort((a,b)=>hypot(a.b.x-f.x,a.b.z-f.z)-hypot(b.b.x-f.x,b.b.z-f.z));
 for(const e of N){if(e.cn&&q.fk.filter(o=>o!=f&&o.gt&&o.gt.cb==e).length<3){const j=goJob(q,f,e,['fix','crate','hit'][f.i%2],6,{lx:(f.i%3-1)*1.3,cb:e,lb:'dung'});if(j)return j}}
 if(buoi()==5)return null;const dry=N.filter(e=>!e.d.uw&&!e.b.br);
 for(const e of N){if(crBusy(q,f,e))continue;const W=crWant(q,e,s);if(!W)continue;const at=e.d.uw?dry[0]:e;if(!at)continue;const cho=W[3]=='cho',to=dry.find(o=>o!=at&&(cho?/^(prt|trd|mkt|trm)$/:/^(war|can|hab|loc|blk|inf)$/).test(o.b.k))||dry.find(o=>o!=at&&/^(war|hab|loc|blk|inf|mkt|prt|sol)$/.test(o.b.k));
  const end=g=>{crTake(q,e,g.x,g.z)};const b=to&&goJob(q,f,to,'grab',.9);const j=goJob(q,f,at,W[1],W[2],b?{cw:e,lb:W[3],nx:{...b,hold:1,lb:'buoc',cw:e,on:()=>end(f)}}:{cw:e,lb:W[3],on:()=>{f.crE=e}});if(j){if(!b)j.nx={x:j.x,z:j.z,cx:j.cx,cz:j.cz,k:'grab',T:.6,e:at,cw:e,lb:W[3],on:()=>end(f)};return j}}
 return null}
{const f=lifePick;lifePick=function(q,o){return crPick(q,o)||f(q,o)}}
/* ---- Giàn giáo: nhà mới dựng có cọc, ván và người cùng làm, xong thì hạ xuống ---- */
function crScaf(q,e){const K=kit(),r=e.d.r+.02,k_=e.g.scale.x,bx=(e.g.scale.setScalar(1),e.g.updateMatrixWorld(true),new T3.Box3().setFromObject(e.g)),H=clamp(bx.max.y-e.g.position.y,1.6,7.2)*.92,n=r>5?12:8,lv=max(1,Math.round(H/2));for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,x=sin(a)*r,z=cos(a)*r;K.cy(.035,.035,H+.5,'s',x,H/2,z,0,0,0,7);K.cy(.09,.1,.05,'d',x,.02,z,0,0,0,10);const a2=(i+1.5)/n*TAU,x2=sin(a2)*r,z2=cos(a2)*r,L=hypot(x2-x,z2-z),ry=-atan2(z2-z,x2-x);for(let j=1;j<=lv;j++){if(j==1&&(i==n-1))continue;const y=H*j/lv-.15;K.rb(L,.05,.34,.015,'t',(x+x2)/2,y,(z+z2)/2,0,ry);K.cy(.02,.02,L,'s',(x+x2)/2,y+.55,(z+z2)/2,0,ry,PI/2,6)}if(i%3==1)tub_(K,[[x,.2,z],[(x+x2)/2,H/2,(z+z2)/2],[x2,H-.2,z2]],.018,'a',4)}
 e.g.scale.setScalar(k_);const g=new T3.Group();for(const[m,o]of K.end()){o.userData.keep=0;const x=new T3.Mesh(o,kmat(m,e.b.c||0,q.l,0));x.castShadow=m=='t';x.userData.nocl=1;g.add(x)}
 const P=kit();for(let i=0;i<5;i++)P.rb(.5,.1,1.3,.02,i%2?'t':'2',.03*(i%2),.06+i*.1,0);P.rb(.5,.4,.45,.05,'a',.8,.2,.1);P.rb(.42,.36,.42,.05,'s',.85,.58,.08,.3);const p=new T3.Group();for(const[m,o]of P.end()){o.userData.keep=0;p.add(new T3.Mesh(o,kmat(m,e.b.c||0,q.l,0)))}p.position.set(sin(.9)*(r+.6),0,cos(.9)*(r+.6));p.rotation.y=.6;g.add(p);g.userData.nocl=1;g.position.copy(e.g.position);g.rotation.y=e.g.rotation.y;{const c=cos(g.rotation.y),s=sin(g.rotation.y),X=g.position.x+p.position.x*c+p.position.z*s,Z=g.position.z-p.position.x*s+p.position.z*c;p.position.y=height(q.l,X,Z)-g.position.y}
 q.s.add(g);return{g,H,t:0,p:0,T:min(16,7+e.d.r)}}
function crFree(q,c){q.s.remove(c.g);c.g.traverse(o=>o.geometry&&o.geometry.dispose())}
{const f=bPut;bPut=function(q,b,anim){const e=f(q,b,anim);if(anim&&e&&e.d.r>=1.8&&!e.d.flat&&!e.d.uw&&!q.l.deck&&b.k!='lhs'){try{e.cn=crScaf(q,e);(q.cnL=q.cnL||[]).push(e);for(const o of q.fk)if(!o.st&&!o.se&&!(o.tk>0)&&!(o.gt&&(o.gt.cw||o.gt.cb))&&hypot(o.x-b.x,o.z-b.z)<55){const j=crPick(q,o);if(j&&j.cb==e){jobEnd(o);o.em=null;o.gt=j}}}catch(x){e.cn=null}}return e}}
{const f=bRem;bRem=function(q,e,...a){if(e.cn){crFree(q,e.cn);e.cn=null}return f(q,e,...a)}}
/* ---- Hàng chất cạnh xưởng: kho càng đầy, thùng xếp càng cao ---- */
const crSp=e=>{if(e.crp!==undefined)return e.crp;const f=e.cl&&e.cl.f;if(!f)return null;let b=null,m=.34;for(let i=0;i<14;i++){const a=.55+i*.449,x=sin(a)*e.d.r*.86,z=cos(a)*e.d.r*.86;if(abs(a%TAU)<.5)continue;let h=0;if(f&&f.hi)for(const[u,v]of[[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]])h=max(h,clNr(f,f.hi,x+u,z+v));if(h<m){m=h;b=[x,max(0,h),z,a]}}if(!b){const a=[.8,-.8,2.4,-2.4][e.b.x*7&3],r=e.d.r+.5,A=a+e.g.rotation.y;b=[sin(a)*r,height(ls.l,e.b.x+sin(A)*r,e.b.z+cos(A)*r)-e.b.y,cos(a)*r,a]}return e.crp=b};
let crK_=null;const crBx=()=>{if(crK_)return crK_;const K=kit();K.rb(.44,.34,.34,.03,'t',0,.17,0);for(const s of[-1,1])K.bx(.45,.05,.35,'2',0,.17+s*.13,0);K.bx(.14,.1,.01,'a',0,.18,.176);return crK_=K.end()};
function crPile(q,e,n){if(e.pn===n)return;const p=crSp(e);if(!p)return;if(!e.pg){e.pg=new T3.Group();e.pg.position.set(p[0],p[1],p[2]);e.pg.rotation.y=p[3];e.g.add(e.pg)}while(e.pg.children.length)e.pg.remove(e.pg.children[0]);e.pn=n;for(let i=0;i<n;i++){const[x,y,r]=[[-.24,0,.05],[.25,0,-.08],[0,.345,.16],[.02,.69,-.2]][i],g=new T3.Group();for(const[m,o]of crBx()){o.userData.keep=1;const x_=new T3.Mesh(o,kmat(m,e.b.c||0,q.l,0));x_.castShadow=x_.receiveShadow=true;x_.userData.nocl=1;g.add(x_)}g.position.set(x,y,0);g.rotation.y=r;e.pg.add(g)}}
function crTick(q,dt){for(const e of[...(q.cnL||[])]){const c=e.cn;if(!c||!q.bl.includes(e)){q.cnL.splice(q.cnL.indexOf(e),1);if(c)crFree(q,c);e.cn=null;continue}c.t+=dt;const n=q.fk.filter(o=>o.gt&&o.gt.cb==e&&o.gt.on_).length+(hypot(q.P.x-e.b.x,q.P.z-e.b.z)<e.d.r+3?.6:0);c.p+=dt*((bs_(q.w.id).pop>0?.3:.8)+n*.55);if(rnd()<dt*n*1.6){const a=rnd()*TAU;sparks(q,V(e.b.x+cos(a)*e.d.r,e.b.y+.6+rnd()*c.H*.6,e.b.z+sin(a)*e.d.r),'#ffd58a',4,1.4,2.4)}
  if(c.p>=c.T||c.t>40){c.o=(c.o||0)+dt/1.1;c.g.position.y=e.b.y-c.o*c.o*(c.H+1);if(c.o>=1){crFree(q,c);e.cn=null;let m=0;for(const o of q.fk)if(o.gt&&o.gt.cb==e){o.gt=null;jobEnd(o);actSet(o.g,'clap',{T:2.4});o.wt=2.6;m=1}if(m)A.fx('pick',2)}}}
 if((q.crT=(q.crT||0)-dt)>0||q.co)return;q.crT=3;const s=bs_(q.w.id),g=gdO(s),cp=capG(s);for(const e of q.bl){const p=e.d.pr;if(!p||p.o=='kn'||e.d.uw||e.b.k=='frm'||e.b.br)continue;const k=p.o=='raw'?(RICH[q.w.id]||'met').split(' ')[0]:p.o,v=(g[k]||0)/cp;crPile(q,e,v>=.98?4:v>.6?3:v>.3?2:v>.06?1:0)}}
{const f=baseAnim;baseAnim=function(q,dt){f(q,dt);if(q.bl&&q.fk)crTick(q,dt)}}
