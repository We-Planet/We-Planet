/* ---- Âm thanh ----
   Không dùng tệp âm thanh: mọi nhạc cụ, tiếng chân, tiếng môi trường đều được tính ra khi mở máy rồi giữ trong bộ nhớ.
   Nhạc viết theo lớp (nền, trầm, rải, giai điệu, chuông, trống) và theo từng loại nơi chốn. Mỗi hành tinh có giọng và giai điệu riêng,
   lấy từ tên của nó; một câu nhạc chung của game trở lại ở mọi nơi. Có đoạn nghỉ để nghe tiếng gió, tiếng nước. */
const A={v:store.get('vol')||{m:.6,e:.8},on:false};
{
const SR=32e3,TP=Math.PI*2,rd=Math.random,hz=n=>440*2**((n-69)/12);
let c,out,mus,mg,sfx,wld,wlf,uib,rin,room,rmk=0,duck,env={},nb,timer,hum,near_={},ready=0;
/* ---- Tính sóng âm: mỗi hàm trả về một hoặc hai kênh ---- */
const nrm=(d,p=.9)=>{let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m)for(let i=0;i<d.length;i++)d[i]*=p/m;return d},buf=s=>new Float32Array(Math.ceil(s*SR)),fadeE=(d,s=.02)=>{const n=s*SR|0;for(let i=0;i<n;i++)d[d.length-1-i]*=i/n;return d};
/* tổng các thành phần tắt dần: [tỉ lệ tần số, độ lớn, thời gian tắt] */
const modal=(f,L,sec,atk=.002)=>{const d=buf(sec);for(const[r,a,t]of L){const w=TP*f*r/SR;if(f*r>SR*.46)continue;const k=2*Math.cos(w),e=Math.exp(-1/(t*SR));let y1=0,y2=-Math.sin(w),g=a;for(let i=0;i<d.length;i++){const y=k*y1-y2;y2=y1;y1=y;d[i]+=y1*g;g*=e}}const n=atk*SR|0;for(let i=0;i<n;i++)d[i]*=i/n;return d};
const addN=(d,at,len,v,lo,hi)=>{/* tiếng ồn ngắn lọc dải */let a=0,b=0;const s=at*SR|0,n=len*SR|0,kl=1-Math.exp(-TP*hi/SR),kh=1-Math.exp(-TP*lo/SR);for(let i=0;i<n&&s+i<d.length;i++){const x=rd()*2-1;a+=(x-a)*kl;b+=(a-b)*kh;const u=i/n;d[s+i]+=(a-b)*v*Math.min(1,u*14)*(1-u)**2}return d};
const INS={
 /* dây gảy: vòng trễ có lọc, kiểu Karplus và Strong */
 pluck(n){const f=hz(n),d=buf(2.6),N=SR/f-.5,I=Math.floor(N),fr=N-I,q=new Float32Array(I+2);let p=0;for(let i=0;i<q.length;i++){const x=rd()*2-1;p+=(x-p)*.42;q[i]=p}const dc=q.reduce((a,b)=>a+b,0)/q.length;for(let i=0;i<q.length;i++)q[i]-=dc;const g=Math.pow(.001,1/(f*3.1));let j=0,l=0;for(let i=0;i<d.length;i++){const a=q[j],b=q[(j+1)%q.length],y=a+(b-a)*fr;d[i]=y;const z=(y*.62+l*.38)*g;l=y;q[j]=z;j=(j+1)%q.length}return fadeE(nrm(d),.3)},
 kal(n){const f=hz(n),d=modal(f,[[1,1,.62],[2.01,.12,.3],[5.42,.2,.07],[8.9,.07,.03]],2);addN(d,0,.018,.5,900,5e3);return fadeE(nrm(d),.2)},
 felt(n){const f=hz(n),L=[];for(let k=1;k<12;k++){const r=k*Math.sqrt(1+.00035*k*k),t=2/(1+k*.42)*Math.pow(220/f,.32);L.push([r,.9/k**1.75,t],[r*1.0011,.5/k**1.8,t*.7])}const d=modal(f,L,3.4,.006);addN(d,0,.05,.28,150,900);return fadeE(nrm(d),.5)},
 bell(n){return fadeE(nrm(modal(hz(n),[[1,1,1.3],[2,.42,.9],[2.99,.26,.6],[4.21,.15,.4],[5.43,.1,.25],[.5,.12,1.6]],3.4,.003)),.5)},
 glass(n){return fadeE(nrm(modal(hz(n),[[1,1,1.8],[1.003,.7,1.7],[2.76,.16,.6],[5.4,.05,.2]],3.6,.09)),.6)},
 bass(n){const d=modal(hz(n),[[1,1,.9],[2,.34,.5],[3,.14,.28],[4,.05,.16]],2.4,.014);return fadeE(nrm(d),.3)},
 kick(){const d=buf(.42);let p=0;for(let i=0;i<d.length;i++){const t=i/SR;p+=TP*(46+88*Math.exp(-t*34))/SR;d[i]=Math.sin(p)*Math.exp(-t*11)}addN(d,0,.012,.3,300,2500);return fadeE(nrm(d))},
 shk(){const d=buf(.12);addN(d,0,.1,1,4200,11e3);return nrm(d)},
 brs(){const d=buf(.26);addN(d,0,.24,1,900,6500);addN(d,0,.05,.8,180,500);return nrm(d)},
 tom(){const d=buf(.7);let p=0;for(let i=0;i<d.length;i++){const t=i/SR;p+=TP*(82+34*Math.exp(-t*20))/SR;d[i]=(Math.sin(p)+.2*Math.sin(p*1.59))*Math.exp(-t*6.5)}addN(d,0,.02,.2,200,1800);return fadeE(nrm(d))},
 wd(){const d=modal(760,[[1,1,.03],[2.42,.5,.016]],.16,.001);return nrm(d)},
 swl(){const d=buf(2.2);let a=0,b=0;for(let i=0;i<d.length;i++){const u=i/d.length,x=rd()*2-1;a+=(x-a)*(.18+.5*u);b+=(a-b)*.12;d[i]=(a-b)*Math.pow(u,2.6)*(u>.9?(1-u)/.1:1)}return nrm(d,.7)}};
