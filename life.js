/* ---- Chuyển động: phi hành gia và sinh vật bước theo quãng đường thật, bàn chân bám đất ---- */
const sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},spring=(o,k,to,w,z,dt)=>{const n=max(1,Math.ceil(dt/.02)),h=dt/n;for(let i=0;i<n;i++){o[k+'v']=(o[k+'v']||0)+((to-o[k])*w*w-(o[k+'v']||0)*2*z*w)*h;o[k]+=o[k+'v']*h}return o[k]};
/* bàn chân trong một chu kỳ: u<b là đang trụ (lùi đều theo thân), còn lại là đưa chân; f>0 phía trước */
function footAt(u,b,T,lift,run){u=((u%1)+1)%1;if(u<b){const k=u/b;return{f:T*(.5-k),y:0,p:k<.14?(1-k/.14)*.3:k>.6?-Math.pow((k-.6)/.4,1.6)*(.55+.25*run):0,s:1-abs(k*2-1),st:1}}const v=(u-b)/(1-b),e=sst(0,1,v);return{f:T*(-.5+e)+T*.1*sin(v*PI)*v,y:lift*sin(PI*Math.pow(v,.78+.1*run)),p:mix(-(.55+.25*run),.32,sst(.1,.85,v)),s:0,st:0}}
/* phi hành gia trong bộ áo thật: r là khung xương 12 khớp */
function suitGait(r,g,jc){const b=r.bones,B=n=>b[n].rotation,L1=.3625,L2=.352,S={y:0,ln:0,ro:0,ax:0,lk:0,lt:0};let w=0,av=0,ph=rnd()*9,lsp=0,lf=null,air0=0,idle=rnd()*20,md={c:0,s:0,m:0,h:0},lz=0;const hp=V(),R_=new T3.Quaternion,E_=new T3.Euler(0,0,0,'XYZ');for(const i of[0,1])b[i].rotation.order='YXZ';
 return(dt,sp,air,jet,scan,mode,gr=9)=>{dt=min(dt,.05);const k=min(1,dt*9),lo=clamp(1-gr/9.8,0,.84),t=tU.value;const sit=mode=='sit',fly=air&&!sit;w+=((air||sit?0:sst(.05,1.1,sp))-w)*min(1,dt*7);av+=((fly?1:0)-av)*min(1,dt*(fly?7:12));for(const[q,n]of[['c','carry'],['s','sit'],['m','mine']])md[q]+=((mode==n?1:0)-md[q])*min(1,dt*7);md.h+=((scan?1:0)-md.h)*min(1,dt*7);
  const run=sst(2.2,7,sp),T=clamp(.34+sp*.17,.34,mix(1.02,1.16,lo)),be=mix(.62,.34,sst(1.2,5.5,sp))-lo*.1*sst(1,4,sp),fq=sp*be/T;ph+=dt*max(fq,.0);
  // gia tốc và quay người: nghiêng theo quán tính
  const fa=g.rotation.y;let tr=0;if(lf!=null&&dt>0)tr=clamp(dAng(fa,lf)/dt,-4,4);lf=fa;const ac=clamp((sp-lsp)/max(dt,.001),-14,14);lsp=sp;spring(S,'ln',clamp(ac*.014,-.16,.16)*(1-av),9,.8,dt);spring(S,'ro',clamp(tr*sp*.012,-.2,.2),8,.8,dt);
  if(air0&&!air){S.yv=(S.yv||0)-1.5-lo*.4}air0=air;spring(S,'y',0,15,.42,dt);idle+=dt;
  // đứng yên: thở, đổi chân trụ, nhìn quanh
  const wi=(1-w)*(1-av)*(1-md.s),sh=sin(idle*.43)+.45*sin(idle*.71+1),sw=clamp(sh*1.3,-1,1),br=sin(idle*1.75);lz-=dt;if(lz<0){lz=2.6+rnd()*4;S.lt=rnd()<.3?0:(rnd()-.5)*1.1}spring(S,'lk',S.lt*wi,2.6,.95,dt);
  const lift=(.13+.2*run+.05*lo),c1=cos(ph*TAU*2),bob=run>.35?-c1*(.035+.03*run+lo*.075):c1*.024;
  const F=[0,1].map(i=>footAt(ph+i*.5,be,T,lift,run)),hy=(run>.35?-.075-.02*run:-.028)+bob;
  const py=hy*w+(-.004+br*.003-abs(sw)*.006)*wi+S.y-av*.0-md.s*.42-md.m*.1,px=(F[0].s-F[1].s)*-.0*w+(F[0].s-F[1].s)*.032*w*(1-run*.6)+sw*.032*wi;
  const yaw=(F[0].f-F[1].f)*.13*w,rol=(F[1].s-F[0].s)*.05*w-sw*.045*wi;
  r.root.position.set(px,0,0);b[0].position.set(0,.93+py,-.02);B(0).set(-(.035+.05*run)*w-md.m*.1,yaw,rol);
  E_.set(B(0).x,B(0).y,B(0).z,'YXZ');R_.setFromEuler(E_).conjugate();
  for(const i of[0,1]){const o=i?-1:1,f=F[i];// bàn chân mục tiêu trong hệ gốc
   const fx=o*mix(.165+.02*(1-w),.115-.03*run,w)-px+(i==(sw>0?1:0)?o*.02*wi:0),fz=-.01-f.f*w-(i?-.045:.05)*wi*o*(1),fy=.17+f.y*w;hp.set(o*.14,-.05,-.01);const d=V(fx,fy-(.93+py),fz).applyQuaternion(R_).sub(hp);const D=clamp(d.length(),.34,L1+L2-.0025),kn=PI-Math.acos(clamp((L1*L1+L2*L2-D*D)/(2*L1*L2),-1,1)),th=atan2(-d.z,-d.y)+Math.acos(clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1)),ab=atan2(d.x,hypot(d.y,d.z))-o*.105;
   const hA=mix(mix(th,(i?.75:.2)+sin(t*2.2+i*2)*.08,av),1.42,md.s),kA=mix(mix(-kn,i?-1.15:-.5,av),-1.4,md.s);B(6+i*2).set(hA,0,mix(ab,o*.05,av));B(7+i*2).set(kA,0,0);B(10+i).x=mix(mix(f.p*w,-.35,av)-(hA+kA)*(1-av*.6)-B(0).x*(1-av),0,md.s)}
  // thân và tay: vai ngược pha với hông, tay trễ nhẹ, khuỷu gập nhiều hơn khi chạy
  const cy=yaw*-1.9;B(1).set(.105*(1-md.m)*(1-.6*run*w)-(.03+.13*run)*w-S.ln+.018*br*wi*.5-md.m*.24-av*.08+md.c*.05,cy+S.lk*.42,-rol*1.25+S.ro+sw*.02*wi);
  for(const i of[0,1]){const o=i?-1:1,bs=-.72+.05*sin(idle*.8+i*2)*wi;
   const ck=cos((ph+i*.5)*TAU-be*PI);/* 1 khi chân cùng bên ở giữa pha trụ... tay đi ngược chân */const fw=sin((ph+i*.5)*TAU-be*PI);let sx=bs+fw*(.34+.26*run)*w-.06*run*w,ex=.3+.05*sin(idle*.9+i)*wi+(.16+.72*run+fw*(.16+.2*run))*w,sz=o*(.1+.05*run*w+lo*.1*w+.012*br*wi+.03*wi*(sw*o>0?1:0)),hx=.18+.1*sin((ph+i*.5)*TAU-be*PI-1)*w;
   const A=av*(1-md.c);sx=mix(sx,-.3+(i?.3:-.1)+sin(t*2.6+i*2)*.08,A);ex=mix(ex,.55,A);sz=mix(sz,o*(.62+sin(t*2.1)*.06),A);
   if(i){sx=mix(sx,.5,md.h);ex=mix(ex,.55+sin(t*3)*.05,md.h);sz=mix(sz,.1,md.h)}
   sx=mix(sx,-.38,md.c);ex=mix(ex,.95,md.c);sz=mix(sz,-o*.02,md.c);hx=mix(hx,.1,md.c);
   sx=mix(sx,i?-.2+sin(t*19)*.12:-.35,md.m);ex=mix(ex,i?.75+sin(t*19+1)*.2:.9,md.m);
   sx=mix(sx,-.42,md.s);ex=mix(ex,.75,md.s);sz=mix(sz,-o*.02,md.s);b[2+i*2].rotation.order='ZXY';B(2+i*2).set(sx,0,sz);B(3+i*2).set(ex,-o*.12*run*w,0);B(13+i).x=hx}
  // đầu giữ hướng nhìn, bù lại lắc của thân
  B(12).set(clamp(.2-(B(1).x-.105)*.55-B(0).x*.3-(md.m*.22)+sin(idle*.5)*.03*wi,-.2,.34),clamp(-(B(0).y+B(1).y)*.7+S.lk*.75+clamp(tr*.09,-.3,.3),-.55,.55),-(B(0).z+B(1).z)*.5);
  jc.forEach(j=>{j.visible=!!jet;j.scale.set(1,.7+Math.random()*.7,1)})}}
