/* ---- Việc đang làm bằng tay: mỗi việc có dáng riêng và món đồ cầm đúng trong lòng bàn tay ----
   Điểm đặt tay tính theo khung ngực: x sang phía ngoài của chính tay đó, y lên trên, z âm là phía trước mặt. */
Object.assign(IM,{
 p_wand(K){K.cy(.006,.007,.2,'#ff8fb0',0,.1,0);K.to(.034,.006,'#ff8fb0',0,.235,0,0)},
 p_soap(K){K.cy(.032,.034,.1,'#7fd0e8',0,0,0,0,0,0,20);K.cy(.022,.026,.02,'#ffffff',0,.06,0,0,0,0,20)},
 p_reel(K){K.cy(.018,.018,.2,'#b98a58',0,0,0,0,0,PI/2);K.cy(.042,.042,.07,'#f3ebdf',0,0,0,0,0,PI/2,22);for(const s of[-1,1])K.cy(.05,.05,.01,'#d8505a',s*.04,0,0,0,0,PI/2,22)},
 p_cup(K){K.la([[0,-.045],[.03,-.045],[.036,-.03],[.04,.045],[.035,.045],[.031,-.028],[0,-.03]],'#f7efe2',0,0,0,24);K.cy(.034,.034,.004,'#7a4a2a',0,.03,0,0,0,0,20);K.to(.022,.005,'#f7efe2',.05,0,0,0)},
 p_skw(K){K.cy(.004,.004,.42,'#b98a58',0,.12,0);[['#e8a040',.16],['#d8483a',.21],['#6fae4c',.26],['#f0d090',.31]].forEach(([c,y])=>K.sp(.026,c,0,y,0,1,.85,1,PI,12))},
 p_tng(K){for(const s of[-1,1])K.bx(.008,.3,.014,'#c9ced6',s*.012,.12,0,0,0,s*-.05);K.cy(.016,.016,.03,'#6a5a4c',0,-.03,0)},
 p_mal(K){K.cy(.008,.01,.3,'#b98a58',0,.12,0);K.sp(.038,'#d8505a',0,.29,0,1,.9,1,PI,16)},
 p_ham(K){K.cy(.013,.015,.34,'#b98a58',0,.1,0);K.rb(.06,.055,.15,.012,'#6a7078',0,.28,0)},
 p_drl(K){K.cy(.055,.065,.3,'#e9e4da',0,-.02,0,0,0,0,24);K.cy(.066,.066,.04,'#e08a3a',0,.08,0,0,0,0,24);K.cy(.04,.03,.1,'#5a5f68',0,-.22,0,0,0,0,18);K.cy(.02,.004,.24,'#aeb4bc',0,-.38,0,0,0,0,12);for(const s of[-1,1])K.cy(.014,.014,.14,'#3a3a42',s*.1,.09,0,0,0,PI/2)},
 p_cam(K){K.rb(.13,.085,.05,.012,'#3b3f48',0,0,0);K.cy(.031,.034,.045,'#22252b',.012,-.003,-.045,PI/2,0,0,24);K.cy(.024,.024,.006,'#5a8fc0',.012,-.003,-.069,PI/2,0,0,20);K.rb(.036,.016,.032,.005,'#c9ced4',.012,.049,0);K.rb(.02,.008,.02,.003,'#d9656f',-.044,.046,0)},
 p_can(K){K.cy(.075,.085,.15,'#5aa8a0',0,-.09,0,0,0,0,24);K.cy(.012,.02,.2,'#5aa8a0',0,-.05,-.13,-1,0,0,12);K.cy(.034,.02,.03,'#f3ebdf',0,.01,-.225,-1,0,0,16);K.to(.06,.008,'#f3ebdf',0,0,.0,0,PI/2,0,PI,18)},
 p_bok(K){for(const s of[-1,1]){K.bx(.13,.006,.19,'#a8483c',s*.066,-.006,0,0,0,s*.16);K.bx(.12,.016,.175,'#f7efe2',s*.063,.007,0,0,0,s*.16);for(let i=0;i<5;i++)K.bx(.09,.001,.006,'#a89a88',s*.063,.0165+.0*i,-.06+i*.028,0,0,s*.16)}},
 p_tab(K){K.rb(.22,.15,.012,.012,'#3a3f48',0,0,0,-PI/2);K.bx(.195,.002,.128,'#8fe0f0!',0,.008,0)},
 p_brm(K){K.cy(.011,.011,1.25,'#b98a58',0,-.12,0);K.rb(.2,.05,.05,.015,'#d8505a',0,-.72,0);K.bx(.19,.13,.035,'#e6c878',0,-.8,0)},
 p_hoe(K){K.cy(.012,.013,1.2,'#b98a58',0,-.15,0);K.bx(.13,.012,.1,'#8a9098',0,-.74,-.04,.5)},
 p_box(K){K.rb(.42,.3,.32,.03,'#d9b98a',0,0,0);K.bx(.43,.045,.33,'#f3ebdf',0,.02,0);K.bx(.12,.09,.005,'#5a8ac0',.08,-.07,.162)},
 p_flt(K){K.cy(.011,.011,.46,'#cfe8f4',-.12,0,0,0,0,PI/2,14);for(let i=0;i<6;i++)K.cy(.004,.004,.006,'#4a5a6a',-.06-i*.04,.011,0,0,0,0,8);K.cy(.013,.013,.02,'#e6c878',.1,0,0,0,0,PI/2,14)},
 p_drm(K){K.cy(.16,.13,.26,'#a8583c',0,0,0,0,0,0,30);K.cy(.163,.163,.02,'#f3e6cc',0,.13,0,0,0,0,30);for(let i=0;i<8;i++){const a=i*PI/4;K.cy(.004,.004,.24,'#f3ebdf',cos(a)*.15,0,sin(a)*.15,0,0,(i%2?.12:-.12),6)}K.to(.158,.008,'#e6c878',0,.1,0);K.to(.138,.008,'#e6c878',0,-.1,0)},
 p_lan(K){K.cy(.005,.005,.1,'#6a4a30',0,-.05,0);{const L=[];for(let i=0;i<=40;i++){const y=i/40;L.push([.08*sin(PI*(.13+.74*y))**.85*(1-.02*cos(y*TAU*7)),-.32+y*.22])}K.la(L,'#ffb060!',0,0,0,24)};K.cy(.036,.036,.015,'#a8483c',0,-.1,0,0,0,0,16);K.cy(.03,.03,.012,'#a8483c',0,-.325,0,0,0,0,16)},
 p_pce(K){K.la([[0,-.05],[.022,-.05],[.0225,-.045],[.018,-.04],[.013,-.03],[.0085,-.015],[.007,.005],[.0075,.018],[.013,.02],[.013,.023],[.009,.025],[.0125,.031],[.0135,.037],[.0115,.043],[.006,.047],[0,.048]],'#3a3038',0,0,0,24)},
 p_bal(K){K.sp(.125,'#e07a3a',0,0,0,1,1,1,PI,26);for(let i=0;i<2;i++)K.to(.126,.0035,'#4a2c1c',0,0,0,0,i*PI/2,0,TAU,34);K.to(.126,.0035,'#4a2c1c',0,0,0)},
 p_spt(K){K.cy(.009,.01,.26,'#b98a58',0,.06,0);K.rb(.05,.09,.01,.02,'#b98a58',0,-.1,0)},
 p_jar(K){K.cy(.07,.07,.15,'G',0,0,0,0,0,0,26);K.cy(.055,.055,.03,'#b98a58',0,.088,0,0,0,0,22);for(let i=0;i<6;i++)K.sp(.009,'#eaff8a!',cos(i*2.4)*.04,-.05+.02*i,sin(i*2.4)*.04,1,1,1,PI,8)},
 p_bwl(K){K.la([[0,0],[.03,0],[.034,.012],[.062,.06],[.057,.06],[.03,.016],[0,.012]],'#f7efe2',0,-.02,0,26);K.cy(.053,.053,.004,'#e8a050',0,.028,0,0,0,0,22);for(let i=0;i<5;i++)K.sp(.01,['#d8483a','#6fae4c'][i%2],cos(i*2.4)*.03,.032,sin(i*2.4)*.03,1,.6,1,PI,8)},
 p_spn(K){K.cy(.004,.004,.13,'#c9ced6',0,.03,0);K.sp(.016,'#c9ced6',0,-.045,0,1,1.4,.35,PI,12)},
 p_vial(K){K.cy(.016,.016,.11,'G',0,0,0,0,0,0,16);K.cy(.0145,.0145,.06,'#7fe0c8!',0,-.024,0,0,0,0,14);K.cy(.019,.019,.015,'#f3ebdf',0,.058,0,0,0,0,14)},
 p_brs(K){K.cy(.006,.008,.18,'#b98a58',0,.02,0);K.cy(.012,.004,.05,'#4a5ac0',0,-.09,0,0,0,0,10)},
 p_clr(K){{const g=new T3.BoxGeometry(.16,.016,.1,14,1,9),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setXYZ(i,x*(1+.05*sin(z*70)),p.getY(i)+.006*sin(x*60+z*40)-.02*(abs(x)/.08)**4*(abs(z)/.05)**2-.008*(abs(x)/.08)**6,z*(1+.05*sin(x*55)))}g.computeVertexNormals();K.ad(g,'#8fc8e0');K.bx(.012,.001,.09,'#e8f4fa',.055,.0095,0)}}});
