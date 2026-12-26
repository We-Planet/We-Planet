/* ---- Dáng người: đi, chạy, đứng, ngồi, cầm nắm. Một bộ khung 15 khớp dùng chung cho đồ phi hành và áo thường ----
   Trục: mặt hướng về -z, bên phải là +x. Chân và tay đều tính ngược từ chỗ bàn chân chạm đất, bàn tay chạm vật. */
/* bàn chân trong một chu kỳ, u<b là đang trụ. Gót chạm trước, lăn qua lòng bàn chân, nhấc gót rồi mới đẩy mũi. f>0 là phía trước, p>0 là vểnh mũi */
const HEEL=.1,BALL=.125,ANK=.17;
function footAt(u,b,T,lift,run){u=((u%1)+1)%1;/* số đo từ người thật: bàn chân áp đất tới gần cuối nhịp trụ, nhấc gót muộn và nhanh; lăng chân thì co gót ra sau trước rồi mới đưa gối */const po=.86+.12*run,hs=.3*(1-.75*run);let f,p,c=0,s=0,st=0;
 if(u<b){const k=u/b;st=1;s=sin(PI*k);f=T*(.5-k);p=k<.16?hs*(1-k/.16)**1.4:k>.5?-po*((k-.5)/.5)**(2.7-.6*run):0}
 else{const v=(u-b)/(1-b),m=-T*(1-b)/b,v2=v*v,v3=v2*v;f=-T/2*(2*v3-3*v2+1)+m*(v3-2*v2+v)+T/2*(3*v2-2*v3)+m*(v3-v2);p=mix(-po*(1+.12*sin(PI*min(1,v*3))),hs,sst(.06,.84,v));c=lift*sin(PI*Math.pow(v,.8-.14*run))}
 const h=abs(p),R=p<0?BALL:HEEL,q=p<0?1:-1;return{f:f+q*(R*(1-cos(h))+ANK*sin(h))*(p<0?1:1),y:ANK*(cos(h)-1)+R*sin(h)+c,p,s,st}}
/* đưa bàn tay tới một điểm (tọa độ trong khung ngực), khuỷu ngả về phía pole */
function armRig(b){const X=V(1,0,0),bas=(d,n)=>{const e=d.clone().normalize(),m=n.clone().addScaledVector(e,-n.dot(e)).normalize();return new T3.Matrix4().makeBasis(e,m,V().crossVectors(e,m))},Q1=new T3.Quaternion,Q2=new T3.Quaternion,M_=new T3.Matrix4,
 A_=[0,1].map(i=>{const U=b[3+i*2].position,F=b[13+i].position;return{U:U.length(),F:F.length(),u:bas(U,X).transpose(),f:bas(F,X).transpose(),S:b[2+i*2].position}});
 return(i,x,y,z,w=1,px,py,pz)=>{if(w<.002)return;const a=A_[i],o=i?-1:1,d=V(x*o,y,z).sub(a.S),L=clamp(d.length(),abs(a.U-a.F)+.05,a.U+a.F-.006),D=d.normalize(),P=V((px??.45)*o,py??-1,pz??.35);P.addScaledVector(D,-P.dot(D)).normalize();const c=clamp((a.U*a.U+L*L-a.F*a.F)/(2*a.U*L),-1,1),s=sqrt(1-c*c),E=D.clone().multiplyScalar(a.U*c).addScaledVector(P,a.U*s),H=D.clone().multiplyScalar(L).sub(E),n=V().crossVectors(P,D).normalize();
  Q1.setFromRotationMatrix(M_.multiplyMatrices(bas(E,n),a.u));Q2.setFromRotationMatrix(M_.multiplyMatrices(bas(H,n),a.f)).premultiply(Q1.clone().conjugate());if(w>.998){b[2+i*2].quaternion.copy(Q1);b[3+i*2].quaternion.copy(Q2)}else{b[2+i*2].quaternion.slerp(Q1,w);b[3+i*2].quaternion.slerp(Q2,w)}}}