/* ---- Khối thân liền: nội suy đường sống qua các mặt cắt ---- */
const cr4=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
/* P: [x,y,z,rộng,cao]; o.c màu, o.g phần phát sáng */
function loft(P,o={}){const n=o.n||26,m=o.m||18,L=P.length-1,ps=[],cl=[],gw=[],ix=[],at=t=>{const s=clamp(t,0,1)*L,i=min(L-1,floor(s)),u=s-i,g=k=>P[clamp(k,0,L)];return[0,1,2,3,4].map(k=>cr4(g(i-1)[k]??g(i-1)[3],g(i)[k]??g(i)[3],g(i+1)[k]??g(i+1)[3],g(i+2)[k]??g(i+2)[3],u))},T_=V(),X=V(),Y=V();
 for(let i=0;i<=n;i++){const t=i/n,a=at(t),b=at(t+.01),c=at(t-.01);T_.set(b[0]-c[0],b[1]-c[1],b[2]-c[2]).normalize();if(o.z)X.set(0,0,1).addScaledVector(T_,-T_.z);else{X.set(1,0,0).addScaledVector(T_,-T_.x);if(X.lengthSq()<.05)X.set(0,0,1).addScaledVector(T_,-T_.z)}X.normalize();Y.crossVectors(X,T_);for(let j=0;j<m;j++){const q=j/m*TAU,k=o.d?1+o.d(t,q):1,rx=max(.0005,a[3])*k,ry=max(.0005,a[4])*k,p=[a[0]+X.x*cos(q)*rx+Y.x*sin(q)*ry,a[1]+X.y*cos(q)*rx+Y.y*sin(q)*ry,a[2]+X.z*cos(q)*rx+Y.z*sin(q)*ry];ps.push(...p);const c_=o.c?o.c(t,sin(q),p,q):[1,1,1];cl.push(...c_);gw.push(o.g?o.g(t,sin(q),p,q):0);if(i<n){const A=i*m+j,B_=i*m+(j+1)%m;ix.push(A,A+m,B_,B_,A+m,B_+m)}}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(ps,3));g.setAttribute('color',new T3.Float32BufferAttribute(cl,3));g.setAttribute('gw',new T3.Float32BufferAttribute(gw,1));g.setIndex(ix);g.computeVertexNormals();g.userData={n,m};return g}
