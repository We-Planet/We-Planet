"""đầu, cổ, mắt, mí, mày, miệng, tay"""
from fig import *
from cloth_util import smooth
import mh
reset();S=lay('0s');CS=comps(S['P'],S['I']);H=lay('0h');CH=comps(H['P'],H['I'])
K=1.06;hy=1.728;hz=-.108
def ball(c,r,n=24,m=16):
    P=[];F=[]
    for i in range(m+1):
        for j in range(n):t=np.pi*i/m;a=2*np.pi*j/n;P.append([c[0]+np.sin(t)*np.cos(a)*r[0],c[1]+np.cos(t)*r[1],c[2]+np.sin(t)*np.sin(a)*r[2]])
    for i in range(m):
        for j in range(n):F.append([i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j])
    P=np.array(P);T=[t for f in F for t in([f[0],f[1],f[2]],[f[0],f[2],f[3]])];return P,np.array(T)
g=lambda i:(CS[i][1],CS[i][2])
# cằm tròn hơn, hàm rõ hơn, má đầy nhẹ
sk=g(15)[0].copy();lo=ss(1.715,1.625,sk[:,1]);fr=ss(-.06,-.14,sk[:,2]);sk[:,0]*=1+.2*lo*(1-.25*fr);sk[:,2]-=.006*lo*fr;sk[:,1]+=.004*ss(1.61,1.595,sk[:,1])
parts=[(sk,g(15)[1]),g(16),g(17),g(18),g(19),ball((0,1.624,-.163),(.03,.02,.028))]
P,F=union(parts,.0036,3,.5)
x,y,z=P.T
nose=np.exp(-((x/.026)**2+((y-1.705)/.03)**2)**2)*(z<-.17);low=1-ss(1.74,1.765,y)
P=smooth(P,F,.6,16,low*(1-.93*nose));P=smooth(P,F,.5,2)
# tai: vành, hõm
E_=[]
for s in(1,-1):
    e,f=ball((0,0,0),(.0105,.027,.0175),22,16);r=np.hypot(e[:,1]/.027,e[:,2]/.0175);inn=(e[:,0]*1>0);e[:,0]-=np.where(inn,.0062*np.exp(-((r-.36)/.24)**2)*(e[:,1]>-.02),0);e[:,2]*=1+.12*(e[:,1]>0);
    a=-.32;c_,s_=np.cos(a),np.sin(a);e=np.stack([e[:,0]*c_+e[:,2]*s_,e[:,1],-e[:,0]*s_+e[:,2]*c_],1);e=e*[s,1,1]+[s*.1005,1.716,-.094];E_.append((e,f if s>0 else f[:,::-1]))
Hd=deci(P,F,2150)
P,F=Hd;o=0
F=[list(f) for f in F]
for e,f in E_:F+=[[int(i)+len(P) for i in t] for t in f];P=np.r_[P,e]
W=np.zeros((len(P),15));W[:,12]=1
ear=np.arange(len(P))>=len(Hd[0])
# cổ: loe xuống vai
nk=[];nF=[];n,m=11,20
for i in range(n):
    t=i/(n-1);yy=1.505+t*.175;r=.0425+.0055*ss(.25,.6,t);cz=-.079-.022*t
    for j in range(m):a=2*np.pi*j/m;nk.append([np.cos(a)*r*(1+.12*(1-ss(0,.4,t))),yy,cz+np.sin(a)*(r+.003)+(.007*(1-ss(.25,.5,t)) if np.sin(a)<0 else 0)])
for i in range(n-1):
    for j in range(m):nF.append([i*m+j,(i+1)*m+j,(i+1)*m+(j+1)%m,i*m+(j+1)%m])
nk=np.array(nk);w=ss(1.555,1.645,nk[:,1]);WN=np.zeros((len(nk),15));WN[:,12]=w;WN[:,1]=1-w
b=len(P);P=np.r_[P,nk];F+=[[i+b for i in f] for f in nF];W=np.r_[W,WN];rg=np.r_[np.where(ear,1,0),np.full(len(nk),2)]
# phần cổ chìm trong hàm: kéo sâu vào
o=ao(P,F,dist=.12);o[rg==2]=np.maximum(o[rg==2],.55)
put('head',P=P,F=F,W=W,a=o,u=rg.astype(float))
T=BVHTree.FromPolygons([Vc(p) for p in P],F)
def sf(x,y,off=0):
    h=T.ray_cast(Vc((x,y,-.6)),Vc((0,0,1.)));return np.array([x,y,h[0][2]-off])