/* nền dài: cộng các bội âm có chu kỳ chia hết cho độ dài, nên lặp lại không nghe chỗ nối */
const PAD={warm:k=>1/k**1.35*Math.exp(-k*.05),dark:k=>1/k**2,glass:k=>k%2?.8/k**1.5:.1/k,choir:k=>{const f=220*k;return(Math.exp(-(((f-640)/260)**2))+.55*Math.exp(-(((f-1120)/300)**2))+.18*Math.exp(-(((f-2700)/500)**2))+(k==1?.45:0))*.8}};
const padS=kd=>{/* mỗi lần gọi tính một bội âm của một kênh, xong thì trả về hai kênh */const T=6,n=T*SR,o=[new Float32Array(n),new Float32Array(n)],f0=220,J=[];for(const d of o)for(let k=1;k<(kd=='choir'?15:11);k++)if(PAD[kd](k)>=.004)J.push([d,k]);return()=>{const q=J.shift();if(q){const[d,k]=q,a=PAD[kd](k);for(const dt of[-.0042,0,.0037]){const fr=Math.round(f0*k*(1+dt*(.8+rd()*.5))*T)/T,w=TP*fr/SR,kk=2*Math.cos(w),ph=rd()*TP,m=TP*(1+Math.floor(rd()*3))/n,mp=rd()*TP;let y1=Math.sin(ph),y2=Math.sin(ph-w);for(let i=0;i<n;i++){const y=kk*y1-y2;y2=y1;y1=y;d[i]+=y*a*(.72+.28*Math.sin(i*m+mp))}}if(J.length)return}let p=0;for(const d of o)for(const v of d)p=Math.max(p,Math.abs(v));for(const d of o)for(let i=0;i<n;i++)d[i]*=.8/p;return o}},padB=k=>{const f=padS(k);let o;while(!(o=f()));return o};
/* tiếng chân: bốn mẫu khác nhau cho mỗi loại mặt đất */
const grains=(d,n,t0,t1,v,lo,hi)=>{for(let i=0;i<n;i++)addN(d,t0+(t1-t0)*(i+rd())/n,.008+rd()*.022,v*(.4+rd()*.6),lo*(.8+rd()*.5),hi*(.8+rd()*.4));return d};
const STP_={sand(){const d=buf(.24);addN(d,0,.1,.5,90,420);addN(d,.01,.17,.55,700,3400);grains(d,7,.03,.2,.4,1800,6e3);return d},rock(){const d=buf(.2);addN(d,0,.05,.9,70,330);addN(d,.002,.03,.6,1200,5200);grains(d,4,.02,.13,.55,2200,7e3);return d},snow(){const d=buf(.28);addN(d,0,.09,.5,80,380);grains(d,16,.01,.2,.75,1100,4200);return d},moss(){const d=buf(.24);addN(d,0,.09,.7,70,360);addN(d,.01,.16,.32,2400,7500);grains(d,4,.04,.17,.25,3e3,8e3);return d},metal(){const d=modal(205*(.94+rd()*.12),[[1,.6,.09],[2.76,.4,.11],[5.4,.24,.07],[8.93,.12,.04]],.34,.001);addN(d,0,.04,.7,120,900);return d},wood(){const d=modal(148*(.94+rd()*.12),[[1,1,.045],[2.2,.5,.03],[3.9,.2,.018]],.2,.001);addN(d,0,.03,.35,300,2200);return d},wet(){const d=buf(.4);addN(d,0,.12,.6,260,1500);grains(d,7,.05,.34,.55,700,3200);return d}};
/* tiếng ngoài trời, mỗi tiếng vài mẫu */
const sweep=(d,at,len,f0,f1,v,vb=0,vr=0,h=0)=>{let p=0;const s=at*SR|0,n=len*SR|0;for(let i=0;i<n&&s+i<d.length;i++){const u=i/n,f=f0*Math.pow(f1/f0,u)*(1+vb*Math.sin(TP*vr*i/SR));p+=TP*f/SR;d[s+i]+=(Math.sin(p)+h*Math.sin(2*p))*v*Math.sin(Math.PI*Math.min(1,u*1.02))**.7}return d};
const OUT={
 bird(){const d=buf(1.6),f=2100+rd()*1700,k=Math.floor(rd()*4);if(k==0)for(let i=0;i<5;i++)sweep(d,i*.14,.09,f*1.12,f*.86,.5);else if(k==1){sweep(d,0,.26,f*.8,f*1.15,.5);sweep(d,.36,.4,f*1.2,f*.74,.5,.02,28)}else if(k==2)for(let i=0;i<9;i++)sweep(d,i*.075,.05,f*(1+.08*(i%2)),f*(1.25+.1*(i%3)),.4);else{sweep(d,0,.5,f*.62,f*.6,.5,.035,22);sweep(d,.62,.3,f*.72,f*.66,.45)}return d},
 frog(){const d=buf(.7),f=260+rd()*140;for(let i=0;i<9;i++)sweep(d,i*.034,.028,f,f*1.5,.6,0,0,.4);return d},
 drip(){const d=buf(.5),f=900+rd()*900;sweep(d,0,.05,f,f*1.7,.7);sweep(d,.13+rd()*.1,.04,f*1.2,f*2,.3);return d},
 crack(){const d=buf(1.3);addN(d,0,.02,1,1500,8e3);sweep(d,.004,.5,2400,240,.32);sweep(d,.02,1.1,900,70,.4);grains(d,6,.1,.9,.3,1500,6e3);return d},
 bub(){const d=buf(.7);for(let i=0;i<4;i++){const t=rd()*.45,f=90+rd()*120;sweep(d,t,.09,f,f*2.1,.6)}return d},
 pop(){const d=buf(.5);grains(d,9,0,.42,.9,1400,7e3);return d},
 chime(){const f=hz([84,86,91,93,96][Math.floor(rd()*5)]);return modal(f,[[1,1,.8],[2.76,.4,.35],[5.4,.16,.12]],2,.004)},
 creak(){const d=buf(1.5);let p=0;for(let i=0;i<d.length;i++){const u=i/d.length,f=70+40*Math.sin(u*5+rd()*.02);p+=TP*f/SR;d[i]=Math.tanh(Math.sin(p)*4)*.3*Math.sin(Math.PI*u)**2*(.5+.5*Math.sin(u*190))}addN(d,.1,1,.12,300,1200);return d},
 thun(){const d=buf(4.5);let a=0,b=0;for(let i=0;i<d.length;i++){const u=i/d.length;a+=((rd()*2-1)-a)*.02;b+=(a-b)*.02;d[i]=b*(1-u)**1.6*Math.min(1,u*9)*(.6+.4*Math.sin(u*31+Math.sin(u*13)*3))}return d},
 owl(){const d=buf(1.4),f=380+rd()*60;sweep(d,0,.22,f,f*.95,.6,0,0,.1);sweep(d,.42,.6,f*1.02,f*.84,.6,.01,7,.1);return d},
 bug(){/* dế, lặp được */const d=buf(4),f=4300;for(let k=0;k<3;k++){const ff=f*(1+k*.13),off=rd()*.4,pr=[.5,.8,1][k];for(let t=off;t<3.8;t+=pr)for(let j=0;j<3;j++)sweep(d,t+j*.05,.032,ff,ff*.98,.25)}return d}};