/* p: [món, tay (0 phải, 1 trái, 2 ở giữa hai tay), nghiêng x, y, z, phóng, lệch y, lệch z]; c: nhún gối; kn: quỳ một gối; T: giây, 0 là tới khi thôi */
const ex_=(a,b,t)=>sst(a,a+(b-a)*.5,t)*(1-sst(a+(b-a)*.5,b,t));
const ACT={
 /* ngả lưng: tựa ra sau, tay thả trên đùi */rec:{f(c,w,a){const k=.012*sin(a.t*.9);c.b[0].rotation.x+=.1*w;for(const i of[6,8])c.b[i].rotation.x-=.1*w;c.b[1].rotation.x+=(.2+k)*w;c.b[12].rotation.x-=.17*w;for(const i of[0,1])c.arm(i,.17,-.03+k,-.34,w,1,-.5,.35)}},
 bub:{p:[['p_wand',0,.2,0,0],['p_soap',1]],f(c,w,a){const u=a.t%1.9,d=ex_(0,.7,u);c.arm(0,mix(.05,-.09,d),mix(.6,.3,d),mix(-.4,-.36,d),w,.8,-.8,.1);c.arm(1,.09,.2,-.34,w);c.b[12].rotation.x-=.22*d*w;c.b[12].rotation.y*=1-.7*w}},
 kite:{p:[['p_reel',1]],f(c,w,a){const k=sin(a.t*1.7)+.5*sin(a.t*3.1);c.arm(0,.14,.56+.06*k,-.33+.05*k,w,.9,-.6,.2);c.arm(1,.07,.24+.03*k,-.33,w,.9,-.8,.2);c.b[1].rotation.x+=(.09+.03*k)*w;c.b[12].rotation.x+=.2*w}},
 jar:{T:2,p:[['p_jar',2]],f(c,w,a){const u=sst(.3,1.1,a.t);for(const i of[0,1])c.arm(i,.085,mix(.2,.5,u),-.36,w,.8,-.9,.2);c.b[12].rotation.x+=.18*u*w}},
 crank:{T:1.7,c:.3,f(c,w,a){const q=a.t*7;c.arm(0,.14,.0+.05*sin(q),-.43+.05*cos(q),w);c.arm(1,.12,-.04,-.38,w);c.b[1].rotation.x-=.3*w;c.b[12].rotation.x-=.1*w}},
 rel:{T:1.5,f(c,w,a){const u=sst(.15,.85,a.t);for(const i of[0,1])c.arm(i,mix(.1,.2,sst(.8,1.1,a.t)),mix(.22,.9,u),mix(-.36,-.24,u),w,.9,-.5,.1);c.b[1].rotation.x+=.1*u*w;c.b[12].rotation.x+=.3*u*w}},
 ham:{T:2.2,kn:1,c:.36,p:[['p_ham',0]],f(c,w,a){const u=a.t*2.1%1,h=u<.6?sst(0,.55,u):1-sst(.6,.74,u);c.arm(0,.08,mix(-.08,.42,h),mix(-.46,-.3,h),w);c.arm(1,.05,-.14,-.42,w);if(a.o)a.o[0].tx=mix(-1.4,-.3,h);c.b[1].rotation.x-=(.32-.12*h)*w;c.b[12].rotation.x-=.1*w}},
 shot:{T:1.35,cf:t=>.17*ex_(-.1,.56,t),p:[['p_bal',2,0,0,0,1,.05]],f(c,w,a){const u=sst(.3,.6,a.t),d=sst(.95,1.3,a.t);c.arm(0,mix(.05,.05,u),mix(mix(.28,.92,u),.4,d),mix(-.34,-.3,u),w,.9,-.8,0);c.arm(1,mix(.07,.14,u),mix(mix(.27,.78,u),.3,d),mix(-.34,-.26,u),w,.9,-.8,0);if(a.t>.6&&a.o)a.o[0].g.visible=false;c.b[13].rotation.x=mix(.1,-1.1,sst(.55,.75,a.t)*(1-d))*w;c.b[12].rotation.x+=.22*w}},
 climb:{f(c,w,a){for(const i of[0,1]){const k=sin(a.t*7+i*PI);c.arm(i,.13,.6+.16*k,-.33,w,.8,-.8,.2);const q=c.b[6+i*2].rotation,e=c.b[7+i*2].rotation,m=.5-.5*k;q.x=mix(q.x,.35+.85*m,w);e.x=mix(e.x,-.5-1.0*m,w);c.b[10+i].rotation.x=mix(c.b[10+i].rotation.x,.12,w)}c.b[12].rotation.x+=.2*w}},
 whee:{f(c,w,a){for(const i of[0,1])c.arm(i,.26,.86+.04*sin(a.t*9+i),-.12,w,1,-.2,.2);c.b[1].rotation.x+=.24*w}},
 grill:{hb:.09,p:[['p_tng',0,-1.9]],f(c,w,a){const k=sin(a.t*2.6);c.arm(0,.03+.07*sin(a.t*1.3),.06+.02*k,-.47,w);c.arm(1,.19,.1,-.18,w,1,-.4,.4);if(a.o)a.o[0].tz=.8*k;c.b[1].rotation.x-=.05*w;c.b[12].rotation.x-=.16*w}},
 bite:{T:3.2,p:[['p_skw',0,-.2,0,1.15]],f(c,w,a){const u=ex_(.35,1.3,a.t)+ex_(1.5,2.5,a.t);c.arm(0,mix(.12,.1,u),mix(.22,.52,u),mix(-.36,-.3,u),w,.9,-.8,.1);c.b[12].rotation.x-=.1*u*w}},
 hit:{T:2.4,p:[['p_mal',0,-.9]],f(c,w,a){const n=a.n||5,u=a.t/.23-.6,i=clamp(floor(u),0,n-1),k=(a.L||[0,2,4,7,9])[i]/14,h=max(0,1-(u-i)*2.2);c.arm(0,mix(-.12,.3,k),.6+.05*k,mix(-.38,-.5,h),w,.9,-.8,.1);if(a.o)a.o[0].tx=mix(-.5,-1.25,h);c.b[1].rotation.y-=(k-.4)*.3*w;c.b[12].rotation.x+=.14*w}},
 dig:{c:.1,hb:.16,sg:1,p:[['p_drl',2,.42,0,0,1,-.04,-.02]],f(c,w,a){const j=c.g.userData.calm?0:sin(a.t*58)*.006;c.arm(0,.085,.1+j,-.36,w,1,-.5,.3);c.arm(1,.085,.12+j,-.36,w,1,-.5,.3);c.b[1].rotation.x-=.12*w;c.b[12].rotation.x-=.18*w}},
 pour:{hb:.1,p:[['p_can',0]],f(c,w,a){const u=sst(.5,1.1,a.t),q=sin(a.t*1.5);c.arm(0,.09+.045*q*u,mix(.1,.21,u)+.012*sin(a.t*2.7),mix(-.3,-.43,u),w,.75,-1,.35);c.arm(1,.2,.0,.02,w*.75,1,-.5,.5);if(a.o){a.o[0].tx=-.56*u;canW(c,a,u*w)}c.b[1].rotation.x-=.03*w;c.b[1].rotation.y+=.06*q*u*w;c.b[12].rotation.x-=.24*w;c.b[12].rotation.y=mix(c.b[12].rotation.y,-.06*q,w)}},
 toss:{T:1.1,f(c,w,a){const u=sst(.3,.55,a.t);c.arm(0,mix(.14,.1,u),mix(-.08,.5,u),mix(-.12,-.46,u),w,.7,-1,.3);c.b[1].rotation.y+=(.2-.4*u)*w}},
 pat:{kn:1,c:.34,f(c,w,a){c.arm(0,.03+.05*sin(a.t*4.4),-.12,-.45+.03*cos(a.t*4.4),w);c.arm(1,.12,-.18,-.2,w,1,-.5,.4);c.b[1].rotation.x-=.34*w;c.b[12].rotation.x+=.05*w}},
 warm:{c:.008,hb:.07,f(c,w,a){const r=sin(a.t*8)*sst(1,1.3,a.t%2.6)*.5;for(const i of[0,1])c.arm(i,mix(.13,.03,abs(r)*1.6),.2+(i?1:-1)*.02*r,-.42+(i?1:-1)*.03*r,w);c.b[1].rotation.x-=.04*w;c.b[12].rotation.x-=.12*w}},
 sip:{p:[['p_cup',0]],f(c,w,a){const u=a.t%4.6,k=sst(.7,1.35,u)*(1-sst(2.1,2.7,u));c.arm(0,mix(.1,.045,k),mix(.17,.57,k),mix(-.33,-.29,k),w,.9,-.8,.15);if(a.o)a.o[0].tx=.75*sst(1.2,1.7,u)*(1-sst(2.0,2.3,u));c.b[12].rotation.x+=(.13*k-.05*(1-k))*w}},
 brew:{T:3.4,hb:.07,p:[['p_cup',1]],f(c,w,a){const u=sst(.3,.9,a.t)*(1-sst(1.7,2.1,a.t));c.arm(0,.1,mix(.42,.22,u),-.43,w,.9,-.7,.2);c.arm(1,.04,.14,-.42,w,.9,-.7,.2);c.b[1].rotation.x-=.04*w;c.b[12].rotation.x-=.2*w}},
 chess:{c:.015,hb:.24,p:[['p_pce',0]],f(c,w,a){const u=a.t%3,r=ex_(1.5,2.9,u);c.arm(0,mix(.03,.02,r),mix(.52,.02,r),mix(-.24,-.52,r),w,.9,-.9,.1);c.arm(1,.12,.02,-.36,w,1,-.6,.3);if(a.o)a.o[0].g.visible=r>.04&&u<2.3;c.b[1].rotation.x-=(.05+.16*r)*w;c.b[12].rotation.x-=(.24-.1*r)*w}},
 eat:{p:[['p_bwl',1],['p_spn',0,.5]],f(c,w,a){const u=a.t%1.9,k=sst(.35,.8,u)*(1-sst(1.1,1.6,u));c.arm(1,.05,.2,-.33,w,.9,-.8,.2);c.arm(0,mix(.0,.03,k),mix(.25,.56,k),mix(-.36,-.28,k),w,.9,-.8,.15);c.b[12].rotation.x-=.2*(1-k)*w}},
 grab:{T:.62,c:.24,sg:1,hb:.42,f(c,w,a){c.arm(0,.04,-.12,-.46,w);c.arm(1,.14,-.12,-.22,w,1,-.5,.5);c.b[1].rotation.x-=.24*w;c.b[12].rotation.x+=.1*w}},
 touch:{T:.8,f(c,w,a){c.arm(0,.08,.3,-.46,w,.8,-.8,.2)}},
 book:{p:[['p_bok',2,.75,0,0,1,.02]],f(c,w,a){const u=ex_(1.6,2.4,a.t%4);c.arm(0,.1-.13*u,.2+.05*u,-.33,w,.9,-.9,.2);c.arm(1,.1,.2,-.33,w,.9,-.9,.2);c.b[12].rotation.x-=.34*w;c.b[12].rotation.y=mix(c.b[12].rotation.y,.1*sin(a.t*1.4),w)}},
 note:{p:[['p_tab',1,.7]],f(c,w,a){c.arm(1,.03,.2,-.34,w,.9,-.9,.2);c.arm(0,-.02+.03*sin(a.t*2.3),.25+.012*sin(a.t*13)*sst(0,.4,sin(a.t*.9)),-.38,w,.9,-.8,.2);c.b[12].rotation.x-=.24*(sin(a.t*.55)>-.55?1:0)*w}},
 eyep:{c:.015,hb:.2,f(c,w,a){c.arm(0,.07,.44+.012*sin(a.t*3),-.36,w,.9,-.6,.2);c.arm(1,.12,.3,-.36,w,.9,-.6,.2);c.b[1].rotation.x-=.1*w;c.b[12].rotation.x+=.12*w}},
 type:{f(c,w,a){for(const i of[0,1])c.arm(i,.09+.03*sin(a.t*3.1+i*2),.12+.012*sin(a.t*17+i*2.4),-.41,w,.9,-.9,.3);c.b[12].rotation.x-=.08*w}},
 mixv:{p:[['p_vial',0]],f(c,w,a){const k=sin(a.t*8)*sst(-.2,.2,sin(a.t*.9));c.arm(0,.05,.42+.012*k,-.38,w,.9,-.8,.2);c.arm(1,.1,.16,-.38,w,.9,-.8,.2);if(a.o)a.o[0].tz=.35*k;c.b[12].rotation.x-=.06*w}},
 sweep:{hb:.09,p:[['p_brm',0,.34]],f(c,w,a){const s=sin(a.t*2.5);c.arm(0,.05+.13*s,.05,-.36,w,.8,-.7,.3);grip(c,a,1,.05+.13*s,.05,-.36,.3,w);if(a.o)a.o[0].tz=-.28*s;c.b[1].rotation.y-=.2*s*w;c.b[1].rotation.x-=.05*w;c.b[12].rotation.x-=.18*w}},
 hoe:{sg:1,c:.045,hb:t=>{const u=t*.75%1,h=u<.55?sst(0,.5,u):1-sst(.55,.72,u);return .3-.24*h},p:[['p_hoe',0,.75]],f(c,w,a){const u=a.t*.75%1,h=u<.55?sst(0,.5,u):1-sst(.55,.72,u);c.arm(0,.04,mix(.0,.4,h),mix(-.44,-.38,h),w,.8,-.7,.3);grip(c,a,1,.04,mix(.0,.4,h),mix(-.44,-.38,h),.27,w);if(a.o)a.o[0].tx=mix(.55,1.5,h);c.b[1].rotation.x-=(.12-.12*h)*w;c.b[12].rotation.x-=.1*w}},
 plant:{kn:1,c:.36,f(c,w,a){const k=sin(a.t*3.4);c.arm(0,.05+.05*k,-.16,-.47,w);c.arm(1,.05-.05*k,-.16,-.45,w);c.b[1].rotation.x-=.38*w;c.b[12].rotation.x-=.06*w}},
 crate:{p:[['p_box',2,0,0,0,1,-.02,-.06]],f(c,w,a){for(const i of[0,1])c.arm(i,.2,.06,-.38,w,.8,-.8,.35);c.b[1].rotation.x+=.07*w}},
 cook:{hb:.07,p:[['p_spt',0,-.5]],f(c,w,a){const q=a.t*4.4;c.arm(0,.03+.05*cos(q),.14,-.42+.04*sin(q),w,.9,-.7,.2);c.arm(1,.12,.1,-.4,w,.9,-.7,.2);c.b[1].rotation.x-=.03*w;c.b[12].rotation.x-=.2*w}},
 wipe:{p:[['p_clr',0,1.2]],f(c,w,a){const q=a.t*4.6;c.arm(0,.05+.13*cos(q),.4+.1*sin(q),-.44,w,.9,-.7,.2);c.arm(1,.16,.06,-.22,w,1,-.5,.4)}},
 rinse:{c:.02,hb:.27,f(c,w,a){const u=ex_(.5,1.3,a.t%1.6),k=sin(a.t*12)*.02;for(const i of[0,1])c.arm(i,.045,mix(.05,.55,u)+k*(1-u),mix(-.42,-.24,u),w,.9,-.8,.1);c.b[1].rotation.x-=.08*w;c.b[12].rotation.x-=.1*w}},
 loom:{f(c,w,a){const s=sin(a.t*3.4);c.arm(0,.12+.1*s,.16,-.42,w,.9,-.8,.3);c.arm(1,.12-.1*s,.16+.1*max(0,cos(a.t*3.4)),-.42,w,.9,-.8,.3);c.b[1].rotation.y-=.1*s*w;c.b[12].rotation.x-=.16*w;c.b[12].rotation.y=mix(c.b[12].rotation.y,-.2*s,w)}},
 paint:{p:[['p_brs',0,1.5]],f(c,w,a){c.arm(0,.03+.14*sin(a.t*1.7),.4+.12*sin(a.t*2.9),-.45,w,.9,-.7,.2);c.arm(1,.18,.08,-.16,w,1,-.4,.4);c.b[12].rotation.z+=.08*sin(a.t*.8)*w}},
 pot:{hb:.14,f(c,w,a){const q=a.t*5;for(const i of[0,1])c.arm(i,.07+.012*sin(q+i*PI),.1+.05*sin(a.t*.9),-.42,w,.9,-.9,.3);c.b[1].rotation.x-=.07*w;c.b[12].rotation.x-=.22*w}},
 chat:{f(c,w,a){if(MO.ok){const s=moSeq(MOT,a.t,a.sd??(a.sd=floor(rnd()*5)));c.g.userData.mp={s,w:w*.8,k:.7};moUp(c.b,s,w*.92,{h:.4});return}const k=sst(-.1,.5,sin(a.t*.8+(a.s||0))),q=sin(a.t*4.6);c.arm(0,.16+.03*q,.2+.05*q,-.33,w*k,.8,-.9,.3);c.arm(1,.14,.17+.04*sin(a.t*3.7),-.32,w*k*.8,.8,-.9,.3);c.b[12].rotation.x+=.07*sin(a.t*3.1)*(k>.2?1:.5)*w;c.b[12].rotation.z+=.05*sin(a.t*1.1)*w}},
 taiji:{cf:t=>.08+.07*(.5+.5*sin(t*.9)),f(c,w,a){const q=a.t*.9;for(const i of[0,1])c.arm(i,.14+.14*cos(q+i*PI*.0),.3+.26*sin(q+i*.7),-.36-.05*cos(q+i),w,.9,-.6,.2);c.b[1].rotation.y+=.3*sin(q*.5)*w}},
 drum:{p:[['p_drm',2,0,0,0,1,-.14,-.02]],f(c,w,a){for(const i of[0,1]){const u=max(0,sin(a.t*8+i*PI))**2;c.arm(i,.09,.12+.16*u,-.38,w,1,-.5,.3)}c.b[1].rotation.z+=.05*sin(a.t*4)*w;c.b[12].rotation.x-=.06*sin(a.t*8)*w}},
 flute:{p:[['p_flt',2,0,0,-.12,1,.02]],f(c,w,a){c.arm(0,.24,.6+.012*sin(a.t*2),-.25,w,.9,-.7,.2);c.arm(1,-.06,.6,-.3,w,.9,-.8,.1);c.b[12].rotation.y=mix(c.b[12].rotation.y,-.28,w);c.b[1].rotation.z+=.05*sin(a.t*1.6)*w}},
 point:{f(c,w,a){c.arm(0,.3,.6+.02*sin(a.t*1.6),-.46,w,.9,-.8,.1);c.b[12].rotation.x+=.24*w}},
 lamp:{p:[['p_lan',0]],f(c,w,a){c.arm(0,.12,.38+.01*sin(a.t*2),-.36,w,.9,-.8,.2);if(a.o)a.o[0].tz=.1*sin(a.t*2.2)}},
 cheer:{cf:t=>.03*abs(sin(t*6)),f(c,w,a){const k=abs(sin(a.t*6));for(const i of[0,1])c.arm(i,.27,.86+.07*k,-.12,w,1,-.3,.2);c.b[12].rotation.x+=.14*w}},
 clap:{f(c,w,a){const k=abs(sin(a.t*9));for(const i of[0,1])c.arm(i,.015+.09*k,.36,-.33,w,1,-.6,.2)}},
 bow:{T:1.9,hb:t=>.4*sst(.1,.6,t)*(1-sst(1.1,1.7,t)),f(c,w,a){const u=sst(.1,.6,a.t)*(1-sst(1.1,1.7,a.t));for(const i of[0,1])c.arm(i,.02,.36,-.3,w,1,-.5,.2);c.b[1].rotation.x-=.16*u*w;c.b[12].rotation.x-=.14*u*w}},
 hrt:{T:1.9,hb:t=>.12*ex_(.15,1.7,t),f(c,w,a){const u=ex_(.15,1.7,a.t);c.arm(0,-.05,.3,-.165,w,1,-.6,.15);c.b[1].rotation.x-=.07*u*w;c.b[12].rotation.x-=.16*u*w}},
 lift:{T:1.9,f(c,w,a){const u=sst(.1,.8,a.t);for(const i of[0,1])c.arm(i,.12+.1*u,mix(.05,.42,u),-.36,w,.9,-.8,.2);c.b[12].rotation.x+=.14*u*w}},
 tap:{cf:t=>.21*(.5-.5*cos(t*2.6)),f(c,w,a){const n=floor(a.t/7.25)%2,u=.5-.5*cos(a.t*2.6);for(const i of[0,1])if(n)c.arm(i,.3+.06*u,.3+.42*(1-u),-.1-.1*u,w,1,-.3,.2);else c.arm(i,.12,.12+.3*u,-.2-.32*u,w,1,-.6,.2);c.b[1].rotation.x-=.2*u*w;c.b[12].rotation.x+=.14*u*w}},
 brea:{f(c,w,a){const u=.5-.5*cos(a.t*2.3);for(const i of[0,1])c.arm(i,.2+.16*u,.22+.2*u,-.2+.14*u,w,1,-.5,.3);c.b[1].rotation.x+=.16*u*w;c.b[12].rotation.x+=.14*u*w}},
 pics:{p:[['p_cam',2,0,0,0,1,.03,.0]],f(c,w,a){for(const i of[0,1])c.arm(i,.07,.58,-.36,w,1,-.6,.1);c.b[12].rotation.x-=.05*w}},
 lay:{c:.2,hb:.3,sg:1,f(c,w,a){const k=sin(a.t*2.2);c.arm(0,.05+.05*k,-.1,-.46,w);c.arm(1,.09,-.1,-.42,w);c.b[1].rotation.x-=.22*w;c.b[12].rotation.x+=.06*w}},
 fix:{c:.008,hb:.07,p:[['p_ham',0,-1.2,0,0,.7]],f(c,w,a){const k=sin(a.t*9)*(sin(a.t*1.3)>-.2?1:.1);c.arm(0,.05,.3+.03*k,-.43,w,.9,-.7,.2);c.arm(1,.1,.3,-.42,w,.9,-.7,.2);if(a.o)a.o[0].tz=.3*k;c.b[12].rotation.x-=.1*w}}};
