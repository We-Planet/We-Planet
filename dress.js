/* ---- Nơi thở được thì mặc đồ thường ----
   Trái Đất, ba hành tinh được tưởng tượng là có không khí lành và hành tinh tự thiết kế có bầu khí thở được.
   Lặn xuống dưới mặt nước vẫn mặc bộ đồ kín. Ai thích mặc đồ phi hành cả ngày thì bật trong tủ đồ. */
for(const k of['toi700','kep186','kep452']){HZ[k].o=0;const w=by[k];if(w&&w.b)w.b=[...w.b,'Trong game, nơi này được tưởng tượng là có không khí thở được']}
const brTh=w=>!!w&&HZ[w.id]?.o===0;
LOOK.z=['Ngoài trời',[['Hợp với nơi ở','z0',1],['Luôn mặc đồ phi hành','z1',1]]];LK.z=LOOK.z[1][LK.z]?LK.z:0;
/* đế giày phun khí khi bay, thay cho ba lô */
function asJet(g){const u=g.userData,b=u.rb;if(!u.jc||u.jc.length)return g;for(const i of[10,11]){const c=new T3.ConeGeometry(.045,.42,10,1,true);c.translate(0,-.21,0);c.rotateX(PI);c.userData.keep=0;const m=new T3.Mesh(c,new T3.MeshBasicMaterial({color:'#ffd08a',transparent:true,opacity:.75,blending:T3.AdditiveBlending,depthWrite:false,side:T3.DoubleSide,fog:false}));m.position.set(0,-.09,-.03);m.rotation.x=PI;m.visible=false;b[i].add(m);u.jc.push(m)}return g}
const asCiv=lk=>{const g=asJet(person(lkP(lk)));g.userData.nw=MN.ok;return g},asWant=(q,dv)=>brTh(q.w)&&!LK.z&&!dv;
/* ngay lúc vừa tới nơi */
const asMk=w=>brTh(w)&&!LK.z?asCiv(LK):suitUp();
function asFree(g){if(!g)return;if(g.userData.wr)wearOff(g);for(const m of g.userData.jc||[]){m.geometry.dispose();m.material.dispose()}const S=new Set;g.traverse(o=>o.skeleton&&S.add(o.skeleton));S.forEach(s=>s.dispose&&s.dispose())}
/* đổi người: giữ nguyên chỗ đứng, hướng, tư thế bơi */
function asSwap(q,civ){const a=q.as,g=civ?asCiv(LK):suitUp();g.position.copy(a.position);g.rotation.copy(a.rotation);g.visible=a.visible;g.userData.sw=a.userData.sw;q.s.remove(a);asFree(a);q.as=g;q.s.add(g);if(!civ)suitLook(g);if(NET.em)NET.em=null}
function asStep(q,dt){if(!q||q.kind!='rock'||!q.as)return;const dv=swOn(q)&&q.sw.dv?1:0;q.dvT=dv?min(1,(q.dvT||0)+dt*6):max(0,(q.dvT||0)-dt*.6);const c=!!q.as.userData.per,w=asWant(q,q.dvT>(c?.15:0));if(w!=c){asSwap(q,w);if(dv||q.dvT>0){sparks(q,V(q.P.x,q.P.y+1,q.P.z),'#d8f4ff',16,1.6,-1);A.fx('mount')}}else if(c&&MN.ok&&!q.as.userData.nw)asSwap(q,1)}
{const s0=suitLook;suitLook=(g,lk=LK)=>{if(g.userData.per)return;s0(g,lk)}}
{const l0=lookAll;lookAll=q=>{if(!q.hm&&q.as&&q.kind=='rock'){const w=asWant(q,swOn(q)&&q.sw.dv),c=!!q.as.userData.per;if(w!=c||c&&JSON.stringify(q.as.userData.o)!=JSON.stringify(myLook()))asSwap(q,w)}l0(q)}}
/* nút trong tủ đồ, chỉ hiện ở nơi có quyền chọn */
const asBar=q=>!q.hm&&brTh(q.w)?`<div class="acts asz"><button data-l="z${LK.z?0:1}" aria-pressed="${!!LK.z}">${ic(LK.z?'hanger':'suit')}<span><b>${LK.z?'Mặc đồ thường':'Mặc đồ phi hành'}</b><small>${LK.z?'Ở đây thở được, không cần mũ kín':'Khi lặn sẽ tự mặc đồ kín'}</small></span></button></div>`:'';