/* ---- Bộ nhớ mẫu ---- */
const BF=new Map,mk=(k,f)=>{let b=BF.get(k);if(!b){const d=f(),L=Array.isArray(d)?d:[d];b=c.createBuffer(L.length,L[0].length,SR);L.forEach((x,i)=>b.copyToChannel(x,i));BF.set(k,b)}return b},one=(g,k,n=4)=>{const i=Math.floor(rd()*n);return mk(g+k+i,()=>nrm((g=='s_'?STP_:OUT)[k]()))};
/* nhạc cụ: tính sẵn mỗi quãng tám một mẫu rồi đổi tốc độ phát */
const NB={pluck:[50,62,74],kal:[62,74,86],felt:[48,60,72,84],bell:[72,84],glass:[60,72],bass:[36,48]};
const smp=(k,n)=>{const L=NB[k];let b=L[0];for(const x of L)if(Math.abs(x-n)<Math.abs(b-n))b=x;return[mk(k+b,()=>INS[k](b)),2**((n-b)/12)]};
/* phát một mẫu: v độ lớn, p trái phải, s phần vang, lp lọc bớt tiếng cao */
function play(b,r,t,v,to,{p=0,s=0,lp=0,len=0,a=0}={}){const o=c.createBufferSource(),g=c.createGain();o.buffer=b;o.playbackRate.value=r;if(a){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a)}else g.gain.value=v;let x=o;if(lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;x.connect(f);x=f}x.connect(g);let y=g;if(p&&c.createStereoPanner){const q=c.createStereoPanner();q.pan.value=Math.max(-1,Math.min(1,p));g.connect(q);y=q}y.connect(to);if(s){const w=c.createGain();w.gain.value=s;y.connect(w);w.connect(rmk?room:rin)}o.start(t);if(len){g.gain.setTargetAtTime(0,t+len,.12);o.stop(t+len+.8)}return g}
const ins=(k,n,t,v,to,o)=>{const[b,r]=smp(k,n);return play(b,r,t,v,to,o)};
const gain=(v,to)=>{const g=c.createGain();g.gain.value=v;if(to)g.connect(to);return g},filt=(t,f,q,to)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;if(to)b.connect(to);return b};
/* tiếng vang: tắt dần, tiếng cao tắt trước, có vài tiếng dội sớm */
const irB=(T,pre,hf)=>{const R=c.sampleRate,n=T*R|0,b=c.createBuffer(2,n,R);for(let k=0;k<2;k++){const d=b.getChannelData(k);let a=0;for(let i=0;i<n;i++){const t=i/R;if(t<pre)continue;const u=(t-pre)/(T-pre);a+=((rd()*2-1)-a)*Math.max(.05,hf*(1-u)**1.4);d[i]=a*Math.exp(-u*5.4)*(1-u)}for(let j=0;j<7;j++){const i=(pre+.006+rd()*.06)*R|0;if(i<n)d[i]+=(rd()<.5?-1:1)*.5*(1-j/9)}let e=0;for(const v of d)e+=v*v;e=Math.sqrt(e);for(let i=0;i<n;i++)d[i]/=e}return b};
function init(){c=new(window.AudioContext||webkitAudioContext)();const lim=c.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=5;lim.attack.value=.004;lim.release.value=.18;lim.connect(c.destination);out=gain(1,filt('highpass',38,.6,lim));duck=gain(1,out);mus=gain(0,duck);sfx=gain(0,out);wlf=filt('lowpass',2e4,.3,sfx);wld=gain(1,wlf);uib=gain(1,sfx);mg=gain(1,mus);
 const hall=c.createConvolver(),rm=c.createConvolver();hall.normalize=rm.normalize=false;hall.buffer=irB(innerWidth<700?2.4:3.4,.022,.5);rm.buffer=irB(.55,.004,.6);rin=gain(1,hall);room=gain(1,rm);hall.connect(gain(.8,out));rm.connect(gain(.55,out));
 nb=c.createBuffer(1,c.sampleRate*5,c.sampleRate);const d=nb.getChannelData(0);let br=0;for(let i=0;i<d.length;i++){br=br*.96+(rd()*2-1)*.2;d[i]=br+(rd()*2-1)*.25}for(let i=0;i<2e3;i++){const u=i/2e3;d[i]=d[i]*u+d[d.length-2e3+i]*(1-u)}
 const loop=(b,to,rate=1)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=rate;s.connect(to);s.start(0,rd()*2);return s},layer=(t,f,q,lf,ld,to=wld)=>{const g=gain(0,to),b=filt(t,f,q,g);loop(nb,b);if(lf){const l=c.createOscillator(),lg=gain(ld,b.frequency);l.frequency.value=lf;l.connect(lg);l.start()}return{g,b}};
 env={wind:layer('bandpass',380,.9,.09,150),wis:layer('bandpass',1150,5,.05,260),leaf:layer('bandpass',4200,.5),low:layer('lowpass',90,.7,.05,25),hiss:layer('highpass',3800,.5),wave:layer('bandpass',620,.6,.13,300),fire:layer('bandpass',1500,1.5,3,500)};
 /* sóng vỗ nhấp nhô */{const l=c.createOscillator(),k=gain(.5,null);l.frequency.value=.12;const vg=gain(.62,wld);env.wave.g.disconnect();env.wave.g.connect(vg);l.connect(k);k.connect(vg.gain);l.start()}
 const nl=(t,f,q,b=nb)=>{const p=c.createStereoPanner?c.createStereoPanner():gain(1),g=gain(0,p);p.connect(wld);const x=filt(t,f,q,g);loop(b,x);return{g,p}};near_={fire:nl('bandpass',1700,.9),wat:nl('bandpass',1300,.7),mac:nl('lowpass',210,2.5)};
 const o=c.createOscillator(),o2=c.createOscillator(),g=gain(0,wld),f=filt('lowpass',300,1,g);o.type='sawtooth';o2.type='triangle';o.frequency.value=42;o2.frequency.value=63;o.connect(f);o2.connect(f);o.start();o2.start();const ng=gain(0,wld),nf=filt('bandpass',500,.7,ng);loop(nb,nf);hum={o,o2,g,f,ng,nf};
 /* tính dần nhạc cụ, mỗi nhịp một mẫu để không giật hình */
 const Q=[],pq=[];for(const k of['pluck','kal','felt','bell','glass','bass'])for(const n of NB[k])Q.push(()=>smp(k,n));for(const k of['kick','shk','brs','tom','wd','swl'])Q.push(()=>mk(k,INS[k]));for(const k of['warm','choir','glass','dark']){const f=padS(k);pq.push(()=>{const o=f();if(o)mk('pad'+k,()=>o);return!o})}for(const k in STP_)for(let i=0;i<4;i++)Q.push(()=>mk('s_'+k+i,()=>nrm(STP_[k]())));Q.push(()=>{const b=mk('bugl',()=>nrm(OUT.bug()));env.bug={g:gain(0,wld)};loop(b,env.bug.g);A.env(E.w)});
 Q.unshift(...pq);const go=()=>{const f=Q[0];if(!f)return;let m=0;try{m=f()}catch{}if(!m)Q.shift();if(Q.length<=N0)ready=1;setTimeout(go,12)},N0=Q.length-4;setTimeout(go,30)}
