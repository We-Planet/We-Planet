/* Bay: dùng chung cho không gian và tầng mây. Mũi tàu hướng theo yaw/pitch. */
const Fl=(p,yaw,pitch=0)=>({p,yaw,pitch,roll:0,v:0,yr:0,pr:0,cy:yaw,cp:pitch,b:0});
const joy={x:0,y:0},btn={jump:0,boost:0,brake:0,fp:0},orb={y:0,p:0,on:0};
function steer(){const k=(a,b)=>(keys[a]||keys[b]?1:0),up=k('KeyW','ShiftLeft'),dn=k('KeyS'),jy=joy.y;return{x:clamp(k('KeyD','ArrowRight')-k('KeyA','ArrowLeft')+joy.x,-1,1),y:clamp(k('ArrowUp')-k('ArrowDown'),-1,1),b:up||jy>.86?1:0,s:dn||jy<-.5?1:0,th:jy>.08?.6+jy*.5:.6}}
/* kéo nửa phải: xoay mũi tàu trực tiếp */
function lookFly(f,dx,dy){const k=2.6/min(innerWidth,900);f.yaw-=dx*k*1.15;f.pitch=clamp(f.pitch-dy*k,-1.2,1.2);f.roll=clamp(f.roll-dx*.004,-.9,.9)}
function flStep(f,dt,x,y,vt){const k=min(1,dt*3.4);f.yr+=(-x*1.35-f.yr)*k;f.pr+=(y*1.05-f.pr)*k;f.yaw+=f.yr*dt;f.pitch=clamp(f.pitch+f.pr*dt,-1.25,1.25);f.roll+=(f.yr*.62-f.roll)*min(1,dt*4);f.v+=(vt-f.v)*min(1,dt*1.7);f.p.addScaledVector(D3(f.yaw,f.pitch),f.v*dt)}
function pose(o,f,s){o.position.copy(f.p);o.rotation.order='YXZ';o.rotation.set(f.pitch,f.yaw,f.roll);o.scale.setScalar(s)}
function chase(c,f,d,up,dt,s=1){const k=1-exp(-dt*4);f.cy+=(f.yaw-f.cy)*k;f.cp+=(f.pitch-f.cp)*k;if(!orb.on){const o=exp(-dt*2.2);orb.y*=o;orb.p*=o}const v=D3(f.cy+orb.y,clamp(f.cp+orb.p,-1.4,1.4));c.position.copy(f.p).addScaledVector(v,-d*(1+f.b*.25));c.position.y+=up*(cos(f.cp)*.8+.2);c.up.set(0,1,0);c.lookAt(f.p.clone().addScaledVector(D3(f.yaw,f.pitch),d*1.4*max(0,1-(abs(orb.y)+abs(orb.p))*1.6)));c.rotateZ(f.roll*.22)}