# --- miệng: hai môi, khoang miệng, răng; khớp phụ: 23 khóe phải, 24 khóe trái, 25 môi trên, 26 môi dưới
y0=1.6625;w0=.0245;N_=20;M_=6
def cur(u):return y0+.0078*abs(u)**2.1-.001
mp=[];mF=[];mW=[];mc=[]
def add(P,F,W,c):
    b=len(mp);mp.extend(P);mF.extend([[i+b for i in f] for f in F]);mW.extend(W);mc.extend([c]*len(P))
def lw(u,up):
    k=np.clip((abs(u)-.18)/.82,0,1)**1.35;d={};d[23 if u>0 else 24]=k*.97;d[25 if up else 26]=(1-k)*.97;d[12]=.03;return d
for up in(1,0):
    PP=[];WW=[];FF=[]
    for i in range(N_+1):
        u=-1+2*i/N_;xx=u*w0;t=(1-abs(u)**2.6);bow=1-.28*np.exp(-(u/.16)**2) if up else 1
        ht=(.0034 if up else .0046)*t*bow+.0007;th=(.0026 if up else .0034)*t+.0006;yc=cur(u)
        for j in range(M_):
            a=np.pi*2*j/M_;yy=yc+(ht*.5+np.cos(a)*ht*.55)*(1 if up else -1);p=sf(xx,yy,0);p[2]-=np.sin(a)*th+.0011;PP.append(p);WW.append(lw(u,up))
    for i in range(N_):
        for j in range(M_):q=[i*M_+j,i*M_+(j+1)%M_,(i+1)*M_+(j+1)%M_,(i+1)*M_+j];FF.append(q if up else q[::-1])
    add(PP,FF,WW,1)
# khoang miệng tối: màng nối mép trong hai môi, chỉ lộ khi há
PP=[];WW=[];FF=[]
for i in range(N_+1):
    u=-1+2*i/N_
    for up in(1,0):p=sf(u*w0*.97,cur(u)+(.0006 if up else -.0006),-.0004+.0011);PP.append(p);WW.append(lw(u,up))
for i in range(N_):FF.append([i*2,i*2+1,i*2+3,i*2+2])
add(PP,FF,WW,2)
PP=[];WW=[];FF=[]
for i in range(N_+1):
    u=-1+2*i/N_
    for k in(0,1):p=sf(u*w0*.8,cur(u)+.0008-k*.0045*(1-.5*u*u)*0-k*.0001,.0003);PP.append(p);d=lw(u*.8,1);PQ=dict(d);WW.append(PQ if k==0 else {**{q:v*.62 for q,v in d.items()},27:.38})
for i in range(N_):FF.append([i*2,i*2+1,i*2+3,i*2+2])
add(PP,FF,WW,3)
WM=np.zeros((len(mp),28))
for i,d in enumerate(mW):
    for k,v in d.items():WM[i,k]+=v
WM/=WM.sum(1)[:,None]
put('mouth',P=np.array(mp),F=mF,W=WM,a=np.ones(len(mp)),u=np.array(mc,float))
# --- mắt: cầu thật để xoay nhìn; mí trên mí dưới là vỏ cầu quay quanh cùng tâm. Khớp phụ 15,16 mắt; 17,18 mí trên; 19,20 mí dưới; 21,22 mày
ER=.0222;eyes=[]
for s in(1,-1):
    fr=CS and min(p[:,2].min() for _,p,_ in comps(lay('0e')['P'],lay('0e')['I']) if (p[:,0].mean()*s>0) and len(p)==148 and np.ptp(p[:,0])>.03);eyes.append(np.array([s*.0365,1.734,fr+ER+.0042]))
print('mắt',eyes)
ep=[];eF=[];eW=[];ec=[];th=[0,.13,.27,.285,.36,.52,.535,.565,.62,.9,1.25,1.6,1.95];n=26
for q,c in enumerate(eyes):
    b=len(ep)
    for i,t in enumerate(th):
        for j in range(n):
            a=2*np.pi*j/n;r=ER*(1+(-.004 if t<.53 else 0));ep.append(c+r*np.array([np.sin(t)*np.cos(a)*.96,np.sin(t)*np.sin(a)*1.04,-np.cos(t)]));eW.append(15+q);ec.append(0 if t<=.27 else 1 if t<=.36 else 1.5 if t<=.52 else 2 if t<=.565 else 3)
    for i in range(len(th)-1):
        for j in range(n):eF.append([b+i*n+j,b+i*n+(j+1)%n,b+(i+1)*n+(j+1)%n,b+(i+1)*n+j])
    # đốm sáng: gắn vào đầu để không xoay theo mắt
    for (dx,dy,r) in((.0052,.0072,.0036),(-.0048,-.0052,.0017)):
        b=len(ep);v=np.array([dx,dy,-np.sqrt(ER**2-dx*dx-dy*dy)]);v/=np.linalg.norm(v);X=np.cross([0,1,0],v);X/=np.linalg.norm(X);Y=np.cross(v,X);ep.append(c+v*(ER+.0009));eW.append(12);ec.append(4)
        for j in range(10):a=2*np.pi*j/10;ep.append(c+v*(ER+.0005)+(X*np.cos(a)+Y*np.sin(a))*r);eW.append(12);ec.append(4)
        for j in range(10):eF.append([b,b+1+(j+1)%10,b+1+j])
