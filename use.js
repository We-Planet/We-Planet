/* Dùng được mọi thứ: đồ trong nhà, công trình đời sống ngoài trời, sinh vật */
const pick_=L=>L[floor(Math.random()*L.length)],clock_=()=>{const d=new Date;return`${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`};
Object.assign(FU.clk,{a:'time'});Object.assign(FU.tro,{a:'gems'});Object.assign(FU.vin,{a:'vine',ic:'drop'});Object.assign(FU.loo,{a:'loom'});Object.assign(FU.pot,{a:'pots',ic:'r_crf'});Object.assign(FU.cab,{a:'mus'});Object.assign(FU.scr,{a:'look',ic:'suit'});Object.assign(FU.tap,{a:'lore'});Object.assign(FU.shp2,{a:'toy'});
const HU={
 time(q,e){A.fx('hover');const n=new Date().getHours();hSay(`${clock_()}, ${n<5?'khuya rồi đó':n<11?'chúc buổi sáng':n<14?'giờ cơm trưa':n<18?'chiều êm':'tối rồi, nghỉ thôi'}`,'day')},
 gems(q,e){e.bn=1;A.fx('pick',3);sparks({s:q.hm.s,fxs:q.fxs=q.fxs||[]},V(e.o.x,e.d.y,e.o.z),'#bfe8ff',12,.7,1);hSay(`Bạn đang có ${gems} tinh thể`,'gem')},
 vine(q,e){A.fx('grow');e.bn=1;sparks({s:q.hm.s,fxs:q.fxs=q.fxs||[]},V(e.o.x,e.d.y+.2,e.o.z),'#9fe0ff',12,.8,3);if(cdn('vn'+e.o.x+e.o.z,120))xp(1)},
 loom(q,e,c){if(!afford({car:2}))return lackMsg({car:2});pay({car:2});return c.act('loom',{...c.fr(),T:3.2,done(){const s=bs_(q.w.id),g=gdO(s);g.clo=(g.clo||0)+1;bsS(q.w.id);xp(4);A.fx('ok');hSay('Dệt xong một tấm vải, đã vào kho','r_clo')}})},
 pots(q,e){const c=CUL[q.w.id];A.fx('hover');e.bn=.6;say(c?`${c[1]}, ${c[0]} nặn bằng tay đó.`:'Mỗi chiếc một dáng, không cái nào giống cái nào.','Kệ gốm')},
 mus(q){A.fx('scan');return XS_.mus(q,null)},
 lore(q){const c=CUL[q.w.id];A.fx('hover');say(c?c[6]:'Tấm vải kể lại chuyến đi đầu tiên.',c?c[2]:'Tranh vải')},
 toy(q,e){A.fx('gust');const H=q.hm,o=e.o;let t=0;(q.fxs=q.fxs||[]).push({l:1,step(d){t=min(1.8,t+d);const k=t/1.8;e.g.rotation.y=o.r*PI/2+TAU*(k*k*(3-2*k));if(t<1.1&&rnd()<.5)sparks({s:H.s,fxs:q.fxs},V(o.x,.84,o.z),'#ffc58a',1,.35,.6);if(k>=1){e.g.rotation.y=o.r*PI/2;this.l=0}}});const n=next_();hSay(n?`Chuyến tới: ${by[n].n}`:'Bay hết mọi nơi rồi','fly')}};