/* ---- Bản nhạc ---- */
const SC={maj:[0,2,4,5,7,9,11],lyd:[0,2,4,6,7,9,11],mix:[0,2,4,5,7,9,10],dor:[0,2,3,5,7,9,10],aeo:[0,2,3,5,7,8,10],har:[0,1,4,5,7,8,10]};
/* b nhịp mỗi phút, k giọng, s thang âm, p các vòng hợp âm, pd nền, ld giai điệu, ar tiếng rải, pc kiểu trống, d độ dày */
const STY={
 home:{b:78,k:50,s:'maj',p:[[0,4,5,3],[0,2,3,4]],pd:'warm',ld:'felt',ar:'kal',pc:1,d:.8},
 life:{b:74,k:53,s:'lyd',p:[[0,1,5,4],[3,1,0,4]],pd:'choir',ld:'pluck',ar:'kal',pc:1,d:.8},
 sea:{b:66,k:51,s:'maj',p:[[0,3,5,3],[5,3,0,4]],pd:'choir',ld:'felt',ar:'glass',pc:0,d:.6},
 void:{b:58,k:49,s:'dor',p:[[0,3,0,6],[0,5,3,4]],pd:'glass',ld:'felt',ar:'bell',pc:0,d:.42},
 dust:{b:70,k:45,s:'har',p:[[0,1,0,6],[0,3,1,0]],pd:'dark',ld:'pluck',ar:'pluck',pc:3,d:.6},
 ice:{b:62,k:54,s:'lyd',p:[[0,1,3,1],[0,4,1,2]],pd:'choir',ld:'bell',ar:'glass',pc:0,d:.55},
 lava:{b:64,k:45,s:'aeo',p:[[0,5,0,6],[0,3,5,4]],pd:'dark',ld:'glass',ar:'pluck',pc:3,d:.5},
 storm:{b:84,k:47,s:'aeo',p:[[0,5,2,6],[0,2,5,3]],pd:'warm',ld:'glass',ar:'pluck',pc:2,d:.8},
 odd:{b:60,k:52,s:'lyd',p:[[0,1,0,2],[4,1,3,1]],pd:'glass',ld:'bell',ar:'glass',pc:0,d:.5},
 room:{b:76,k:53,s:'maj',p:[[0,5,1,4],[3,2,1,0]],pd:'warm',ld:'kal',ar:'felt',pc:4,d:.7},
 race:{b:120,k:52,s:'mix',p:[[0,6,3,0],[0,4,3,6]],pd:'warm',ld:'pluck',ar:'pluck',pc:5,d:1},
 sp0:{b:62,k:50,s:'maj',p:[[0,5,3,4],[0,4,1,3]],pd:'warm',ld:'felt',ar:'bell',pc:0,d:.55},
 sp1:{b:62,k:50,s:'dor',p:[[0,3,6,4],[0,5,3,4]],pd:'choir',ld:'felt',ar:'glass',pc:0,d:.55},
 sp2:{b:56,k:49,s:'aeo',p:[[0,5,2,6],[0,3,5,4]],pd:'choir',ld:'glass',ar:'bell',pc:0,d:.45},
 sp3:{b:54,k:48,s:'lyd',p:[[0,1,5,1],[0,4,1,3]],pd:'glass',ld:'glass',ar:'bell',pc:0,d:.4},
 sp4:{b:50,k:45,s:'aeo',p:[[0,5,3,4],[0,2,5,4]],pd:'dark',ld:'felt',ar:'glass',pc:0,d:.4}};