/* kiểu ngồi: ngả lưng, [đùi, gối] phải, [đùi, gối] trái, dạng chân, tay: 0 trên đùi, 1 chống gối, 2 chắp giữa gối, 3 chống mép ghế */
const SITV=[[.0,1.42,-1.4,1.42,-1.4,0,0],[.13,1.33,-.92,1.43,-1.5,.05,0],[-.36,1.44,-1.52,1.42,-1.4,.09,2],[.1,1.36,-1.02,1.34,-.98,-.05,3],[-.14,1.42,-1.62,1.42,-1.3,.06,1]];
/* cử động nhỏ khi đứng chờ: [giây, chỉ dành cho áo thường] */
const FID={hip:[6,0],hip1:[6,0],wrist:[3.4,0],look:[3.6,0],scuff:[2.6,0],dust:[2.4,0],cross:[6.5,1],back:[7,1],neck:[2.8,1],str:[3.2,1],roll:[2.4,0]},FIDK=Object.keys(FID);
const FIDP={
 hip(c,w){for(const i of[0,1])c.arm(i,.215,.03,-.055,w,1,.05,.55);c.b[1].rotation.x+=.05*w},
 hip1(c,w){c.arm(c.S.sw>0?0:1,.215,.03,-.055,w,1,.05,.55)},
 wrist(c,w){c.arm(1,-.02,.3,-.36,w,.8,-.7,0);c.arm(0,-.02,.3+.012*sin(c.t*9),-.42,w*.96,.8,-.8,0);c.b[12].rotation.x-=.3*w;c.b[12].rotation.y=mix(c.b[12].rotation.y,.12,w)},
 look(c,w){c.arm(0,.1,.66,-.36,w,.9,-.35,0);c.b[12].rotation.y=mix(c.b[12].rotation.y,.45*sin(c.S.gt*1.3),w);c.b[1].rotation.y+=.2*sin(c.S.gt*1.3-.4)*w},
 dust(c,w){c.arm(0,-.1,.3+.09*sin(c.t*11),-.3,w,.7,-.9,.1);c.arm(1,.24,.12,-.24,w,.6,-1,.3);c.b[12].rotation.x-=.2*w},
 cross(c,w){c.arm(0,-.07,.26,-.27,w,.8,-1,.05);c.arm(1,-.09,.21,-.24,w,.8,-1,.05);c.b[1].rotation.x+=.03*w},
 back(c,w){for(const i of[0,1])c.arm(i,.045,-.0+i*.03,.19,w,1,.1,.5);c.b[1].rotation.x+=.07*w;c.b[12].rotation.x-=.05*w},
 neck(c,w){c.arm(0,.05,.63,.05,w,1,.5,.1);c.b[12].rotation.x-=.16*w;c.b[12].rotation.z+=.12*w},
 str(c,w){for(const i of[0,1])c.arm(i,.12,.98,-.03,w,1,.3,.1);c.b[1].rotation.x+=.16*w;c.b[12].rotation.x+=.12*w;c.b[1].rotation.z+=.09*sin(c.S.gt*2.2)*w},
 roll(c,w){const k=sin(c.S.gt*3.6);c.b[1].rotation.z+=.045*k*w;c.b[12].rotation.z-=.17*k*w;c.b[12].rotation.y+=.12*cos(c.S.gt*3.6)*w},
 scuff(c,w){}};