/* ngồi bệt xuống thảm: chạm vào thảm khi đang đứng trên đó */
function hRug(H,e){const P=H.P;H.goal=null;H.act={e:null,m:'flo',k:0,t:0,x0:P.x,z0:P.z,f0:P.f,x:P.x,z:P.z,y:-.36,f:P.f,T:2,stay:1,tick(dt){if(bd.e<.75)bd.e+=dt*.01}};P.sp=0;A.fx('click')}
/* thú trong nhà tự đi loanh quanh */
function petRoam(H,c,dt){c.wt=(c.wt??3)-dt;let v=0;if(H.act&&H.act.pia||H.ed)c.p=[];if(c.p&&c.p.length){const[a,b]=c.p[0],d=hypot(a-c.x,b-c.z);if(d<.14)c.p.shift();else{const da=dAng(atan2(-(a-c.x),-(b-c.z)),c.f||0);c.f=(c.f||0)+clamp(da,-1,1)*min(1,dt*5);v=.5*(1-.7*min(1,abs(da)))}if(!c.p.length)c.wt=4+rnd()*9}else if(c.wt<0&&!H.ed){const P=H.P,nr=rnd()<.45,n=hNear(H,nr?P.x+rr(-.8,.8):rr(-H.r.R.W/2+.7,H.r.R.W/2-.7),nr?P.z+rr(-.8,.8):rr(-H.r.R.D/2+.7,H.r.R.D/2-.7));c.p=hPath(H,c.x,c.z,n[0],n[1]);c.wt=5}
 c.sp+=(v-c.sp)*min(1,dt*6);if(c.sp<.02&&!v)c.sp=0;c.x-=sin(c.f||0)*c.sp*dt;c.z-=cos(c.f||0)*c.sp*dt;const hs=H.it.find(e=>e.o.k=='nst'),on=hs&&hypot(hs.o.x-c.x,hs.o.z-c.z)<.42;c.y0=mix(c.y0??.2,on?.2:.01,min(1,dt*7));c.g.position.x=c.x;c.g.position.z=c.z;c.g.rotation.y=c.f||0}

/* ---- Ngoài trời ---- */
/* chỗ ngồi: x, y, z trong hệ của công trình rồi tới hướng mặt */
const SEAT={ben:[[.42,.07,.05,PI],[-.42,.07,.05,PI]],swg:[[.24,0,0,PI],[-.3,0,0,PI]],tbl:[[-.98,.1,.1,-PI/2],[.98,.1,.1,PI/2]],bil:[[0,.05,.35,0],[1.25,.05,.35,0],[-1.25,.05,.35,0],[.3,.05,1.35,0]],pav:[0,1,2,3].map(i=>{const a=i*PI/3+PI+.52;return[cos(a)*.8,.13,sin(a)*.8,atan2(cos(a),sin(a))]}),fer:[0,1,2,3,4,5].map(i=>[i,0,0,PI])};
const mvOf=(e,n)=>{const m=e.g.userData.mv.find(m=>m[1]==n);return m&&m[0]};
function seatW(e,i,go){const s=SEAT[e.b.k][i],r=e.b.r||0,v=V(s[0],s[1],s[2]);if(e.b.k=='swg'){const h=mvOf(e,'swing');rx=h.rotation.x;/* đang bước tới thì nhắm chỗ xích đu đứng yên */if(go)h.rotation.x=0;else h.userData.oc=tU.value;h.updateWorldMatrix(true,false);h.localToWorld(v.set(s[0],-1.77,.05));v.y-=.4;h.rotation.x=rx}else if(e.b.k=='fer'){const h=mvOf(e,'cab'+i);h.updateWorldMatrix(true,false);h.localToWorld(v.set(0,-.9,-.16));}else{e.g.updateWorldMatrix(true,false);e.g.localToWorld(v)}return[v.x,v.y,v.z,r+s[3]]}
const seatFree=(q,e,me_)=>{const L=SEAT[e.b.k].map((_,i)=>i).filter(i=>!q.fk.some(f=>f.st&&f.st.e==e&&f.st.i==i)&&!(me_&&q.us&&q.us.e==e&&q.us.i==i));return L.length?L:[]};
const outOf=(q,e,m)=>(x,z)=>!e||!e.d||!q.solid.some(s=>hypot(s[0]-x,s[1]-z)<s[2]+m);
function usOn(q,e,o){const P=q.P;if(q.us)usOff(q,1);if(ACT[o.m]){o.ac=o.m;o.m=''}actEnd(q.as);if(o.ac)actSet(q.as,o.ac,o.ax);q.goal=null;q.sit=0;P.sp=0;P.vy=0;P.air=0;q.us={e,m:'sit',t:0,k:0,x0:P.x,y0:P.y,z0:P.z,f0:P.f,T:2,...o};if(o.dist){q.us.d0=q.dist;q.dist=max(q.dist,o.dist)}A.fx('click')}
/* đang ngồi thì đứng dậy trước rồi mới đi; now: bỏ ngay */
function usOff(q,now){const u=q.us,P=q.P;if(!u)return;if(u.ac||u.wlk)actEnd(q.as);if(u.wlk&&!now&&q.phase=='go'&&q.o2>.03){if(u.r&&u.r.on&&!u.out){u.out=1;u.stay=0;u.pp=null;u.yg=null;if(u.d0){q.dist=u.d0;u.d0=0}q.cy=null;return}if(u.out)return;u.x0=P.x;u.z0=P.z}q.us=null;if(u.d0)q.dist=u.d0;q.as.rotation.x=0;if(u.stay){P.x=u.x0;P.z=u.z0;P.y=height(q.l,P.x,P.z);P.air=0;P.vy=0;q.cy=null}}
function usStep(q,dt){const u=q.us,P=q.P;if(!u)return;if(u.e&&u.e.d&&(!q.bl.includes(u.e)||u.e.b.br)||q.o2<.03||q.phase!='go'){u.stay=1;return usOff(q,1)}
 if(u.wlk){let r;if(u.out){u.yg=u.yg??height(q.l,u.pp?u.pp[0]:P.x,u.pp?u.pp[2]:P.z);if(sitOut(u,dt,outOf(q,u.e,.35))){u.wlk=0;u.stay=1;u.x0=P.x;u.z0=P.z;return usOff(q,1)}r=u.r;if(u.wo)r.y=height(q.l,r.x,r.z)}else{r=sitGo(u,dt,u.pos(dt));if(!r.on)r.y=height(q.l,r.x,r.z);else if(!u.yh){u.yh=1;u.y0=height(q.l,u.gx,u.gz)}}P.x=r.x;P.y=r.y;P.z=r.z;P.f=r.f;P.sp=0;P.vy=0;P.air=0;q.as.position.set(P.x,P.y,P.z);q.as.rotation.set(0,P.f,0);if(!u.out&&u.c>=1){u.t+=dt;if(u.tick)u.tick(dt)}return}
 u.t+=dt;u.k=min(1,u.k+dt/.55);const e=u.k*u.k*(3-2*u.k),p=u.pos?u.pos(dt):[u.x0,u.y0,u.z0,u.f];P.x=mix(u.x0,p[0],e);P.y=mix(u.y0,p[1],e);P.z=mix(u.z0,p[2],e);P.f=u.f0+dAng(p[3],u.f0)*e;P.sp=0;P.vy=0;P.air=0;q.as.position.set(P.x,P.y,P.z);q.as.rotation.set(0,P.f,0);if(u.tick)u.tick(dt);if(!u.stay&&u.t>u.T){const d=u.done;usOff(q,1);d&&d()}}