/* câu nhạc chung của game: [phách, bậc trong thang âm, độ dài] trên bốn hợp âm, mỗi hợp âm tám phách */
const THM=[[0,4,1],[1,7,1],[2,8,1],[3,9,4],[8,11,1.5],[9.5,9,.5],[10,8,1],[11,7,4],[16,5,1],[17,7,1],[18,8,1],[19,9,2.5],[22,8,1],[23,7,1],[24,7,5]],RH=[[0,1.5,3,4],[0,2,3,4,6],[0,1,2,4],[0,3,4,5.5],[1,2,3,5],[0,4],[0,.5,1,3,5]];
const IDG={europa:'ice',ganymede:'ice',callisto:'ice',enceladus:'ice',triton:'ice',pluto:'ice',haumea:'ice',miranda:'ice',uranus:'ice',mars:'dust',titan:'sea',psr:'odd',hd189:'storm',trappist:'odd',iapetus:'void',venus:'lava',earth:'home'};
const E={w:null,L:0,rm:0,rc:0,sg:[],g:.5,inn:0},M={st:'',S:null,pos:0,sec:0,t:0,off:0,prog:0,mel:[],ch:0};
const kindOf=w=>{const l=w.land;return IDG[w.id]||(l.kind=='cloud'?'storm':l.kind=='ocean'?'sea':l.lava?'lava':l.trees?'life':l.water?'sea':l.fog?'dust':'void')},want=()=>E.rc?'race':E.rm?'room':E.mu&&E.w?E.mu:E.w&&E.w.land?kindOf(E.w):mode=='intro'?'home':'sp'+Math.min(4,E.L);
const seedOf=s=>{let h=7;for(const x of s)h=(h*31+x.charCodeAt(0))%2147483647;return()=>(h=h*16807%2147483647)/2147483647};
const dg=d=>{const s=SC[M.S.s],o=Math.floor(d/7);return M.S.k+M.off+s[d-o*7]+12*o};
function setSt(k){if(M.st==k)return;const old=mg;mg=gain(0,mus);const t=c.currentTime;mg.gain.setTargetAtTime(1,t+(M.st?.9:0),.5);if(M.st){old.gain.setTargetAtTime(0,t,.5);setTimeout(()=>old.disconnect(),6e3)}M.st=k;M.S=STY[k];const id=k=='room'||k=='race'||!E.w?k:E.w.id,r=seedOf(id+'.');for(let i=0;i<4;i++)r();M.off=/^(sp|room|race|home)/.test(k)?0:Math.floor(r()*6)-2;M.prog=Math.floor(r()*M.S.p.length);
 /* giai điệu riêng: câu a, a đổi đuôi, b, a */const ph=(end)=>{const R=RH[Math.floor(r()*RH.length)];let d=[4,7,9,2][Math.floor(r()*4)];return R.map((b,i)=>{d+=[-2,-1,-1,1,1,2,3][Math.floor(r()*7)];d=Math.max(1,Math.min(12,d));if(i==R.length-1&&end!=null)d=end;return[b,d,i<R.length-1?R[i+1]-b:Math.max(1.5,8-b-1)]})},a=ph(),a2=a.map((n,i)=>i==a.length-1?[n[0],n[1]+(r()<.5?1:-2),n[2]]:n),b=ph(4);M.mel=[a,a2,b,a];M.pos=0;M.sec=k=='race'?2:0;M.t=t+(M.S.b>100?.25:.7)}
/* đoạn nào có lớp nào: nền, trầm, rải, giai điệu, trống */
const FORM=[[1,0,0,2,0],[1,1,1,0,0],[1,1,1,1,1],[1,1,.5,2,1],[.6,0,0,0,0],[1,1,1,1,0]];
const hum_=()=>rd()*.014,vl=()=>.86+rd()*.28;
function beat(t){/* mỗi lần một nửa phách */const S=M.S,sp=60/S.b,p=M.pos,ci=(p>>4)%4,hb=p%16,F=S.pc==5?[1,1,1,1,1]:FORM[M.sec%FORM.length],dgC=S.p[M.prog%S.p.length][ci],g=mg,x=E.g;
 if(hb==0){M.ch=dgC;const T=sp*8;if(F[0]){const V_=[0,2,4,ci%2?6:8].map(i=>{let n=dg(dgC+i);while(n<57)n+=12;while(n>71)n-=12;return n}),f=filt('lowpass',(S.pd=='dark'?800:1700)*(.8+rd()*.4),.4,g),w=gain(.5,null);f.frequency.linearRampToValueAtTime(S.pd=='dark'?1500:3600,t+T*.55);f.frequency.linearRampToValueAtTime(900,t+T+1.5);f.connect(w);w.connect(rin);for(const n of new Set(V_)){const o=c.createBufferSource(),e=c.createGain();o.buffer=mk('pad'+S.pd,()=>padB(S.pd));o.loop=true;o.playbackRate.value=2**((n-57)/12);const v=(S.pd=='choir'?.14:.115)*F[0];e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+Math.min(2.2,T*.35));e.gain.setValueAtTime(v,t+T*.82);e.gain.linearRampToValueAtTime(0,t+T+2);o.connect(e);e.connect(f);o.start(t,rd()*5);o.stop(t+T+2.1)}}
  if(F[1]){let n=dg(dgC);while(n>47)n-=12;while(n<34)n+=12;ins('bass',n,t,S.pc==5?.1:.23,g);if(S.pc!=5&&S.d>.5)ins('bass',n+(rd()<.5?7:0),t+sp*(S.pc==4?5:6)+hum_(),.17,g)}}
 if(S.pc==5&&hb%2==0&&F[1]){let n=dg(dgC);while(n>47)n-=12;ins('bass',n+(hb%8==6?7:0),t,.1,g,{len:sp*.7})}
 /* rải: đi lên rồi vòng xuống theo hợp âm, lâu lâu bỏ một nốt */
 if(F[2]){const pt=[0,2,4,7,9,7,4,2,0,4,7,11,9,7,4,2],q=S.d*F[2]*(hb%2?.62:.95);if(rd()<q){let n=dg(dgC+pt[hb]);while(n<60)n+=12;while(n>86)n-=12;ins(S.ar,n,t+hum_(),(S.ar=='felt'?.095:S.ar=='pluck'?.13:.11)*vl(),g,{p:Math.sin(p*1.7)*.55,s:.35})}}
 /* giai điệu: câu nhạc chung ở đoạn đầu, câu riêng của nơi này ở đoạn sau */
 const ld=(n,dt,l,v)=>{while(n<62)n+=12;while(n>84)n-=12;ins(S.ld,n,t+dt+hum_(),v*vl(),g,{p:.12,s:.5});if(l>2.5&&rd()<.35)ins('bell',n+12,t+dt+sp*.5,.035,g,{p:-.4,s:.8})};
 if(F[3]==2){const b0=ci*8+hb/2;for(const[b,d,l]of THM)if(b>=b0&&b<b0+.5)ld(dg(d),(b-b0)*sp,l,.25)}else if(F[3])for(const[b,d,l]of M.mel[ci])if(b>=hb/2&&b<hb/2+.5&&(b==0||rd()<.55+S.d*.45))ld(dg(d),(b-hb/2)*sp,l,.21);
 /* đoạn nghỉ: thỉnh thoảng một tiếng chuông xa */if(!F[1]&&!F[3]&&hb%4==0&&rd()<.3)ins('bell',dg(dgC+[7,9,11,14][Math.floor(rd()*4)])+12,t+hum_(),.03,g,{p:rd()*1.4-.7,s:1});
 /* trống nhẹ; căn cứ càng đông thì vào sớm hơn */
 const P=F[4]||(x>.6&&F[1]?.7:0);if(P){const D=(k,v,r=1,pn=0)=>play(mk(k,INS[k]),r*(.98+rd()*.04),t+hum_()*.5,v*P,g,{p:pn,s:.12}),k=S.pc;
  if(k==1){if(hb==0)D('kick',.2);if(hb%2==1)D('shk',.045*vl(),1,.3);if(hb==8)D('wd',.05,.8,-.35);if(hb==11&&rd()<.4)D('wd',.03,1,-.3)}
  if(k==2){if(hb%8==0)D('kick',.26);if(hb%8==4)D('brs',.07);if(hb%2==1)D('shk',.05*vl(),1.1,.25)}
  if(k==3){if(hb==0||hb==6)D('tom',.2);if(hb==10)D('tom',.15,1.34,.3);if(hb%4==2)D('shk',.04*vl(),.8,-.3);if(hb==15&&rd()<.5)D('tom',.1,1.5,-.3)}
  if(k==4){if(hb==0||hb==7||hb==10)D('kick',.2);if(hb%8==4)D('brs',.085);if(hb%2==0)D('shk',.03*vl(),1.2,.2)}
  if(k==5){if(hb%4==0)D('kick',.2);if(hb%8==4)D('brs',.17);D('shk',(hb%2?.11:.055)*vl(),1.15,.25);if(hb==14)D('tom',.14,1.5,-.2)}}
 M.t+=sp/2;M.pos++;if(M.pos%64==0){M.sec++;if(M.sec>=FORM.length)M.sec=1;if(M.sec%2==0)M.prog++;if(M.sec==1&&rd()<.3)M.sec=0}}