/* r: khung xương, g: nhóm ngoài cùng (vị trí và hướng thật trên mặt đất), jc: lửa phản lực. o: nét riêng của từng người */
function suitGait(r,g,jc,o={}){const b=r.bones,B=n=>b[n].rotation,L1=.3625,L2=.352,arm=armRig(b),SK={so:1,ar:1,ln:0,lz:0,...o},S={y:0,ln:0,ro:0,tr:0,lk:0,lt:0,lp:0,sw:0,st:1,vl:0,k0:1.42,k1:-1.4,k2:1.42,k3:-1.4,kz:0,gt:0,sv:0,cr:0,kn:0,sg:0,wv:0,ps:[1,1]},C_={b,arm,S,g,root:r.root,t:0,dt:0,w:0,ev:0,ef:0,ft:.3,cl:!!o.cl};
 let w=0,av=0,ph=rnd(),lsp=0,lf=null,air0=0,idle=rnd()*20,md={c:0,m:0,h:0},sp_=0,lz=1+rnd()*2,sz_=2+rnd()*6,vz=5+rnd()*8,gz=4+rnd()*7,ly=null,vy=0,still=0;const hp=V(),R_=new T3.Quaternion,E_=new T3.Euler(0,0,0,'XYZ'),
  /* chỗ hai bàn chân đang đặt khi đứng: tọa độ thật, để xoay người thì phải nhấc chân bước */
  FT=[0,1].map(i=>({x:0,z:0,a:0,k:1,ox:0,oz:0,x0:0,z0:0,a0:0,set:0}));for(const i of[0,1])b[i].rotation.order='YXZ';for(const i of[2,4])b[i].rotation.order='ZXY';
 return g.userData.gait=C_,(dt,sp,air,jet,scan,mode,gr=9)=>{dt=min(dt,.05);/* người nhỏ hơn thì bước nhiều hơn, bàn chân vẫn bám đúng chỗ */const sc=g.userData.sc||1,GX=g.position.x/sc,GZ=g.position.z/sc,low=sc<1?.2:0;sp/=sc;const lo=clamp(1-gr/9.8,0,.84),t=tU.value,sit=mode=='sit'||mode=='ride',act=g.userData.act,fly=air&&!sit;C_.t=t;C_.dt=dt;
  const ad=act&&act.d,aw=act?sst(0,1,act.w):0;S.cr=mix(S.cr,ad?(ad.cf?ad.cf(act.t):ad.c||0)*aw:0,min(1,dt*12));S.kn=mix(S.kn,ad&&ad.kn?aw:0,min(1,dt*9));/* cúi người từ khớp hông, chân gần thẳng, mông lùi ra sau giữ thăng bằng */S.hb=mix(S.hb||0,ad&&ad.hb?(ad.hb.call?ad.hb(act.t):ad.hb)*aw:0,min(1,dt*10));S.sg=mix(S.sg,ad&&ad.sg?aw:0,min(1,dt*9));S.wv=mix(S.wv,scan===2?1:0,min(1,dt*8));if(scan===2)scan=false;const cr=S.cr;
  const w0=w;w+=((air||sit||mode=='swim'?0:sst(.03,.5,sp))-w)*min(1,dt*9);if(w<.001)w=0;av+=((fly?1:0)-av)*min(1,dt*(fly?8:13));for(const[q,n]of[['c','carry'],['m','mine']])md[q]+=((mode==n?1:0)-md[q])*min(1,dt*7);md.h+=((scan?1:0)-md.h)*min(1,dt*7);sp_=clamp(sp_+(sit?dt/.78:-dt/.62),0,1);const se=sp_*sp_*(3-2*sp_),sb=sin(PI*sp_);
  if(ly!=null&&dt>0)vy=mix(vy,clamp((g.position.y-ly)/dt,-9,9),min(1,dt*12));ly=g.position.y;
  if(w0<.06&&w>=.06&&sp>.05)/* bước đầu: nhấc ngay chân ở phía sau */ph=.31+(S.sw>0?0:.5);
  const rn=sst(1.75,3.7,sp),run=sst(2.6,7,sp),T=max(.05,mix(1.1*(1-exp(-sp/1.02)),1.14*(1-exp(-sp/1.55)),rn)*(1+.12*lo)*SK.so),be=mix(.62,.34,sst(1.5,5.2,sp))-lo*.1*sst(1,4,sp);ph=(ph+dt*sp*be/T)%1;
  // gia tốc và quay người: nghiêng theo quán tính
  const fa=g.rotation.y;let tr=0;if(lf!=null&&dt>0)tr=clamp(dAng(fa,lf)/dt,-4,4);lf=fa;const ac=clamp((sp-lsp)/max(dt,.001),-14,14);lsp=sp;spring(S,'ln',clamp(ac*.015,-.17,.17)*(1-av)*(sit?0:1),8,.75,dt);spring(S,'ro',clamp(tr*sp*.013,-.22,.22),7,.8,dt);spring(S,'tr',clamp(tr*.1,-.34,.34),6,.9,dt);
  if(air0&&!air)S.yv=(S.yv||0)-1.7-lo*.4;air0=air;spring(S,'y',0,14,.45,dt);idle+=dt;
  // đứng yên: thở, dồn trọng tâm sang một chân, nhìn quanh, thỉnh thoảng một cử động nhỏ
  const wi=mode=='lie'||mode=='swim'?0:(1-w)*(1-av)*(1-se),br=sin(idle*1.6),wh=wi*(1-md.m)*(act?0:1);still=wi>.9&&!act&&mode==''&&!scan?still+dt:0;
  sz_-=dt;if(sz_<0){sz_=4.5+rnd()*7;S.st=-S.st;const F=FT[S.st>0?1:0];if(rnd()<.55)F.jx=(rnd()-.35)*.07,F.jz=(rnd()-.5)*.14,F.go=1}spring(S,'sw',S.st*(act?.35:1),2.4,1,dt);
  lz-=dt;if(lz<0){lz=2.2+rnd()*4.2;S.lt=rnd()<.34?0:(rnd()-.5)*1.25;S.lq=rnd()<.6?0:(rnd()-.5)*.22}const ey=g.userData.eye;spring(S,'lk',ey?clamp(ey[0],-1.05,1.05):S.lt*(wi+.6*se),ey?5:3,.95,dt);spring(S,'lp',ey?clamp(ey[1],-.5,.4):(S.lq||0)*wi,4,1,dt);
  if(still>1&&!S.g&&(gz-=dt)<0){gz=6+rnd()*10;const L=FIDK.filter(k=>(!FID[k][1]||SK.cl)&&k!=S.gl);S.g=S.gl=L[floor(rnd()*L.length)];S.gt=0}if(S.g){S.gt+=dt;if(!still)S.gx=1;S.gw=clamp((S.gw||0)+(S.gx||S.gt>FID[S.g][0]?-dt/.4:dt/.5),0,1);if(S.gw<=0){S.g=null;S.gx=0}}
  const lift=.046+.134*run+.05*lo*rn,cb=cos((ph-be/2)*TAU*2),bob=mix(cb*.02*sst(.2,1.3,sp),-cb*(.03+.028*run+lo*.07),rn);
  const F=[0,1].map(i=>footAt(ph+i*.5,be,T,lift,run));for(const i of[0,1]){if(F[i].st&&!S.ps[i]&&w>.4&&!fly){C_.ev++;C_.ef=i;C_.ft=T/2}S.ps[i]=F[i].st}const hy=mix(-.01-.02*sst(.3,1.5,sp),-.07-.022*run,rn)+bob,ds=F[0].s-F[1].s,df=F[0].f-F[1].f;
  const py=hy*w+(-.013+(SK.cl?.015:0)+br*.002-abs(S.sw)*.004)*wi+S.y-se*.42-(md.m*.12+cr)*(1-se),px=ds*.034*w*(1-rn*.65)*SK.so+S.sw*.034*wi,pz=-.02+sb*.03+(cr*.42*(1-S.kn)+S.hb*.3)*(1-se);
  /* hông: phía chân đưa tới trước thì xoay tới, phía không trụ thì hạ thấp */
  const yaw=df*.17*w*(1-.35*rn)+S.tr*.35*wi,rol=ds*.05*w*(1-.5*rn)+S.sw*.05*wh;
  r.root.position.set(px,0,0);b[0].position.set(0,.93+py,pz);B(0).set(-(.02+.06*run)*w-md.m*.1-sb*.12+S.vl*.35*se-S.hb*(1-se),yaw,rol);
  /* đứng yên: dáng chờ ghi từ người thật, mỗi người một chuỗi khác nhau */let mi=null;if(MO.ok){S.mw=clamp((S.mw||0)+(wh>.9&&!g.userData.calm?dt/.9:-dt/.35),0,1);if(S.mw>0){if(S.ms==null){S.ms=floor(rnd()*7);S.mt=rnd()*20}S.mt+=dt;if(S.mt>70)S.mt=0,S.ms=floor(rnd()*7);mi=moSeq(MOI,S.mt,S.ms);const h=sst(0,1,S.mw)*(1-(S.gw||0));moHip(b,mi,h*(SK.cl?.72:.5),.62)}const m=g.userData.mp;if(m){g.userData.mp=null;moHip(b,m.s,m.w,m.k)}}const px_=b[0].position.x,py_=b[0].position.y-.93,pz_=b[0].position.z;E_.set(B(0).x,B(0).y,B(0).z,'YXZ');R_.setFromEuler(E_).conjugate();
  const sn=sin(fa),cs=cos(fa),far=hypot(FT[0].x-GX,FT[0].z-GZ)>1.1;
  for(const i of[0,1]){const o=i?-1:1,f=F[i],q=FT[i],gx=o*mix(.155,.105-.03*rn,w),gz_=-.01+.025*w*(1-rn)-f.f;// bàn chân mục tiêu trong hệ gốc
   /* đứng: bàn chân bám đất; lệch quá thì nhấc lên đặt lại */
   const rx=o*.158+(q.jx||0)*o,rz=(i?-.05:.045)+(q.jz||0),ra=-o*.13;let lx,lz_,la,ly_=0,lpz=0;
   if(!q.set||far||w>.5||se>.5||av>.5){const ux=w>.5?gx:rx,uz=w>.5?gz_:rz;q.x=GX+ux*cs+uz*sn;q.z=GZ-ux*sn+uz*cs;q.a=fa+(w>.5?ra*.4:ra);q.k=1;q.set=1;q.go=0;lx=ux;lz_=uz;la=dAng(q.a,fa)}
   else{const dx=q.x-GX,dz=q.z-GZ;lx=dx*cs-dz*sn;lz_=dx*sn+dz*cs;la=dAng(q.a,fa);const e=hypot(lx-rx,lz_-rz),oth=FT[1-i];
    if(q.k>=1&&oth.k>=1&&(e>.13||abs(la-ra)>.42||q.go&&e>.02)&&w<.35){const eo=hypot((oth.x-GX)*cs-(oth.z-GZ)*sn+o*.158,(oth.x-GX)*sn+(oth.z-GZ)*cs);if(e>=eo-.1||q.go||abs(la-ra)>.42){q.k=0;q.go=0;q.x0=lx;q.z0=lz_;q.a0=la;q.wx=q.x;q.wz=q.z;q.wa=q.a}}
    if(q.k<1){q.k=min(1,q.k+dt/.3);const e=sst(0,1,q.k),tx=GX+rx*cs+rz*sn,tz=GZ-rx*sn+rz*cs;q.x=mix(q.wx,tx,e);q.z=mix(q.wz,tz,e);q.a=q.wa+dAng(fa+ra,q.wa)*e;ly_=.055*sin(PI*q.k);lpz=-.32*sin(PI*q.k)*(1-q.k);const X=q.x-GX,Z=q.z-GZ;lx=X*cs-Z*sn;lz_=X*sn+Z*cs;la=dAng(q.a,fa)}}
   if(S.g=='scuff'&&i==(S.sw>0?1:0)){const k=S.gw*sin(S.gt*5);lz_+=-.05*S.gw-.045*k;ly_+=.012*max(0,cos(S.gt*5))*S.gw;lpz-=.3*S.gw}
   {const k=max(md.m,S.sg);if(k>.01)lz_+=(i?-.13:.15)*k;if(S.kn>.01){lz_+=(i?-.12:.26)*S.kn;if(!i){ly_+=.05*S.kn;lpz-=.95*S.kn}}}
   const fx=mix(lx,gx,w)-px-px_,fz=mix(lz_,gz_,w)-pz_,fy=ANK+mix(ly_,f.y,w);hp.set(b[6+i*2].position.x,b[6+i*2].position.y,b[6+i*2].position.z);const d=V(fx,fy-(.93+py_),fz).applyQuaternion(R_).sub(hp),D=clamp(d.length(),.3,L1+L2-.002),kn=PI-Math.acos(clamp((L1*L1+L2*L2-D*D)/(2*L1*L2),-1,1)),th=atan2(-d.z,-d.y)+Math.acos(clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1)),ab=atan2(d.x,hypot(d.y,d.z))-o*.105;
   /* bay: đang lên thì co một gối, đang rơi thì duỗi chân đón đất */const up=clamp(.5+vy*.18,0,1),aH=mix(i?.42:.3,i?.95:.12,up)+sin(t*2.2+i*2)*.06,aK=mix(i?-.55:-.42,i?-1.35:-.4,up);
   const sH=(i?S.k2:S.k0)-low,sK=(i?S.k3:S.k1)+low,hA=mix(mix(th,aH,av),sH,se),kA=mix(mix(-kn,aK,av),sK,se);B(6+i*2).set(hA,0,mix(mix(ab,o*.05,av),o*S.kz,se));B(7+i*2).set(kA,0,0);const fp=mix(lpz,f.p,w);B(10+i).set(mix(mix(fp,-.38,av)-(hA+kA)*(1-av*.6)-B(0).x*(1-av),-(hA+kA)-B(0).x,se),mix(la,-o*.05,max(w,se,av)),-mix(ab,0,av)*.6*(1-se))}
  // ngồi: cứ một lúc lại đổi kiểu
  vz-=dt;if(vz<0){vz=7+rnd()*11;S.sv=rnd()<.4?0:floor(rnd()*SITV.length)}const sv=mode=='ride'||act?SITV[0]:SITV[S.sv|0];['vl','k0','k1','k2','k3','kz'].forEach((k,i)=>spring(S,k,sv[i]+(k=='k1'&&S.sv==1?.05*sin(idle*3.4)*(sin(idle*.7)>.3?1:0):0),3.4,1,dt));
  // thân và tay: vai ngược pha với hông, khuỷu gập nhiều hơn khi chạy, bàn tay theo sau một nhịp
  B(1).set(.105*(1-md.m)*(1-.6*run*w)-(.028+.06*rn+.15*run)*w-S.ln+.016*br*wi*.5-md.m*.3-(.08-.1*clamp(vy*.2,-1,1))*av+md.c*.07-sb*.42+S.vl*.65*se+SK.ln+.012*cb*w*(1-rn),yaw*-1.85+S.lk*.3*(1-w*.6)-S.tr*.2,-rol*1.3+S.ro+S.sw*.012*wi);
  const pA=(ph)*TAU-be*PI,am=(.1+.22*sst(.2,1.6,sp)+.1*rn)*SK.ar;
  for(const i of[0,1]){const o=i?-1:1,fw=sin(pA+i*PI),lg=sin(pA+i*PI-.5);let sx=mix(SK.cl?-.97:-.84,-.96-.24*rn,w)+.03*sin(idle*.8+i*2)*wi+fw*am*w+.04*run*w,ex=(SK.cl?.24:.25)+.04*sin(idle*.9+i)*wi+(.1+1.12*rn+lg*(.24-.02*rn))*w,sz=o*((SK.cl?.075:.1)+.03*rn*w+lo*.1*w+.01*br*wi),hx=.12+.13*sin(pA+i*PI-1)*w;
   const A=av*(1-md.c),dn=clamp(-vy*.16,0,1);sx=mix(sx,mix(-.55,-.1,dn)+(i?.2:-.1)+sin(t*2.6+i*2)*.08,A);ex=mix(ex,.6,A);sz=mix(sz,o*(mix(.38,.8,dn)+sin(t*2.1)*.06),A);
   b[2+i*2].rotation.set(sx,0,sz);b[3+i*2].rotation.set(ex,-o*.14*rn*w,0);B(13+i).set(hx,0,0)}
  if(se>.01){/* tay đặt theo đùi thật */const k=sv[6],up=1-.4*sb,Q=new T3.Quaternion().copy(b[1].quaternion).conjugate();for(const i of[0,1]){const H=b[6+i*2],T_=b[7+i*2].position.clone().applyQuaternion(H.quaternion),kp=H.position.clone().addScaledVector(T_,mode=='ride'?1:k==1?.98:k==2?1:k==3?.0:.72+.1*i);kp.y+=k==3?.0:.115;kp.x+=(i?1:-1)*(k==2?.12:.015);if(k==2)kp.z-=.03,kp.y+=.02;if(k==3){kp.set((i?-1:1)*.27,.0,.06)}if(mode=='ride')kp.set((i?-1:1)*.2,.24,-.5);kp.sub(b[1].position).applyQuaternion(Q);arm(i,kp.x*(i?-1:1),kp.y,kp.z,se*up,k==2?.9:.7,-.8,.6)}}
  if(S.wv>.01){const k=sin(t*8.5);arm(0,.25+.09*k,.8,-.16,S.wv,1,-.55,.1);B(1).z+=.05*S.wv}
  if(md.h>.01){arm(1,.02,.33,-.42,md.h,.7,-1,0);arm(0,-.0,.35+.012*sin(t*8),-.47,md.h*.95,.8,-.9,0)}
  if(md.c>.01)for(const i of[0,1])arm(i,.2,.0+.012*cb*w,-.42,md.c,.75,-.8,.35);
  // đầu giữ hướng nhìn, bù lại lắc của thân
  B(12).set(clamp(.2-(B(1).x-.105)*.62-B(0).x*.35+S.lp-(md.m*.3)+md.h*-.28+sin(idle*.5)*.025*wi,-.42,.42),clamp(-(B(0).y+B(1).y)*.75+S.lk*.8+S.tr*.8,-.85,.85),clamp(-(B(0).z+B(1).z)*.6,-.2,.2));
  if(mi){const h=sst(0,1,S.mw)*(1-(S.gw||0));moUp(b,mi,h,SK.cl?{b:.68,h:g.userData.eye?.1:.4}:{b:.6,h:.35,a:0})}
  if(S.g&&S.gw>0){C_.w=S.gw;FIDP[S.g](C_,sst(0,1,S.gw))}
  if(md.m>.01){/* cúi làm việc bằng hai tay */const j=sin(t*19);arm(0,.06,.06+.012*j,-.42,md.m,.8,-.8,.3);arm(1,.0,.16+.012*j,-.4,md.m,.9,-.6,.2)}
  if(mode=='swim'||g.userData.sw&&g.userData.sw.w>0)swPose(g,C_,dt,mode=='swim');
  if(g.userData.act)actStep(g,C_,dt);
  jc.forEach(j=>{j.visible=!!jet;j.scale.set(1,.7+Math.random()*.7,1)})}}