const usSit=(q,e,o={})=>{const L=seatFree(q,e);if(!L.length){A.fx('fail');return toast('<b>Hết chỗ rồi, chờ một lát nhé</b>')}const P=q.P,i=o.i??L.map(i=>{const p=seatW(e,i);return[hypot(p[0]-P.x,p[2]-P.z)+(e.b.k=='fer'?p[1]:0),i]}).sort((a,b)=>a[0]-b[0])[0][1];usOn(q,e,{i,stay:1,wlk:e.b.k!='fer',pos(){return seatW(e,i,this.wlk&&!(this.c>0))},...o,tick(dt){if(bd.e<.75)bd.e+=dt*.01;o.tick&&o.tick(dt)}})};
const usDo=(q,e,m,T,done)=>usOn(q,e,{m,T,f:atan2(-((e.b||e).x-q.P.x),-((e.b||e).z-q.P.z)),done:()=>ls==q&&done()});
const uSpk=(q,e,y,c,n=16,v=2,g=3)=>sparks(q,V(e.b.x,e.b.y+y,e.b.z),c,n,v,g),uSay=(t,i)=>toast(`${ic(i)}<b>${t}</b>`,2400);
const wave_=q=>{for(const f of q.fk)if(hypot(f.x-q.P.x,f.z-q.P.z)<18)f.wv=1.6},salute=q=>{NET.em={k:'hi',t:0,i:(NET.ei=(NET.ei||0)+1)};NET.ts=0};
const FILM=['Người đầu tiên trồng cà chua trên Sao Hỏa','Con cáo và vầng trăng lạ','Bảy ngày dưới băng Europa','Bản tình ca của tàu Voyager','Cơn bão ba trăm tuổi','Ai để quên cờ-lê ngoài khoang?'],WISH=['Mong tàu nào cũng về đúng hẹn.','Mong vườn rau năm nay trúng mùa.','Mong có thêm người tới ở cùng.','Mong gặp một sinh vật chưa ai từng thấy.','Mong nhà mình ở quê vẫn khỏe.'];
const dirW=(q,x,z)=>{const a=dAng(atan2(-(x-q.P.x),-(z-q.P.z)),q.yaw);return abs(a)<.6?'trước mặt':abs(a)>2.5?'sau lưng':a>0?'bên trái':'bên phải'};
const water_=(q,e,y,t)=>usDo(q,e,'pour',1.9,()=>{A.fx('grow');e.bn_=1;uSpk(q,e,y,'#9fe0ff',14,1.2,3);if(cdn('w'+e.b.x+e.b.z,150)){xp(2);uSay(t,'drop')}}),wish_=(q,e)=>usDo(q,e,'toss',.95,()=>{A.fx('splash');uSpk(q,e,.5,'#cfeaff',22,2.2,5);if(cdn('ws',150)){xp(3);say(pick_(WISH),'Điều ước')}});
const USE={
 ben:{ic:'bench',t:'Ngồi nghỉ',f:usSit},pav:{ic:'bench',t:'Ngồi nghỉ',f:usSit},
 swg:{ic:'swing',t:'Đu xích đu',f:usSit},
 fer:{ic:'wheel',t:'Lên đu quay',f:(q,e)=>usSit(q,e,{dist:9})},
 bil:{ic:'play',t:'Xem phim',f(q,e){usSit(q,e,{dist:6,ac:'rec'});uSay('Đang chiếu: '+pick_(FILM),'play');for(const f of q.fk)if(!f.st&&hypot(f.x-e.b.x,f.z-e.b.z)<30){f.se=e;f.wt=7.9;const a=(e.b.r||0),r=e.d.r+1;f.tx=e.b.x+sin(a)*r;f.tz=e.b.z+cos(a)*r}}},
 tbl:{ic:'tea',t:'Uống trà',f(q,e){let k=0;usSit(q,e,{tick(dt){if(!this.ac){this.ac='sip';actSet(q.as,'sip')}if((k+=dt)>2.5&&k<9){k=9;q.hot=max(q.hot||0,90);A.fx('ok');uSay('Trà ấm, bước chân nhanh hơn','tea')}}})}},
 rob:{ic:'tea',t:'Nhận trà',f:(q,e)=>usDo(q,e,'sip',3.1,()=>{e.bn_=1;A.fx('chirp');if(cdn('rob',120)){q.hot=max(q.hot||0,120);xp(2);uSay('Trà nóng, bước chân nhanh hơn','tea')}else say('Từ từ thôi, uống nữa là mất ngủ đó.','Robot bán trà')})},
 bal:{ic:'balloon',t:'Bay lên cao',f(q,e){const h=mvOf(e,'float');let y=0;usOn(q,e,{m:'',stay:1,dist:11,pos(){y=26*sst(1,11,q.us?q.us.t:0);h.position.y=2.2+y+sin(tU.value*.5)*.25;h.updateWorldMatrix(true,false);const v=h.localToWorld(V(0,1.1,0));return[v.x,v.y,v.z,q.yaw]}});A.fx('gust')}},
 fir:{ic:'fire',t:'Hơ tay cho ấm',f:(q,e)=>usDo(q,e,'warm',2.9,()=>{q.hot=max(q.hot||0,90);uSpk(q,e,.6,'#ffb27a',18,1.4,-1);A.fx('ok');uSay('Ấm người, bước chân nhanh hơn','fire')})},
 fou:{ic:'drop',t:'Thả điều ước',f:wish_},pnd:{ic:'drop',t:'Thả điều ước',f:wish_},wtl:{ic:'drop',t:'Thả điều ước',f:wish_},
 tot:{ic:'rock',t:'Xếp thêm đá',f:(q,e)=>usDo(q,e,'lay',1.7,()=>{e.n_=(e.n_||4)+1;e.bn_=1;A.fx('drop');uSpk(q,e,.9,'#e8d8c0',8,1,4);if(e.n_%4)uSay(`${e.n_} hòn, vẫn đứng vững`,'rock');else{e.n_=4;A.fx('kick');say('Ôi, đổ mất rồi. Xếp lại từ đầu nhé.')}})},
 plt:{ic:'leaf',t:'Tưới cây',f:(q,e)=>water_(q,e,.7,'Mầm cây tươi hẳn')},flw:{ic:'flower',t:'Tưới hoa',f:(q,e)=>water_(q,e,.6,'Hoa sáng thêm một chút')},arc:{ic:'flower',t:'Tưới hoa',f:(q,e)=>water_(q,e,1.8,'Dây leo xanh thêm một chút')},
 aqa:{ic:'fish',t:'Cho cá ăn',f:(q,e)=>usDo(q,e,'toss',1.1,()=>{A.fx('splash');uSpk(q,e,1.5,'#ffd9a0',12,.8,3);if(cdn('aqa',240)){bag.i.meal=(bag.i.meal||0)+1;bagS();uSay('Cá no, bạn hái được một suất rau','meal')}else uSay('Cả đàn bơi lên đớp mồi','fish')})},
 dom:{ic:'leaf',t:'Hít thở',f:(q,e)=>usDo(q,e,'brea',2.6,()=>{q.o2=1;q.low=0;A.fx('o2');uSpk(q,e,1,'#9dffb8',20,3,1);uSay('Đầy bình oxy','o2')})},
 sta:{ic:'suit',t:'Chào',f(q,e){salute(q);const n=Object.keys(ST.v||{}).length;say(n>1?`Từ bước chân đầu tiên tới giờ, bạn đã đặt chân lên ${n} thế giới.`:'Bước chân đầu tiên của bạn nằm ngay ở đây.','Tượng người mở đường')}},
 obe:{ic:'book',t:'Đọc cột mốc',f(q){A.fx('scan');const n=sumB(s=>s.st>0?1:0);say(`Thời ${AGN[civ.a]}. ${n} căn cứ có người ở, ${sumB(s=>s.pop||0)} cư dân.`,'Cột mốc văn minh')}},
 mur:{ic:'pic',t:'Ngắm tranh',f(q){const c=CUL[q.w.id];A.fx('hover');say(c?c[6]:'Bức tranh vẽ chuyến đi đầu tiên.',c?c[2]:'Tường tranh')}},
 whl:{ic:'whale',t:'Lắng nghe',f(q,e){A.fx('whale');uSpk(q,e,2.2,'#a8d8ff',26,2,-.5);wave_(q);uSay('Tiếng hát trầm vang xa trên đồng đá','whale')}},
 ped:{ic:'gem',t:'Ngắm đặc sản',f(q,e){const s=bs_(q.w.id),x=SPEC[q.w.id];A.fx('scan');uSpk(q,e,1.2,x&&s.sp?x[2]:'#ffffff',14,1.2,1);if(!x)return uSay('Nơi này không có đặc sản để trưng','gem');uSay(s.sp?x[0]:'Bệ còn trống. Đặc sản nằm đâu đó quanh đây','gem')}},
 hol:{ic:'orbit',t:'Mở bản đồ',f(q){A.fx('scan');const n=next_();say(n?`Nơi nên tới tiếp theo là ${by[n].n}.`:'Mọi nơi tới được đều đã xong việc.','Bản đồ sao')}},
 sgn:{ic:'pin',t:'Xem biển',f(q){A.fx('hover');const P=q.P,L=q.it.filter(o=>o.k=='exs').map(o=>[hypot(o.x-P.x,o.z-P.z),o]).sort((a,b)=>a[0]-b[0])[0];say(L?`Có mẫu vật cách đây ${Math.round(L[0])} mét, ${dirW(q,L[1].x,L[1].z)}.`:`Tàu đậu cách đây ${Math.round(hypot(P.x+9,P.z+7))} mét, ${dirW(q,-9,-7)}.`,'Biển chỉ đường')}},
 gat:{ic:'ring',t:'Bật cổng chào',f(q,e){A.fx('rise');uSpk(q,e,2.4,'#ffd9f0',30,3,2);wave_(q)}},
 xma:{ic:'pine',t:'Thắp đèn',f(q,e){A.fx('ok');for(let i=0;i<4;i++)setTimeout(()=>ls==q&&uSpk(q,e,.8+i*.6,['#ffd24a','#ff9db0','#9dffb8','#9fd8ff'][i],10,1.2,1),i*180);wave_(q)}},
 mon:{ic:'lamp',t:'Rọi sáng',f(q,e){A.fx('big');for(let i=0;i<5;i++)setTimeout(()=>ls==q&&uSpk(q,e,1+i*2.4,'#fff0b8',16,2.4,-1),i*140);wave_(q)}},
 pet:{ic:'paw',t:'Gọi thú về',f(q,e){const L=q.cr.filter(c=>c.tame);A.fx('chirp');if(!L.length)return uSay('Tặng Bánh thưởng cho một con thú, nó sẽ về đây ở','paw');for(const c of L){c.hop=1;heart(q,c)}A.fx('purr');stat('pat')}}};