const paint=(g,c,w=0)=>{const n=g.attributes.position.count,k=C(c),a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T3.BufferAttribute(a,3));g.setAttribute('gw',new T3.BufferAttribute(new Float32Array(n).fill(w),1));return g};
function fuseC(L){const M_=new T3.Matrix4,Q_=new T3.Quaternion,E_=new T3.Euler,P=[],N=[],C_=[],G=[],I=[];let o=0;for(const[g,p=[0,0,0],r=[0,0,0],s=1]of L){const e=g.clone();e.applyMatrix4(M_.compose(V(...p),Q_.setFromEuler(E_.set(...r)),Array.isArray(s)?V(...s):V(s,s,s)));const n=e.attributes.position.count,fl=Array.isArray(s)&&s[0]*s[1]*s[2]<0;P.push(...e.attributes.position.array);N.push(...e.attributes.normal.array);C_.push(...e.attributes.color.array);G.push(...e.attributes.gw.array);const ix=e.index?e.index.array:Array.from({length:n},(_,i)=>i);for(let i=0;i<ix.length;i+=3)fl?I.push(ix[i]+o,ix[i+2]+o,ix[i+1]+o):I.push(ix[i]+o,ix[i+1]+o,ix[i+2]+o);o+=n}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setAttribute('color',new T3.Float32BufferAttribute(C_,3));g.setAttribute('gw',new T3.Float32BufferAttribute(G,1));g.setIndex(I);return g}
/* da sinh vật: viền sáng khi nhìn nghiêng, hoa văn phát sáng chạy dọc thân */
function skinM(glowC,rim='#ffffff',o={}){const m=new T3.MeshStandardMaterial({color:'#c9c2cc',vertexColors:true,roughness:.62,metalness:0,envMapIntensity:.6,...o}),u={gc:{value:C(glowC)},rc:{value:C(rim)},gt:tU,gk:{value:1}};m.userData.u=u;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute float gw;varying float vG;varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=gw;vO=position;');s.fragmentShader='varying float vG;varying vec3 vO;uniform vec3 gc,rc;uniform float gt,gk;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{float nv=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),w=.68+.32*sin(gt*1.9-vO.z*7.+vO.y*3.);totalEmissiveRadiance+=gc*vG*w*gk*1.25+rc*pow(1.-nv,3.2)*.2+gc*pow(1.-nv,2.)*.06;}`)};m.customProgramCacheKey=()=>'skinM';return m}
const eyeM=()=>KE.e||(KE.e=new T3.MeshStandardMaterial({color:'#0a0812',roughness:.04,metalness:.1,envMapIntensity:2.4})),KE={},hlM=()=>KE.h||(KE.h=new T3.MeshBasicMaterial({color:'#ffffff',fog:false}));
/* mắt to, có đốm sáng */
const eyes=(h,x,y,z,r)=>{for(const s of[-1,1]){const e=mesh(new T3.SphereGeometry(r,18,14),eyeM(),s*x,y,z);const a=new T3.Mesh(new T3.SphereGeometry(r*.3,8,6),hlM());a.position.set(s*r*.45,r*.42,-r*.66);const b=new T3.Mesh(new T3.SphereGeometry(r*.14,6,5),hlM());b.position.set(-s*r*.1,-r*.35,-r*.88);e.add(a,b);h.add(e);(h.userData.ey=h.userData.ey||[]).push(e)}};
const blink=(h,t,o)=>{const k=(t+o)%4.7<.14?.12:1;for(const e of h.userData.ey)e.scale.y=k};
/* chân ba đốt: đùi, cẳng, bàn; giải góc để bàn chân chạm đúng điểm đất */
function limb(body,mt_,p,l,geo,bend,tilt){const a=new T3.Group(),k=new T3.Group(),f=new T3.Group();a.position.set(...p);k.position.y=-l[0];f.position.y=-l[1];a.add(k);k.add(f);body.add(a);[a,k,f].forEach((g,i)=>g.add(mesh(geo[i],mt_)));return{p,l,solve(fw,y,pit,by=0,bp=0){const t=tilt+pit,hx=fw+sin(t)*-l[2]*1,hy=y+cos(t)*l[2],cy=cos(bp),sy=sin(bp);let dz=hx+p[2],dy=(p[1]+by)-hy;dy+=-sy*p[2]*1;const D=clamp(hypot(dz,dy),abs(l[0]-l[1])+.01,l[0]+l[1]-.002),A=Math.acos(clamp((l[0]*l[0]+D*D-l[1]*l[1])/(2*l[0]*D),-1,1)),K=PI-Math.acos(clamp((l[0]*l[0]+l[1]*l[1]-D*D)/(2*l[0]*l[1]),-1,1)),th=atan2(dz,dy)+bend*A;a.rotation.x=th-bp;k.rotation.x=-bend*K;f.rotation.x=t-(th-bend*K)}}}
const G4={walk:[0,.5,.75,.25],trot:[0,.5,.5,0]};
/* dáng đi bốn chân theo quãng đường: đi bộ bốn nhịp, chạy nước kiệu hai nhịp */
function four(o,L,c){let ph=R(),D=0;return(dt)=>{const sp=o.sp,run=sst(c.v*.9,c.v*2.2,sp),w=sst(.03,.35,sp),be=mix(.66,.46,run),T=c.T*mix(.7,1.25,sst(0,c.v*2,sp));ph+=dt*sp*be/T;const F=L.map((l,i)=>{const q=mix(G4.walk[i],G4.trot[i],run>.5?1:0);return footAt(ph+q,be,T,c.lift*(1+run*.8),run)});const by=c.bob*(sin(ph*TAU*2+.6)*(.5+run)-.4*run)*w,bp=sin(ph*TAU*2)*c.pit*w,rl=sin(ph*TAU)*c.roll*w;L.forEach((l,i)=>l.solve(F[i].f*w+l.home,F[i].y*w,F[i].p*w*.8,by,bp));return{by,bp,rl,ph,w,run}}}
const shade=(a,b)=>{const A=C(a),B=C(b);return k=>{k=clamp(k,0,1);return[mix(A.r,B.r,k),mix(A.g,B.g,k),mix(A.b,B.b,k)]}};