for(const k in ACT)ACT[k].k=k;
/* đặt việc cho một người, đổi việc thì cất món cũ */
/* tia nước từ vòi tưới: giọt rơi theo đường cong thật, ngả theo đầu vòi */
function canW(c,a,k){const M=26;if(!a.ws){if(k<.4)return;const m=a.ws=new T3.InstancedMesh(canW.g=canW.g||new T3.SphereGeometry(.0085,8,6).scale(1,2,1),canW.m=canW.m||new T3.MeshStandardMaterial({color:'#cdeefb',emissive:'#7fb8d0',emissiveIntensity:.45,transparent:true,opacity:.85,roughness:.15}),M);m.frustumCulled=false;c.g.add(m);m.userData.p=aP.clone()}const m=a.ws,o=a.o[0].g,on=k>.4;m.visible=on;if(!on)return;o.updateWorldMatrix(true,false);const s=c.g.worldToLocal(o.localToWorld(aP.set(0,.024,-.24)));for(let i=0;i<M;i++){const u=(a.t*2.3+i/M)%1,t=u*.36,j=(i*2.4)%TAU,r=.05+.05*((i*7)%5)/5;aP2.set(s.x+cos(j)*r*t*2,s.y-.2*t-4.9*t*t,s.z-.5*t+sin(j)*r*t*2);aM.makeTranslation(aP2.x,aP2.y,aP2.z);m.setMatrixAt(i,aM)}m.instanceMatrix.needsUpdate=true}
const aM=new T3.Matrix4,aU=V();
/* tay kia nắm đúng cán: đi dọc món đồ từ bàn tay chính một đoạn L */
function grip(c,a,i,x,y,z,L,w){const o=a.o&&a.o[0];if(!o)return;aE.set(o.tx,o.ty,o.tz);aQ.copy(c.b[0].quaternion).multiply(c.b[1].quaternion).conjugate();aU.set(0,L,0).applyEuler(aE).applyQuaternion(aQ);c.arm(i,(x+aU.x)*(i?-1:1),y+aU.y,z+aU.z,w,.9,-.6,.25)}
const actDrop=a=>{if(a&&a.ws){a.ws.parent?.remove(a.ws);a.ws=null}if(a&&a.o)for(const o of a.o)o.g.parent?.remove(o.g);if(a)a.o=null};
function actSet(g,k,x={}){const u=g.userData,o=u.act;if(o&&o.d==ACT[k]&&!o.off){Object.assign(o,x);return o}if(!ACT[k])return actEnd(g);actDrop(o);return u.act={k,d:ACT[k],t:0,w:0,T:ACT[k].T||0,o:null,...x}}
function actEnd(g,k){const a=g&&g.userData.act;if(a&&(!k||a.k==k))a.off=1}
const aQ=new T3.Quaternion,aE=new T3.Euler(0,0,0,'YXZ'),aP=V(),aP2=V();
function actStep(g,c,dt){const u=g.userData,a=u.act,b=c.b;a.t+=dt;const off=a.off||a.T&&a.t>a.T;a.w=clamp(a.w+(off?-dt/.3:dt/.26),0,1);if(off&&a.w<=0){actDrop(a);u.act=null;return}const w=sst(0,1,a.w);
 if(!a.o&&a.d.p&&!off&&b[13]){a.o=a.d.p.map(([k,h,x=0,y=0,z=0,s=1,oy=0,oz=0])=>{const o=iMesh(k);o.scale.setScalar(s);b[h==2?1:13+h].add(o);return{g:o,h,tx:x,ty:y,tz:z,x0:x,oy,oz}})}
 a.d.f(c,w,a);mnAct(u,a.d,off?0:w);if(!a.o)return;
 /* món đồ giữ đúng phương trên mặt đất, không xoay theo cổ tay */
 for(const o of a.o){aE.set(o.tx,o.ty,o.tz);if(o.h==2){aP.set(0,0,0);for(const i of[0,1]){const q=aP2.copy(b[13+i].position);q.addScaledVector(b[13+i].position,.2).applyQuaternion(b[3+i*2].quaternion).add(b[3+i*2].position).applyQuaternion(b[2+i*2].quaternion).add(b[2+i*2].position);aP.addScaledVector(q,.5)}o.g.position.copy(aP);o.g.position.y+=o.oy;o.g.position.z+=o.oz;aQ.copy(b[0].quaternion).multiply(b[1].quaternion).conjugate();o.g.quaternion.setFromEuler(aE).premultiply(aQ)}
  else{const i=o.h;o.g.position.copy(b[13+i].position).multiplyScalar(.27);aQ.copy(b[0].quaternion).multiply(b[1].quaternion).multiply(b[2+i*2].quaternion).multiply(b[3+i*2].quaternion).multiply(b[13+i].quaternion).conjugate();o.g.quaternion.setFromEuler(aE).premultiply(aQ)}
  const s=max(.01,min(1,a.w*1.6));if(s<1||o.ls!=1){o.s0=o.s0||o.g.scale.x;o.g.scale.setScalar(o.s0*s);o.ls=s}}}