/* Tàu trong không gian */
const SH=.02,sp=M3.ship();sp.userData.legs.visible=false;{const l=new T3.PointLight('#ffe9dc',1.05,4,2);l.position.set(-14,16,30);sp.add(l)}let spL=null;
const sg=new T3.BufferGeometry();{const n=420,a=new Float32Array(n*6),e=new Float32Array(n*2);for(let i=0;i<n;i++){const p=[Math.random(),Math.random(),Math.random()];a.set(p,i*6);a.set(p,i*6+3);e[i*2+1]=1}sg.setAttribute('position',new T3.BufferAttribute(a,3));sg.setAttribute('e',new T3.BufferAttribute(e,1))}
const sl=new T3.LineSegments(sg,new T3.ShaderMaterial({vertexShader:STREAK.v,fragmentShader:STREAK.f,uniforms:{vel:{value:V()},cam:{value:V()},box:{value:7},len:{value:.02},op:{value:.5}},transparent:true,depthWrite:false,blending:T3.AdditiveBlending}));sl.frustumCulled=false;
const solidW=w=>!(w.neb||w.clus||w.irr||w.spi||w.node||w.id=='edge'||w.mod=='comet');
function shipIn(){const s=level(L).s;if(spL!=s){s.add(sp,sl);spL=s}}
function camToCs(t){const v=cam.position.clone().sub(t);cs.t.copy(t);cs.d=max(.01,v.length());cs.ph=clamp(Math.acos(clamp(v.y/cs.d,-1,1)),.08,PI-.08);cs.th=atan2(v.x,v.z);gd.d=cs.d;gd.th=cs.th;gd.ph=cs.ph;fly=null}
function startFly(){if(mode!='space'||busy)return;stopTour();const d=V();cam.getWorldDirection(d);shipIn();let p=cam.position.clone().addScaledVector(d,.62);if(sel)p=cam.position.clone().addScaledVector(d,min(.62,cs.d*.3));F=Fl(p,atan2(-d.x,-d.z),Math.asin(clamp(d.y,-1,1)));sel=null;fly=null;mode='fly';A.fx('jet');ui();if(!store.get('g_fly')){store.set('g_fly',1);gest(0)}}
function endFly(w){if(mode!='fly')return;const t=w?w.o.position.clone():F.p.clone();camToCs(t);F=null;fNear=null;mode='space';A.engine(false);warpFx=0;joy.x=joy.y=0;if(w)focus(w);else unfocus()}
function jump(w){if(!F||F.auto)return;if(w.l!=L)return;if(!reach(w))return lockMsg(need_(w));F.auto={w,k:0,go:0};A.fx('warp');toast(`${ic('pin')}<b>${w.n}</b>`,1800)}
function fstep(dt){const f=F,t=tU.value,S=level(L);orbV+=(.25-orbV)*min(1,dt*3);S.up(t,dt);shipIn();sp.visible=true;let i=steer(),nr=null,nd=1e9;for(const w of Wl(L)){if(w.id=='edge')continue;const d=w.o.position.distanceTo(f.p)-w.r;if(d<nd){nd=d;nr=w}}
 let wp=0;if(f.auto){const a=f.auto,to=a.w.o.position,v=to.clone().sub(f.p),d=v.length(),ty=atan2(-v.x,-v.z),tp=Math.asin(clamp(v.y/d,-1,1)),dy=((ty-f.yaw+PI)%TAU+TAU)%TAU-PI;f.yaw+=dy*min(1,dt*3.6);f.pitch+=(tp-f.pitch)*min(1,dt*3.6);f.roll=mix(f.roll,clamp(dy,-.7,.7),min(1,dt*4));a.k+=dt;if(a.k>1.15){if(!a.go){a.go=1;a.d0=d;a.p0=f.p.clone()}const T=calm?.2:2.1,e=min(1,(a.k-1.15)/T),q=e<.5?4*e*e*e:1-(-2*e+2)**3/2,stop=max(a.w.r*2.6,.5);wp=sin(e*PI);f.p.lerpVectors(a.p0,to.clone().addScaledVector(v.clone().normalize(),-stop),q);f.v=8*wp;if(e>=1){const w=a.w;return endFly(w)}}else f.v*=1-dt}
 else{const vm=clamp(.22+max(0,nd)*.5,.22,8);f.vm=vm;flStep(f,dt,i.x,i.y,i.s?0:vm*(i.b?4.6:i.th*1.4)*(1+.13*GT('eng')));const lim=LEVELS[L].far*1.25,r=f.p.length();if(r>lim)f.p.multiplyScalar(lim/r);for(const w of W)if(w.l==L&&solidW(w)){const v=f.p.clone().sub(w.o.position),m=w.r*(w.bh?.75:1.09)+.07,d=v.length();if(d<m){f.p.copy(w.o.position).addScaledVector(v,m/d);f.v*=.6}}}
 f.b+=((i.b&&!f.auto?1:0)-f.b)*min(1,dt*2.6);const go=max(f.b*.45,wp);warpFx=mix(warpFx,go,min(1,dt*6));pose(sp,f,SH);sp.userData.thr(max(f.b,wp,.3*min(1,f.v)),t);A.engine(true,min(1,f.v/12),max(f.b,wp));
 const cd=fz.d;chase(cam,f,cd,cd*.27,dt);cam.fov=46+f.b*13+wp*34;cam.near=.012;cam.far=2600;cam.clearViewOffset();cam.updateProjectionMatrix();
 const u=sl.material.uniforms,vv=D3(f.yaw,f.pitch);sl.visible=true;u.cam.value.copy(cam.position);u.vel.value.copy(vv);u.len.value=clamp(f.v*.012,.004,.35)+wp*3.4;u.op.value=clamp(f.v*.3,.12,.6);u.box.value=7+wp*14;
 S.s.children.find(o=>o.isGroup).position.copy(cam.position);for(const m of txt)m.visible=true;if(by.sgra.hole)by.sgra.hole.visible=nr==by.sgra&&nd<24;
 const can=!f.auto&&nr&&nd<max(nr.r*1.9,.55);setAct(can&&!nr.land?['eye',()=>endFly(nr),nr.o.position]:null);{const n=!f.auto&&nr&&nr.land&&nd<nr.r*4+.6?nr:null;if(n!=fNear){fNear=n;nxtUi()}};flyHud(nr,nd,f);present(S.s,cam);labels()}
const fz={d:.62};
/* Tàu bay quanh nơi đang ngắm */
function shipOrbit(){if(!sel||sel.id=='edge'||sel.node||sel.sun||sel.mod){sp.visible=false;sl.visible=false;return}shipIn();sp.visible=true;sl.visible=false;const t=tU.value*.16,r=sel.r*(sel.ring?1.2:sel.neb||sel.clus||sel.spi||sel.irr?.8:1.42),c=V(cos(t),sin(t*.7)*.22+(sel.ring?.62:0),-sin(t)).multiplyScalar(r).add(sel.o.position);sp.position.copy(c);sp.rotation.order='YXZ';sp.rotation.set(0,t,.25);sp.scale.setScalar(min(sel.r*.0125,.05));sp.userData.thr(.35,tU.value)}