WE=np.zeros((len(ep),28));WE[np.arange(len(ep)),eW]=1;put('eye',P=np.array(ep),F=eF,W=WE,a=np.ones(len(ep)),u=np.array(ec,float))
lp=[];lF=[];lW=[];lc=[];LR=ER*1.045;na=18
def lid(c,q,up):
    b=len(lp);nb_=9;R=LR+(.0004 if up else 0)
    # góc vĩ quanh trục ngang: mép mí ở 0 (chính giữa mắt khi khép), kéo về phía sau
    for i in range(nb_+1):
        for j in range(na+1):
            a=-1.32+2.64*j/na;e=(i/nb_)*1.75*(1 if up else -1);bowl=.0
            r=R+(.0007 if i==0 else 0);v=np.array([np.sin(a),np.cos(a)*np.sin(e),-np.cos(a)*np.cos(e)]);lp.append(c+v*r*[.98,1.03,1]);lW.append((17 if up else 19)+q);lc.append(0 if i else 1)
    for i in range(nb_):
        for j in range(na):
            f=[b+i*(na+1)+j,b+i*(na+1)+j+1,b+(i+1)*(na+1)+j+1,b+(i+1)*(na+1)+j];lF.append(f[::-1] if up else f)
    if up: # hàng mi: dải cong dày dần ra đuôi mắt
        b=len(lp)
        for j in range(na+1):
            a=-1.2+2.4*j/na;sd=1 if c[0]>0 else -1;o_=(np.sin(a)*sd+1)/2;t=np.clip(1-abs(a/1.2)**4,0,1)*(.45+.75*o_)
            for k,(e,rr) in enumerate(((.05,.0002),(-.02,.0016+.0022*t),(-.075,.0012+.0012*t),(-.03,.0001))):
                v=np.array([np.sin(a),np.cos(a)*np.sin(e),-np.cos(a)*np.cos(e)]);lp.append(c+v*(R+rr)*[.98,1.03,1]);lW.append(17+q);lc.append(2)
        for j in range(na):
            for k in range(4):lF.append([b+j*4+k,b+(j+1)*4+k,b+(j+1)*4+(k+1)%4,b+j*4+(k+1)%4])
for q,c in enumerate(eyes):lid(c,q,1);lid(c,q,0)
WL=np.zeros((len(lp),28));WL[np.arange(len(lp)),lW]=1;put('lid',P=np.array(lp),F=lF,W=WL,a=np.ones(len(lp)),u=np.array(lc,float))
# --- lông mày: giữ nét cũ, gắn khớp riêng
bp=[];bF=[];bW=[]
for i in(1,3):
    _,p,f=CH[i];b=len(bp);bp.extend(p);bF.extend((f+b).tolist());bW+= [21 if p[:,0].mean()>0 else 22]*len(p)
WB=np.zeros((len(bp),28));WB[np.arange(len(bp)),bW]=1;put('brow',P=np.array(bp),F=bF,W=WB,a=np.ones(len(bp)),u=np.zeros(len(bp)))
# --- bàn tay: khung xương tay thật, mập theo nét cũ. Khớp phụ 28 gốc ngón,29 đốt ngoài,30 ngón cái (phải); 31,32,33 (trái)
V=(mh.V0+mh.macro(.5,mus=.45,wt=.55))*[-.1,.1,-.1];wh=mh.wt(['wrist.R']+['metacarpal%d.R'%i for i in(1,2,3,4)]);fg={(a,b):mh.wt(['finger%d-%d.R'%(a,b)]) for a in range(1,6) for b in(1,2,3)}
hw=wh+sum(fg.values())
fs=[f for f in mh.G['body'] if all(hw[i]>.35 for i in f)];ids,Fh=sub(fs);Q=V[ids]
jj=lambda n:mh.J((mh.V0+mh.macro(.5,mus=.45,wt=.55)),n)*[-.1,.1,-.1]
wr=jj('r-hand');kn=[jj('r-finger-%d-1'%k) for k in(2,3,4,5)];tip=jj('r-finger-3-4');mid=np.mean(kn,0)
d0=mid-wr;d0/=np.linalg.norm(d0);l0=kn[3]-kn[0];l0-=d0*(l0@d0);l0/=np.linalg.norm(l0);u0=np.cross(l0,d0)     # l0: từ trỏ sang út
d1=np.array([-.03,-.17,-.235]);d1/=np.linalg.norm(d1);l1=np.array([1.,0,0]);l1-=d1*(l1@d1);l1/=np.linalg.norm(l1);u1=np.cross(l1,d1)
sc=.142/np.linalg.norm(tip-wr);o1=np.array([.1935,1.146,-.489])
def mp_(X,t=1.):Y=X-wr;return o1+np.outer(Y@d0,d1)*sc+np.outer(Y@l0,l1)*sc*1.1+np.outer(Y@u0,u1)*sc*1.12*t
P=mp_(Q);JN={(a,b):mp_(jj('r-finger-%d-%d'%(a,b))[None])[0] for a in range(1,6) for b in(1,2,3,4)}
# làm ngón mập lên quanh trục ngón
Wf={k:v[ids]/hw[ids] for k,v in fg.items()}
for (a,b),wv in Wf.items():
    A_,B_=JN[(a,b)],JN[(a,b+1)];ax=(B_-A_)/np.linalg.norm(B_-A_);X=P-A_;r=X-np.outer(X@ax,ax);P=P+r*(.2 if a>1 else .14)*wv[:,None]