/* ---- Tới ghế như người thật: đi vòng ra trước ghế, quay lưng lại, cúi người rồi hạ hông. u giữ x0 z0 f0 y0, p là [x,y,z,hướng] của chỗ ngồi ---- */
function sitGo(u,dt,p,fd=.34){const sx=sin(p[3]),cx=cos(p[3]);if(!u.sg){u.sg=1;u.c=0;u.gt=0;u.gx=u.x0;u.gz=u.z0;u.gf=u.f0;u.gs=0;const dx=u.x0-p[0],dz=u.z0-p[2],al=-dx*sx-dz*cx,sd=dx*cx-dz*sx;u.wp=fd>.2&&al<-.1?[(sd<0?-1:1)*.85,.2]:null}
 const fx=p[0]-sx*fd,fz=p[2]-cx*fd;if(u.c<=0){u.gt+=dt;const tx=u.wp?p[0]+cx*u.wp[0]-sx*u.wp[1]:fx,tz=u.wp?p[2]-sx*u.wp[0]-cx*u.wp[1]:fz,dx=tx-u.gx,dz=tz-u.gz,d=hypot(dx,dz);if(d<(u.wp?.25:.06)||u.gt>3){if(u.wp&&u.gt<3)u.wp=null;else{u.gs=0;if(u.gt>3){u.gx+=(fx-u.gx)*min(1,dt*6);u.gz+=(fz-u.gz)*min(1,dt*6)}const a=dAng(p[3],u.gf);u.gf+=clamp(a,-1,1)*min(1,dt*7.5);if(abs(a)<.22)u.c=.001}}
   else{const h=atan2(-dx,-dz),a=dAng(h,u.gf),nr=d<.3&&!u.wp;if(!nr)u.gf+=a*min(1,dt*9);u.gs+=((nr?.8:1.7)*(nr?1:max(.15,cos(a)))-u.gs)*min(1,dt*9);const s=min(d,u.gs*dt);u.gx+=dx/d*s;u.gz+=dz/d*s}
   return u.r={x:u.gx,y:u.y0,z:u.gz,f:u.gf,s:u.gs,on:0}}
 u.c=min(1,u.c+dt/.82);u.gf+=dAng(p[3],u.gf)*min(1,dt*8);const e=u.c*u.c*(3-2*u.c);return u.r={x:mix(u.gx,p[0],e),y:mix(u.y0,p[1],e),z:mix(u.gz,p[2],e),f:u.gf,s:0,on:1}}