function sched(){if(c.state!='running'||!ready)return;setSt(want());if(M.t<c.currentTime-.5)M.t=c.currentTime+.1;let n=0;while(M.t<c.currentTime+1.1&&n++<40)beat(M.t);amb()}
/* ---- Tiếng môi trường ---- */
/* tên, trung bình mỗi giây mấy lần, độ lớn, phần vang */
const AMB={home:[['bird',.2,.05,.5],['drip',.04,.02,.3]],life:[['bird',.14,.045,.6],['frog',.07,.035,.4],['owl',.03,.04,.8]],sea:[['drip',.12,.035,.5],['frog',.025,.02,.5]],ice:[['crack',.045,.07,1],['chime',.08,.025,1]],lava:[['bub',.4,.09,.2],['pop',.3,.05,.2],['thun',.02,.25,.4]],storm:[['thun',.045,.3,.5]],odd:[['chime',.12,.03,1]],dust:[['pop',.03,.012,.4]],void:[]};
let gu=0,guT=0;function amb(){if(E.rm||!E.w||!E.w.land)return;const l=E.w.land,t=c.currentTime,dk=E.dk;for(const[k,r,v,s]of dk?[['creak',.06,.05,.4]]:AMB[kindOf(E.w)]||[])if(rd()<r*.3)play(one('o_',k),.88+rd()*.26,t+rd()*.3,v*(.4+rd()*.6),wld,{p:rd()*1.7-.85,s:s*v*3>1?1:s*.8,lp:900+rd()*rd()*9e3});
 /* gió thổi từng cơn, lá xào xạc theo */if(l.fog&&t>guT){guT=t+1.6+rd()*4.5;gu=.35+rd()*rd()*1.3;const z=(k,v)=>env[k].g.gain.setTargetAtTime(v,t,1.1);z('wind',E.wv*gu*1.5);z('wis',E.wv*.16*gu*gu);z('leaf',l.trees?.02+.07*gu:0)}}
const live=()=>c&&c.state=='running',ok=()=>c&&A.on&&live(),set=(p,v,t=.6)=>p.setTargetAtTime(v,c.currentTime,t);
A.vol=()=>{store.set('vol',A.v);if(!c)return;set(mus.gain,A.on?A.v.m*1.8:0,.25);set(sfx.gain,A.on?A.v.e:0,.15)};
A.toggle=on=>{A.on=on;store.set('snd',on);if(on&&!c){try{init()}catch{A.on=false;return}timer=setInterval(sched,300)}c?.resume?.().catch(()=>{});if(c){A.vol();sched()}};
A.mood=l=>{E.L=l};A.mus=k=>{E.mu=k};A.pause=h=>{if(c&&A.on)(h?c.suspend():c.resume()).catch(()=>{})};
A.env=w=>{E.w=w||null;E.dk=0;if(!c)return;const l=w&&w.land,cl=l&&l.kind=='cloud',z=(k,v)=>env[k]&&set(env[k].g.gain,v,1);E.wv=!l||!l.fog?0:cl?.13+(l.wind||0)*.03:.11;z('wind',E.wv);z('wis',E.wv*.1);env.wind.b.frequency.setTargetAtTime(cl?300+(l.wind||0)*130:360,c.currentTime,1);z('leaf',l&&l.trees?.04:0);z('low',!l?0:l.plume?.6:l.lava?.7:cl?.2:.035);z('hiss',l&&l.part&&l.part[0]=='rain'?(l.wind?.13:.05):0);z('wave',l&&l.water?.13:0);z('fire',l&&l.lava?.05:0);z('bug',l&&l.trees&&w.id!='earth'?.02:0);airF()};
/* nơi không có không khí: tiếng ngoài chỉ truyền qua bộ đồ nên đục và nhỏ; trong nhà thì nghe bên ngoài rất xa */
const airF=()=>{const l=E.w&&E.w.land,v=l&&!l.fog;wlf.frequency.setTargetAtTime(E.rm?420:E.uw?560:v?1050:2e4,c.currentTime,.3);set(wld.gain,E.rm?.35:E.uw?.85:v?.8:1,.3)};A.uw=u=>{E.uw=u?1:0;if(c)airF()};
A.room=on=>{E.rm=on?1:0;rmk=E.rm;if(c)airF()};A.race=on=>{E.rc=on?1:0};
/* gọi vài lần mỗi giây khi đang trên mặt đất: d boong tàu, su có mặc đồ, sp tốc độ, o2 còn lại, g mức nhộn nhịp, n các nguồn tiếng ở gần */
let brT=0;A.tick=s=>{E.g=s.g||0;E.dk=s.d;if(!ok())return;const t=c.currentTime;for(const k in near_){const n=s.n&&s.n[k];set(near_[k].g.gain,n?n[0]*{fire:.16,wat:.12,mac:.34}[k]:0,.25);if(n&&near_[k].p.pan)set(near_[k].p.pan,n[1],.2)}
 if(s.n&&s.n.fire&&rd()<.5)play(one('o_','pop'),.8+rd()*.5,t,.1*s.n.fire[0],wld,{p:s.n.fire[1]});
 if(s.su&&t>brT){const x=Math.min(1,s.sp/6),lo=s.o2<.25,v=(lo?.05:.012+.03*x)*(s.v?1:.5),T=lo?1.9:3.9-1.7*x;brT=t+T;puffN(t,T*.32,750,1250,v);puffN(t+T*.42,T*.4,620,330,v*.8)}};
