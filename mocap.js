/* ---- Chuyển động ghi từ người thật (kho CMU), chuyển sang bộ xương của trò chơi bằng Blender ----
   Mỗi đoạn chỉ gồm hông, thân, đầu và tay. Hai chân vẫn tính ngược từ chỗ bàn chân đang đặt nên không trượt. */
const MOJ=[0,1,12,2,3,13,4,5,14],MO={ok:0,c:{}};
{const de=s=>{const z=atob(s),u=new Uint8Array(z.length);for(let i=0;i<u.length;i++)u[i]=z.charCodeAt(i);return new Int16Array(u.buffer)};
MO.load=()=>MO.p||(MO.p=ldT(fetch('mdl/moc.json').then(r=>r.ok?r.json():Promise.reject()).then(j=>{for(const k in j)MO.c[k]={...j[k],q:de(j[k].q),h:de(j[k].h),T:(j[k].l?j[k].n:j[k].n-1)/j[k].f};MO.ok=1})).catch(()=>{}))}
const moA=new T3.Quaternion,moB=new T3.Quaternion,moI=new T3.Quaternion;
/* tư thế của khớp thứ k trong đoạn c tại giây t */
function moQ(c,k,t,o){let f=t*c.f;if(c.l)f=((f%c.n)+c.n)%c.n;else f=clamp(f,0,c.n-1);const i=min(floor(f),c.n-1),j=c.l?(i+1)%c.n:min(i+1,c.n-1),u=f-i,q=c.q,a=(i*9+k)*4,b=(j*9+k)*4;o.set(q[a],q[a+1],q[a+2],q[a+3]).normalize();moB.set(q[b],q[b+1],q[b+2],q[b+3]).normalize();return o.slerp(moB,u)}
function moH(c,t,o){let f=t*c.f;if(c.l)f=((f%c.n)+c.n)%c.n;else f=clamp(f,0,c.n-1);const i=min(floor(f),c.n-1),j=c.l?(i+1)%c.n:min(i+1,c.n-1),u=f-i;for(let n=0;n<3;n++)o[n]=mix(c.h[i*3+n],c.h[j*3+n],u)/1e4;return o}
/* phủ đoạn chuyển động lên dáng đang có; s: thân, tay, đầu, bàn tay đậm nhạt khác nhau */
function moOn(b,c,t,w,s={}){if(w<.002)return;const K=[0,s.b??1,s.h??1,s.a??1,s.a??1,(s.a??1)*(s.p??.8),s.a??1,s.a??1,(s.a??1)*(s.p??.8)];for(let k=1;k<9;k++)if(K[k]>0){moQ(c,k,t,moA);b[MOJ[k]].quaternion.slerp(moA,min(1,w*K[k]))}}
/* bản soi gương: đổi tay phải sang trái để cùng một đoạn có hai dáng */
const MOX=[0,1,2,6,7,8,3,4,5];
/* nối nhiều đoạn liền nhau, chỗ nối hòa vào nhau nửa giây; hàm trả về đoạn đang chạy để hông dùng chung */
function moSeq(L,t,sd=0){const F=.55;let i=0,T0=0;for(;i<60;i++){const c=MO.c[L[(i*7+sd)%L.length]];if(!c)return null;const D=max(1,c.T-F);if(t<T0+D||i>58){const n=(i*7+sd)%L.length,m=(i*5+sd)%3==1,u=t-T0,p=i&&u<F?MO.c[L[((i-1)*7+sd)%L.length]]:null;return{c,t:u,m,p,pt:p?u+max(1,p.T-F):0,pm:p?((i-1)*5+sd)%3==1:0,x:p?sst(0,F,u):1}}T0+=D}}
const moG=(c,k,t,m,o)=>{moQ(c,m?MOX[k]:k,t,o);if(m){o.y=-o.y;o.z=-o.z}return o};
/* tư thế khớp k sau khi hòa hai đoạn */
function moS(s,k,o){moG(s.c,k,s.t,s.m,o);if(s.p){moC.copy(o);moG(s.p,k,s.pt,s.pm,o);o.slerp(moC,s.x)}return o}
const moC=new T3.Quaternion,moV=[0,0,0],moW=[0,0,0];
function moUp(b,s,w,o={}){if(!s||w<.002)return;for(let k=1;k<9;k++){const a=k<2?o.b??1:k<3?o.h??1:(o.a??1)*(k==5||k==8?.8:1);if(a>0)b[MOJ[k]].quaternion.slerp(moS(s,k,moA),min(1,w*a))}}
/* hông: nghiêng, xoay, dồn trọng tâm; hai chân tự tính theo sau */
function moHip(b,s,w,k=1){if(!s||w<.002)return;moH(s.c,s.t,moV);if(s.m)moV[0]=-moV[0];if(s.p){moH(s.p,s.pt,moW);if(s.pm)moW[0]=-moW[0];for(let i=0;i<3;i++)moV[i]=mix(moW[i],moV[i],s.x)}const q=b[0].position;q.x+=clamp(moV[0]*.8,-.055,.055)*w*k;q.y+=clamp(moV[1],-.3,.004)*w*k;q.z+=clamp(moV[2]*.8,-.05*k,.07*k)*w;b[0].quaternion.slerp(moS(s,0,moA),w*(k<.65?.6:.85))}
const MOI=['i1','i2','i5','i3','i6','i4','i7'],MOT=['t3','t1','t4','t2','t5'],moOne=(k,t)=>MO.c[k]?{c:MO.c[k],t,m:0,p:null,x:1}:null;
MO.load();