# duỗi/khép về dáng thả lỏng: gập nhẹ
def rot(P,o,ax,a):c,s=np.cos(a),np.sin(a);X=P-o;return X*c+np.cross(ax,X)*s+np.outer(X@ax,ax)*(1-c)+o
F1=sum(Wf[(a,1)]+Wf[(a,2)]+Wf[(a,3)] for a in range(2,6));F2=sum(Wf[(a,2)]+Wf[(a,3)] for a in range(2,6));TH=sum(Wf[(1,b)] for b in(1,2,3))
print('hướng ngón',(JN[(3,4)]-JN[(3,1)]),d1)
Fh=[list(f) for f in Fh]
tri=[t for f in Fh for t in([f[0],f[1],f[2]],[f[0],f[2],f[3]])] if len(Fh[0])==4 else Fh
WH=np.zeros((len(P),34));WH[:,29]=np.clip(F2,0,1);WH[:,28]=np.clip(F1-F2,0,1);WH[:,30]=np.clip(TH,0,1);WH[:,13]=np.clip(1-WH.sum(1),0,1);WH/=WH.sum(1)[:,None]
for l in rims(Fh):
    c=P[l].mean(0);k=len(P);n_=len(l);R2=P[l]-c;R2-=np.outer(R2@d1,d1);rr=np.linalg.norm(R2,axis=1);R2=R2/rr[:,None]
    P=np.r_[P,c-d1*.016+R2*(.6*rr[:,None]+.4*.0225),c-d1*.045+R2*.0215];Fh=[list(f) for f in Fh]
    for i in range(n_):
        j=(i+1)%n_;Fh+=[[l[i],l[j],k+j,k+i],[k+i,k+j,k+n_+j,k+n_+i]]
    WH=np.r_[WH,np.tile(np.eye(34)[13],(2*n_,1))]
Pd,Fd=deci(P,Fh,600);i_,w_=knn(Pd,P);WD=np.einsum('nk,nkb->nb',w_,WH[i_]);o=ao(Pd,Fd,dist=.03)
WL_=np.zeros_like(WD);WL_[:,14]=WD[:,13];WL_[:,31:34]=WD[:,28:31];n=len(Pd)
put('hand',P=np.r_[Pd,Pd*[-1,1,1]],F=Fd+[[i+n for i in f[::-1]] for f in Fd],W=np.r_[WD,WL_],a=np.r_[o,o],u=np.zeros(2*n))
JX={15:eyes[0],16:eyes[1],17:eyes[0],18:eyes[1],19:eyes[0],20:eyes[1],21:np.array([.0385,1.774,-.2]),22:np.array([-.0385,1.774,-.2]),23:sf(w0,cur(1)),24:sf(-w0,cur(1)),25:sf(0,y0+.002),26:sf(0,y0-.002),27:sf(0,y0)}
g1=np.mean([JN[(a,1)] for a in range(2,6)],0);g2=np.mean([JN[(a,2)] for a in range(2,6)],0);t1=JN[(1,1)]
for k,v in((28,g1),(29,g2),(30,t1)):JX[k]=v;JX[k+3]=v*[-1,1,1]
OUT['J']={k:np.array(v).tolist() for k,v in JX.items()};OUT['ax']=dict(l=l1.tolist(),d=d1.tolist(),u=u1.tolist())
import pickle;pickle.dump(OUT,open('fig2.pkl','wb'))