const puffN=(t,l,f0,f1,v)=>{const s=c.createBufferSource(),g=c.createGain(),b=filt('bandpass',f0,1.1,g);s.buffer=nb;b.frequency.setValueAtTime(f0,t);b.frequency.linearRampToValueAtTime(f1,t+l);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*2.4,t+l*.4);g.gain.linearRampToValueAtTime(0,t+l);g.connect(sfx);s.connect(b);s.start(t,rd()*3);s.stop(t+l+.05)};
A.engine=(on,v=0,b=0)=>{if(!c)return;set(hum.g.gain,on?.045+v*.065+b*.06:0,.15);set(hum.o.frequency,38+v*30+b*34,.2);set(hum.o2.frequency,57+v*46+b*50,.2);set(hum.f.frequency,220+v*500+b*900,.2);set(hum.ng.gain,on?v*.05+b*.22:0,.2);set(hum.nf.frequency,400+v*500+b*1500,.3)};
/* ---- Tiếng thao tác. Các tiếng có cao độ lấy nốt theo giọng của bản nhạc đang chơi nên luôn hợp nhau ---- */
const burst=(l,f0,f1,v,ty='bandpass',q=1,to=wld)=>{const s=c.createBufferSource(),g=c.createGain(),b=filt(ty,f0,q,g),t=c.currentTime;s.buffer=nb;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+l);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.04,l*.2));g.gain.exponentialRampToValueAtTime(.0008,t+l);s.connect(b);g.connect(to);s.start(t,rd()*3);s.stop(t+l+.05)};
const note=(f,t,l,v,ty='sine',a=.004,f1=0)=>{const o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+l);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setTargetAtTime(0,t+a+l*.3,l*.35);o.connect(g);o.start(t);o.stop(t+a+l*2.2);return g};
/* nốt thứ i trong năm nốt đẹp của giọng hiện tại, tính từ quãng tám giữa */
const pn=(i,base=72)=>{const S=M.S||STY.home,mj=SC[S.s][2]==4,L=mj?[0,2,4,7,9]:[0,3,5,7,10],o=Math.floor(i/5);let r=(S.k+M.off)%12+base-base%12;return r+L[i-o*5]+12*o};
const T0=()=>c.currentTime+.004,ui=(k,n,dt,v,s=.3,p=0)=>ins(k,n,T0()+dt,v,uib,{s,p}),dip=(v,l)=>{const t=c.currentTime;duck.gain.cancelScheduledValues(t);duck.gain.setTargetAtTime(v,t,.06);duck.gain.setTargetAtTime(1,t+l,.6)},smpF=(k,v,r=1,s=0)=>play(mk(k,INS[k]),r,T0(),v,uib,{s});
const FX={
 click:()=>{smpF('wd',.1,1.5+rd()*.1);note(1900,T0(),.012,.018,'sine',.001).connect(uib)},tap:()=>smpF('wd',.09,1.9),hover:()=>ui('glass',pn(5)+12,0,.035,.2),turn:()=>{smpF('wd',.2,1.05);burst(.05,1700,800,.14,'bandpass',1,uib)},wipe:()=>burst(.13,2300,1200,.17,'bandpass',1,uib),blip:()=>{const f=[720,860,960,1080][Math.floor(rd()*4)];note(f*(1+rd()*.03),T0(),.024,.024,'triangle',.003).connect(uib)},
 ok(){[0,2,4].forEach((n,i)=>ui('kal',pn(n+5),i*.075,.23,.4,(i-1)*.25));ui('bell',pn(9)+12,.16,.03,.8)},
 fail(){ui('felt',pn(1,48),0,.2,.2);ui('felt',pn(0,48)-1,.13,.17,.2)},
 pick(n){const i=Math.min(9,n||0);ui('kal',pn(i+3),0,.2,.35);ui('kal',pn(i+5),.06,.13,.35);ui('bell',pn(i+5)+12,.07,.025,.7)},
 scan(){for(let i=0;i<8;i++)ui('glass',pn(i+2),i*.12,.06,.5,Math.sin(i)*.5);burst(1.1,700,2600,.05,'bandpass',4,uib)},
 big(){dip(.4,2);smpF('swl',.14,1.6,.4);[0,2,3,5,7,9].forEach((n,i)=>{ui('felt',pn(n,60),.5+i*.07,.2,.5,(i-2.5)*.16);ui('bell',pn(n+5),.52+i*.07,.05,.9,(2.5-i)*.2)});ins('bass',pn(0,36),T0()+.5,.3,uib);play(mk('kick',INS.kick),.8,T0()+.5,.35,uib,{s:.5})},
 gain(){dip(.45,1.8);for(let i=0;i<10;i++)ui('pluck',pn(i,60),i*.055,.15,.5,(i-5)*.12);[5,7,9,10].forEach((n,i)=>ui('bell',pn(n,72),.56+i*.05,.06,.9,(i-1.5)*.3));smpF('shk',.1,.7,.4);burst(1.5,1500,7000,.07,'highpass',1,uib)},
 rise(){dip(.45,3.4);burst(3.6,90,240,.6,'lowpass');smpF('swl',.13,.8,.4);[0,2,3,5,7,8,10].forEach((n,i)=>{ui('felt',pn(n,60),.5+i*.34,.17,.6,(i-3)*.12);ui('glass',pn(n+5,60),.6+i*.34,.05,.9)});ins('bass',pn(0,36),T0()+.5,.3,uib)},
 grow(){for(let i=0;i<7;i++)ui('kal',pn(i+2),i*.062,.11,.5,(i-3)*.18);burst(.5,2600,5200,.04,'bandpass',2,uib)},
 o2(){burst(.8,2600,900,.24,'bandpass',1,uib);[2,4,5].forEach((n,i)=>ui('glass',pn(n),i*.08,.09,.4))},
 slp(){dip(.5,2.4);[7,5,4,2,0].forEach((n,i)=>ui('felt',pn(n,60),i*.4,.16,.7))},
 key:n=>ins('felt',60+n,T0(),.42,uib,{s:.35}),note:n=>{ins('bell',64+n,T0(),.26,uib,{s:.5});ins('kal',64+n,T0(),.12,uib)},
 tune(){const t=T0(),S=[0,2,4,5,4,2,4,3];S.forEach((n,i)=>{ins('pluck',pn(n+[0,0,2,3][Math.floor(rd()*4)],60),t+i*.2,.3,wld,{s:.3,p:(i%2-.5)*.4});if(i%2==0){ins('bass',pn(i%4?3:0,36),t+i*.2,.24,wld);play(mk('kick',INS.kick),1,t+i*.2,.24,wld)}else play(mk('shk',INS.shk),1,t+i*.2,.1,wld)})},
 step(m){const k=typeof m=='string'?m:m?'sand':'rock';play(one('s_',k),.9+rd()*.2,T0(),k=='metal'?.13:k=='wet'?.28:k=='rock'?.17:.21,E.rm?uib:wld,{s:E.rm?.25:k=='metal'?.2:.03,p:rd()*.14-.07})},
 land(air){burst(.22,air?500:140,70,.9,'lowpass');play(one('s_','rock'),.7,T0(),.4,wld,{s:.15});play(one('s_','sand'),.8,T0()+.03,.3,wld)},jump:()=>burst(.35,500,1400,.2),jet:()=>burst(.16,1400,900,.2),bub(){if(!ok())return;for(let i=0;i<5;i++){const o=c.createOscillator(),g=c.createGain(),t=T0()+i*.055+rd()*.03,f=340+rd()*420;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.9,t+.07);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.012);g.gain.exponentialRampToValueAtTime(.0005,t+.09);o.connect(g);g.connect(wld);o.start(t);o.stop(t+.1)}},