USE.eco=USE.dom;
for(const k in USE)if(!BD[k])delete USE[k];
function useOn(q,e){if(q.carry)return say('Đặt đồ xuống trước đã nhé.');USE[e.b.k].f(q,e)}
/* cư dân cũng ra ghế ngồi */
const folkSeat=(q,f)=>{const L=q.bl.filter(e=>SEAT[e.b.k]&&!e.b.br&&e.b.k!='fer'&&seatFree(q,e,1).length);if(!L.length||rnd()>.45)return;const e=L[floor(rnd()*L.length)];f.se=e;return e};
function folkSit(q,f,dt){const s=f.st;f.wt-=dt;if(!q.bl.includes(s.e)){f.st=null;f.wt=3;f.tx=f.x;f.tz=f.z;return}if(s.x0==null)Object.assign(s,{x0:f.x,y0:f.y,z0:f.z,f0:f.f});if(f.wt<0&&s.r&&s.r.on&&!s.out){s.out=1;s.yg=height(q.l,f.x,f.z)}if(s.out){const ok_=sitOut(s,dt,outOf(q,s.e,.34));if(s.wo)s.r.y=height(q.l,s.r.x,s.r.z);if(ok_){f.st=null;f.wt=3+rnd()*2;f.x=s.r.x;f.z=s.r.z;f.tx=f.x;f.tz=f.z;return}}else{sitGo(s,dt,seatW(s.e,s.i,!(s.c>0)));if(!s.r.on)s.y0=s.r.y=height(q.l,s.r.x,s.r.z)}f.x=s.r.x;f.y=s.r.y;f.z=s.r.z;f.f=s.r.f;f.sp=s.r.s;f.g.position.set(f.x,f.y,f.z);f.g.rotation.y=f.f;if(s.c>=1&&!s.out&&s.mk&&f.g.userData.act?.k!=s.mk)actSet(f.g,s.mk);else if(s.out)actEnd(f.g);gaze(f.g,f,q.P.x,q.P.z,4.5);f.g.userData.pose?.(dt,f.sp,0,0,f.wv>0?2:0,s.r.on?'sit':'',q.w.g||9);if(f.wv>0)f.wv-=dt;Object.assign(f.it,{x:f.x,y:f.y+.9,z:f.z});f.it.ic=f.rq?'r_'+f.rq.k:'say'}
const folkArr=(q,f)=>{const e=f.se;f.se=null;if(!e||!q.bl.includes(e)||hypot(e.b.x-f.x,e.b.z-f.z)>e.d.r+2)return;const L=seatFree(q,e,1);if(!L.length)return;f.st={e,i:L[floor(rnd()*L.length)],k:0,x:f.x,y:f.y,z:f.z};f.wt=14+rnd()*22;f.st.mk=f.mk||(e.b.k=='can'?'eat':e.b.k=='tbl'?'sip':rnd()<.3?'book':'');f.mk=null};
/* vuốt ve: cúi lại gần, thú đáp lại, đôi khi tha về một món nhỏ */
function patC(q,c){if(q.us||q.carry)return;c.scare=0;usDo(q,c,'pat',1.9,()=>{c.hop=1;c.fr=1;heart(q,c);A.fx(c.k=='bunny'||c.k=='crab'?'chirp':'purr');if(c.pt>tU.value)return;c.pt=tU.value+4;stat('pat');xp(2);c.np=(c.np||0)+1;if(c.np==3){addRes((RICH[q.w.id]||'met').split(' ')[0],1);uSay('Nó tha về tặng bạn một món','paw')}})}