/* đứng dậy: hông nhấc lên và đưa ra trước, đầu gối duỗi thẳng; trả về true khi xong */
function sitUp(u,dt){const p=u.pp||[u.r.x,u.r.y,u.r.z,u.r.f];u.pp=p;u.c=max(0,u.c-dt/.68);const e=u.c*u.c*(3-2*u.c),fd=u.fd??.34,yg=u.yg??u.y0;u.r={x:mix(p[0]-sin(p[3])*fd,p[0],e),y:mix(yg,p[1],e),z:mix(p[2]-cos(p[3])*fd,p[2],e),f:p[3],s:0,on:0};return u.c<=0}
/* đứng dậy xong thì bước hẳn ra ngoài chỗ ngồi; ok(x,z): chỗ này đã trống chưa */
function sitOut(u,dt,ok){if(!u.wo){if(!sitUp(u,dt))return false;const p=u.pp,fd=u.fd??.34;let d=fd;while(d<3.4&&!ok(p[0]-sin(p[3])*d,p[2]-cos(p[3])*d))d+=.12;u.wo=[p[0]-sin(p[3])*d,p[2]-cos(p[3])*d];u.ws=0}const r=u.r,dx=u.wo[0]-r.x,dz=u.wo[1]-r.z,d=hypot(dx,dz);u.ws=min(1.8,u.ws+dt*7);if(d<.05)return true;const s=min(d,u.ws*dt);r.x+=dx/d*s;r.z+=dz/d*s;r.s=u.ws;return false}
/* nhìn theo ai đó đang ở gần */
function gaze(g,f,x,z,R_){const dx=x-f.x,dz=z-f.z,d=hypot(dx,dz);if(d>R_||d<.3){g.userData.eye=null;return}const a=dAng(atan2(-dx,-dz),f.f);g.userData.eye=abs(a)<1.7?[a,0]:null}
/* ---- Điệu nhảy: 0 đưa hông vẫy tay, 1 chống nạnh nhấc gối, 2 tay mềm như sóng, 3 vỗ tay giậm chân. Mỗi nơi một điệu ---- */
const danS=id=>{const c=CUL[id];return c?[2,0,1,0,2,3][c[4]]:0};
function dance(g,t,w,st){const c=g.userData.gait,b=g.userData.rb;if(!c)return;const B=t*5.6,s=sin(B),h=sin(B/2),n=.5-.5*cos(B*2),leg=(i,x,z=0)=>{b[6+i*2].rotation.x+=x*.62*w;b[7+i*2].rotation.x-=x*w;b[10+i].rotation.x+=x*.38*w;b[6+i*2].rotation.z+=z*w},hp=(x,y,rz,ry=0)=>{b[0].position.x+=x*w;b[0].position.y+=y*w;for(const i of[0,1]){b[6+i*2].rotation.z-=(x*1.1+rz)*w;b[6+i*2].rotation.y-=ry*w}b[0].rotation.z+=rz*w;b[1].rotation.z-=rz*1.7*w;b[0].rotation.y+=ry*w;b[1].rotation.y-=ry*1.5*w};
 hp(h*.05,-.018-.02*n,h*.09,h*.12);for(const i of[0,1])leg(i,.28+.16*n);
 if(st==1){for(const i of[0,1]){c.arm(i,.215,.03,-.05,w,1,.05,.5);leg(i,1.05*max(0,(i?-1:1)*sin(B/2))**1.5)}b[12].rotation.z+=.1*h*w}
 else if(st==2){for(const i of[0,1]){const q=t*2.3+i*PI;c.arm(i,.3+.08*cos(q),.42+.24*sin(q),-.26+.06*cos(q*2),w,1,-.4,.2);b[13+i].rotation.x+=.5*cos(q)*w}b[12].rotation.z-=.12*h*w;b[1].rotation.x+=.05*w}
 else if(st==3){const k=abs(cos(B/2));for(const i of[0,1]){c.arm(i,.02+.13*k,.44+.1*h,-.33,w,1,-.6,.2);leg(i,.8*max(0,(i?1:-1)*s))}b[12].rotation.x+=.08*n*w}
 else{for(const i of[0,1])c.arm(i,.2+.05*s*(i?-1:1),.5+.16*(i?-h:h)+.05*n,-.28,w,1,-.6,.2);b[12].rotation.z-=.13*h*w;b[12].rotation.y+=.2*h*w}}
/* việc đang làm dở của một người dân: thôi thì cất đồ */
const jobEnd=f=>{if(f.jb){f.jb=null}actEnd(f.g)};
/* món trong túi không có động tác riêng thì dùng một động tác hợp với nó */
const ITA={o2c:'brea',flare:'lift',chg:'lay',bot2:'lay',treat:'toss',ball:'toss',fwk:'lay',kit:'fix',glo:'toss',scn:'note',pad2:'lay',tea:'sip',d_tea:'sip',cam:'pics',seedb:'toss',lnt:'lift',bea2:'lay',hoe:'toss',hrn:'lift'},ITT={brea:2.4,lift:1.6,lay:1.3,toss:1.1,fix:1.8,note:2,sip:3.6,pics:1.2,eat:3.4};
const itAct=(q,k)=>{const g=q.as,a=g.userData.act;if(a&&!a.off||q.us||q.ride)return;const m=ITA[k]||(ITM[k].ck||k=='meal'?'eat':'touch');actSet(g,m,{T:ITT[m]||.8})};