splash(){play(one('s_','wet'),.85+rd()*.3,T0(),.42,wld,{s:.15});burst(.25,1500,420,.2)},
 door(){burst(.45,300,1500,.24,'bandpass',1,uib);setTimeout(()=>{burst(.16,260,90,.6,'lowpass',1,uib);play(one('s_','metal'),.6,T0(),.12,uib,{s:.3})},330)},shw:()=>burst(3.2,3200,2600,.22,'highpass',1,uib),
 warp(){dip(.5,2);burst(2.4,180,3600,.5);const g=note(58,c.currentTime,1.3,.16,'sawtooth',.6),f=filt('lowpass',200,3,sfx);f.frequency.exponentialRampToValueAtTime(2600,c.currentTime+1.9);g.connect(f);smpF('swl',.2,1,.6);[0,3,5,7].forEach((n,i)=>ui('glass',pn(n,60),.3+i*.28,.06,1))},
 boom:()=>{burst(1.8,260,40,1,'lowpass');play(mk('tom',INS.tom),.5,T0(),.5,wld,{s:.5})},thunder:()=>play(one('o_','thun'),1.1,T0(),1,wld,{s:.4}),pulse:()=>note(62,T0(),.05,.12,'sine',.003).connect(uib),bird:()=>play(one('o_','bird'),.9+rd()*.2,T0(),.07,wld,{s:.4,p:rd()*1.6-.8}),
 kick(){burst(.09,700,220,.4,'bandpass',1,wld);smpF('wd',.2,.55+rd()*.15)},mount(){play(mk('tom',INS.tom),1.5,T0(),.3,uib);smpF('wd',.24,.7);play(one('s_','metal'),1.2,T0()+.07,.1,uib,{s:.2})},drop(){play(mk('tom',INS.tom),1.15,T0(),.34,wld);play(one('s_','rock'),.75,T0()+.01,.3,wld)},
 chirp(s){const t=T0(),f=s?1000:1350;for(let i=0;i<3;i++){const b=f*(1+i*(s?-.12:.17));const o=note(b,t+i*.075,.055,.05,'sine',.006,b*(s?.9:1.12));o.connect(wld);const w=gain(.4,rin);o.connect(w)}},
 purr(){const d=mk('purr',()=>{const d=buf(.9);for(let i=0;i<d.length;i++){const t=i/SR,u=i/d.length;d[i]=Math.sin(TP*(180+30*Math.sin(u*3))*t)*(.5+.5*Math.sin(TP*27*t))*Math.sin(Math.PI*u)}return nrm(d)});play(d,.9+rd()*.25,T0(),.09,wld,{s:.1});ui('kal',pn(4)+12,.1,.05,.4)},
 hitr(n){const m=modal_('hit'+Math.min(3,n|0),()=>modal(640+90*(n|0),[[1,1,.05],[2.76,.6,.035],[5.4,.3,.02]],.24,.0008));play(m,.95+rd()*.1,T0(),.2,wld,{s:.2});play(one('s_','rock'),1.2,T0(),.4,wld)},
 drill(h){burst(.12,300+h*900,240+h*700,.32);note(70+h*70,T0(),.08,.08,'sawtooth',.01).connect(filt('lowpass',500+h*600,1,wld))},
 gust:()=>burst(3.2,260,900,.7),sea_(){burst(2.9,380,1500,.5,'lowpass',.7,E.rm?uib:wld);setTimeout(()=>ok()&&burst(2.2,2600,900,.12,'bandpass',.8,E.rm?uib:wld),620)},alarm(){for(let i=0;i<3;i++){note(660,T0()+i*.34,.12,.05,'triangle',.01).connect(uib);note(495,T0()+i*.34+.17,.12,.05,'triangle',.01).connect(uib)}},
 heart(){note(58,T0(),.09,.5,'sine',.006).connect(uib);note(50,T0()+.2,.09,.36,'sine',.006).connect(uib)},hurt(){burst(.35,900,90,.9,'lowpass',1,uib);note(150,T0(),.14,.13,'sawtooth',.004,80).connect(filt('lowpass',700,1,uib))},zap(){burst(.5,5200,300,.7,'highpass');burst(1.5,240,40,1,'lowpass')},
 whale(){const t=T0(),f0=95+rd()*50;for(const m of[1,1.5,2.01]){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(f0*m,t);o.frequency.linearRampToValueAtTime(f0*m*1.75,t+1.4);o.frequency.linearRampToValueAtTime(f0*m*1.15,t+3.4);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12/m,t+.7);g.gain.linearRampToValueAtTime(0,t+3.6);o.connect(g);g.connect(wld);g.connect(rin);o.start(t);o.stop(t+3.7)}},
 tone:([f,k])=>{note(150+f*70,T0(),.09,.02+.03*k,'sine',.01).connect(uib);if(k<.85)burst(.09,2400,1700,.05*(1-k)+.01,'bandpass',1,uib)}};
const modal_=(k,f)=>mk(k,()=>nrm(f()));
A.fx=(k,a)=>{if(ok())try{FX[k](a)}catch{}};
}