/* ---- Ba lô sinh tồn: tấm ốp, đường ghép, bình khí, ống dẫn, đèn báo. Một lưới, một lần vẽ, gắn vào xương lưng. Đèn báo của người chơi đổi màu theo oxy. ---- */
let PKG=null;const packZ=(x,y)=>.408-.028*sst(.02,.13,abs(x))-.07*sst(.13,.25,abs(x))-.035*sst(.55,.7,y);
function packG(){if(PKG)return PKG;const L=[],a=(g,c,p,r,s,w=0)=>L.push([paint(g,c,w),p,r,s]),D='#4b4753',P='#efe8dc',S='#b9b6ba',K='#e2607c',
 /* tấm bo góc ôm theo lưng ba lô */
 pl=(x,y,w,h,c,t,r=.03,gw=0)=>{const n=new T3.PlaneGeometry(w,h,12,12),q=n.attributes.position;for(let i=0;i<q.count;i++){let u=q.getX(i),v=q.getY(i);const ex=w/2-r,ey=h/2-r,dx=max(0,abs(u)-ex),dy=max(0,abs(v)-ey),d=hypot(dx,dy);if(d>r){u=Math.sign(u)*(ex+dx*r/d);v=Math.sign(v)*(ey+dy*r/d)}const e=max(abs(u)/(w/2),abs(v)/(h/2)),z=packZ(x+u,y+v)+t+.013-(e>.88?(e-.88)/.12*(t<.012?.03:min(t*.5,.012)):0);q.setXYZ(i,x+u,y+v,z)}n.computeVertexNormals();a(n,c,undefined,undefined,undefined,gw)},
 cy=(r,h,c,x,y,z,rx=0,rz=0,n=14)=>a(new T3.CylinderGeometry(r,r,h,n),c,[x,y,z],[rx,0,rz]),tu=(pts,r,c)=>a(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts.map(p=>V(...p))),16,r,7),c);
 pl(0,.485,.318,.292,D,.010,.045);pl(0,.485,.296,.27,P,.021,.038);
 /* vạch màu, ô kỹ thuật, khe tản nhiệt */pl(0,.553,.292,.026,K,.0245,.004);pl(-.076,.452,.112,.098,D,.0245,.014);pl(-.076,.452,.1,.086,'#d8d0c4',.0275,.012);for(let i=0;i<4;i++)pl(-.076,.424+i*.0185,.072,.008,D,.031,.003);
 /* màn báo và nhãn */pl(.074,.468,.108,.064,D,.0255,.012);pl(.074,.468,.09,.046,'#20242c',.0285,.008);for(let i=0;i<4;i++)pl(.0425+i*.021,.468,.014,.03,'#eaff9a',.0315,.003,1);pl(.074,.4125,.1,.02,K,.0255,.004);pl(.05,.4125,.036,.008,'#fff6ea',.0285,.002);
 /* ốc góc */for(const x of[-1,1])for(const y of[.372,.596])cy(.0085,.012,S,x*.127,y,packZ(.127,y)+.0355,PI/2,0,10);
 /* quai xách */tu([[-.06,.655,.37],[-.052,.69,.412],[0,.7,.424],[.052,.69,.412],[.06,.655,.37]],.0105,D);
 /* hai bình khí bên hông */for(const s of[-1,1]){cy(.042,.235,S,s*.262,.47,.235,0,0,18);a(new T3.SphereGeometry(.042,18,10),S,[s*.262,.5875,.235]);a(new T3.SphereGeometry(.042,18,10),D,[s*.262,.3525,.235]);cy(.0435,.022,K,s*.262,.535,.235,0,0,18);cy(.0445,.014,D,s*.262,.41,.235,0,0,18);cy(.013,.03,D,s*.262,.64,.235,0,0,10);tu([[s*.262,.645,.235],[s*.235,.69,.262],[s*.17,.69,.31],[s*.12,.655,.36]],.0088,D);tu([[s*.262,.325,.235],[s*.262,.275,.262],[s*.2,.262,.34],[s*.125,.335,.408]],.0105,D)}
 return PKG=fuseC(L)}
const packM=()=>{const m=skinM('#eaff9a','#000000',{color:'#ffffff',roughness:.6,envMapIntensity:.7});m.userData.u.gk.value=1.15;return m};let PKM=null;
function packOn(g){const u=g.userData;if(!u.chest||u.pack)return;const m=new T3.Mesh(packG(),PKM||(PKM=packM()));m.receiveShadow=true;u.chest.add(m);u.pack=m}
const PKC=[C('#ff4a3d'),C('#ffc24a'),C('#eaff9a')];
function packO2(q){const p=q.as&&q.as.userData.pack;if(!p)return;if(p.material==PKM)p.material=packM();const u=p.material.userData.u,o=q.home?1:q.o2??1;u.gc.value.copy(PKC[o<.25?0:o<.5?1:2]);u.gk.value=o<.25&&!calm?.35+1.1*abs(sin(tU.value*3.4)):1.15}
