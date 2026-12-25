"""tóc (chỏm, tóc dài, xoăn, bím), mí mắt, rồi đóng gói mọi mảnh thành mdl/man.json"""
from fig import *
from cloth_util import smooth
import pickle,base64
reset();A1=pickle.load(open('fig1.pkl','rb'));A2=pickle.load(open('fig2.pkl','rb'));hd=A2['head'];HP,HF=hd['P'],hd['F']
hy=1.728;hz=-.108
def skull(d):
    x,y,z=((d-[0,hy,hz])/1.06).T;lo=np.maximum(0,-y/.125);return np.sqrt((x/(.094*(1-.3*np.minimum(lo,1)**1.7)))**2+(y/np.where(y<0,.128,.122))**2+(z/np.where(z<0,.104,.112))**2)
def tube(C,R,m=12):
    C=np.array(C,float);R=np.array(R,float);R=np.c_[R,R] if R.ndim==1 else R;P=[];F=[];T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
    for i,(c,t) in enumerate(zip(C,T)):
        X=np.array([1.,0,0]);X-=t*(X@t);X/=np.linalg.norm(X);Y=np.cross(t,X)
        for j in range(m):a=2*np.pi*j/m;P.append(c+X*np.cos(a)*R[i,0]+Y*np.sin(a)*R[i,1])
    for i in range(len(C)-1):
        for j in range(m):a,b,c,d=i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j;F+=[[a,b,c],[a,c,d]]
    return np.array(P),np.array(F)
def trim(P,F,k=.955):
    r=skull(P);F=[f for f in F if not all(r[i]<k for i in f)];ids=np.unique([i for f in F for i in f]);mp=-np.ones(len(P),int);mp[ids]=np.arange(len(ids));return P[ids],[[mp[i] for i in f] for f in F]
def fin(n,P,F,cnt,wf,k=1.1,dist=.05,occ=True):
    P,F=deci(P,F,cnt);W=np.zeros((len(P),28));y=P[:,1];q=wf(y);W[:,12]=1-q;W[:,1]=q;o=np.clip(ao(P,F,occ=[(HP,HF)] if occ else None,n=36,dist=dist)*k,0,1);put(n,P=P,F=F,W=W,a=o,u=np.zeros(len(P)))
zero=lambda y:y*0
for nm,h,cnt in(('cap0',0,1150),('cap1',1,1300),('cap2',2,1150),('cap3',3,1150)):
    L=lay('%dh'%h);ids,p,f=comps(L['P'],L['I'])[4];P,F=union([(p,f)],.0042,2,.5);r=skull(P);m=ss(1.10,1.02,r);P=smooth(P,F,.55,30,m*.9);P=smooth(P,F,.5,2)
    if h!=1:e=np.exp(-(((np.abs(P[:,0])-.1)/.03)**2+((P[:,1]-1.713)/.034)**2+((P[:,2]+.098)/.024)**2)**2);P[:,0]*=1-.17*e
    P,F=trim(P,F);fin(nm,P,F,cnt,zero)
# tóc dài: các lọn dẹt gối nhau, mép so le
L=lay('2h');C=comps(L['P'],L['I'])[12:];parts=[]
for i in range(15):
    a=-1.85+i*3.7/14;sx,cz=np.sin(a),np.cos(a);w=.004*np.sin(i*2.4);e=.022*np.sin(i*1.9+1)
    K_=np.array([[sx*.07,hy+.062,hz+cz*.07],[sx*(.104+w),hy+.004,hz+cz*.112+.004],[sx*(.113+w),hy-.1,hz+cz*.115+.012],[sx*(.117+w)+.004*np.sin(i),hy-.2,hz+cz*.102+.034],[sx*(.106+w),hy-.285+e,hz+cz*.082+.056],[sx*.098,hy-.325+e,hz+cz*.072+.064]]);t=np.linspace(0,5,26);from scipy.interpolate import CubicSpline
    c=CubicSpline(range(6),K_)(t);r=np.interp(t,[0,1,2,3,4,5],[.018,.027,.028,.027,.017,.003]);parts.append(tube(c,np.c_[r,r*.72],12))
P,F=union(parts,.0048,4,.5);P,F=trim(P,F,.99);fin('long',P,F,1900,lambda y:np.clip((1.62-y)/.22*.55,0,1),1.1,.05)
# xoăn: búi nhỏ quấn xoáy, hoà vào nhau
rn=np.random.default_rng(3);L=lay('5h');C=comps(L['P'],L['I'])[5:];cs=np.array([p.mean(0) for _,p,_ in C]);print('búi',len(cs));parts=[];hc=np.array([0,hy,hz])
for c in cs:
    v=(c-hc)/np.linalg.norm(c-hc);R=.0275+rn.random()*.009;b,f=(lambda n=12,m=9:tube([hc*0+[0,0,-np.cos(np.pi*i/m)*R] for i in range(m+1)],[max(1e-4,np.sin(np.pi*i/m)*R) for i in range(m+1)],n))();parts.append((b*[1,1,1]+c-v*.003,f))
P,F=union(parts+[tuple(x for x in(lambda t:(t[1],t[2]))(comps(L['P'],L['I'])[4]))],.005,7,.5)
N=nrm(P,F);D=np.linalg.norm(P[:,None]-cs[None],axis=2);k=D.argmin(1);dk=D[np.arange(len(P)),k];v=cs[k]-hc;v/=np.linalg.norm(v,axis=1)[:,None];X=np.cross(v,[.3,1,.2]);X/=np.linalg.norm(X,axis=1)[:,None];Y=np.cross(v,X);d=P-cs[k];x_=(d*X).sum(1);y_=(d*Y).sum(1);rr=np.hypot(x_,y_)
e=ss(1.0,1.06,skull(P));P=P+N*(.0013*e*ss(.002,.008,rr)*np.sin(np.arctan2(y_,x_)*1+rr*420+k))[:,None];P,F=trim(P,F,.99);fin('curl',P,F,3700,zero,1.15,.03)
# bím: ba dải tóc đan thật
parts=[]
t=np.linspace(0,1,46);n_=2.6
for s in(1,-1):
    cx=s*(.092+.022*ss(0,.3,t)-.004*t);cy=hy-.02-.262*t;cz=hz+.034-.042*t
    for j in range(3):
        a=t*n_*2*np.pi+j*2*np.pi/3;q=ss(0,.12,t)*(1-.35*t);c=np.c_[cx+.0155*np.sin(a)*q,cy,cz+.0085*np.sin(2*a)*q];r=(.0125-.0035*t)*(1-.0*t);parts.append(tube(c,np.c_[r*1.02,r*.98],10))
P,F=union(parts,.0034,1,.5);fin('braid',P,F,2000,lambda y:np.clip((1.62-y)/.2*.5,0,1),1.1,.018,False)
parts=[]
for s in(1,-1):
    for j in range(5):
        a=j*2*np.pi/5;t=np.linspace(0,1,9);cx=s*.1105;c=np.c_[cx+np.cos(a)*(.006+.006*np.sin(t*2.4)),hy-.29-.062*t,hz-.008+np.sin(a)*(.006+.006*np.sin(t*2.4))];parts.append(tube(c,.0085*np.sqrt(np.maximum(.02,1-t**2.4)),8))
P,F=union(parts,.0032,2,.5);fin('tail',P,F,500,lambda y:np.clip((1.62-y)/.2*.5,0,1),1.1,.02,False)
# mí mắt: mặt tròn xoay quanh trục ngang nên khép mở không xuyên lòng mắt
ay,az=1.734,-.1997+.0076;lp=[];lF=[];lW=[];lu=[]
for s in(1,-1):
    for up in(1,0):
        b=len(lp);n,m=16,9
        for i in range(m+1):
            for j in range(n+1):
                u=-1+2*j/n;x=.0197*np.sin(u*np.pi/2);r=.0234*max(.0,1-(x/.0205)**2)**.5+(.0009 if i==1 else .0005 if i==0 else 0);e=(-.0 if i==0 else (i-1)/(m-1))*1.5;e=(e-.02) if up else -(e-.02);lp.append([s*.0365+x,ay+np.sin(e)*r,az-np.cos(e)*r*(.985 if i==0 else 1)]);lW.append(15 if up else 16);lu.append(1 if i<2 else 0)
        for i in range(m):
            for j in range(n):f=[b+i*(n+1)+j,b+i*(n+1)+j+1,b+(i+1)*(n+1)+j+1,b+(i+1)*(n+1)+j];lF.append(f[::-1] if up else f)
W=np.zeros((len(lp),28));W[np.arange(len(lp)),lW]=1;put('lid',P=np.array(lp),F=lF,W=W,a=np.ones(len(lp)),u=np.array(lu,float))
# gom chỉ số khớp phụ về 15..27
mp={12:12,23:19,24:20,25:12,26:21,27:12,28:22,29:23,30:24,31:25,32:26,33:27}
def rem(W):
    R=np.zeros((len(W),28));R[:,:15]=W[:,:15]
    for k in range(15,W.shape[1]):
        if W[:,k].any():R[:,mp[k]]+=W[:,k]
    return R
_m=A2['mouth'];_P=np.array(_m['P']);_u=_m['u'];_F=[]
for f in _m['F']:
    a,b,c=_P[f[0]],_P[f[1]],_P[f[2]];n=np.cross(b-a,c-a)
    if len(f)==4:n=n+np.cross(c-a,_P[f[3]]-a)
    if _u[f[0]]==1:
        i0=f[0]//6*6;ring=[k//6 for k in f];ct=np.mean([_P[r*6:r*6+6].mean(0) for r in ring],0);s_=n@(_P[f].mean(0)-ct)
    else:s_=-n[2]
    _F.append(f if s_>=0 else f[::-1])
_m['F']=_F
for n in('head','mouth','hand'):o=A2[n];OUT[n]=dict(o,W=rem(o['W']))
OUT['top']=A1['top'];OUT['pan']=A1['pan']
J=A2['J'];JX=[[0,ay,az],[0,ay,az],[0,ay,-.21],[0,1.774,-.2],J[23],J[24],J[26],J[28],J[29],J[30],J[31],J[32],J[33]]
# bảng độ lệch bề mặt áo mới so với khung cũ, để túi, nẹp, cổ áo ôm sát
TO=np.array([[.93,-.02,.13,.1],[.868,-.02,.17,.131],[.884,-.02,.184,.143],[.94,-.021,.184,.142],[1.05,-.022,.174,.132],[1.18,-.035,.17,.126],[1.32,-.05,.182,.129],[1.405,-.063,.184,.121],[1.462,-.074,.158,.104],[1.502,-.081,.112,.086],[1.532,-.086,.074,.068],[1.562,-.09,.066,.063]])
def tor(y):
    k=3
    while k<len(TO)-2 and TO[k+1][0]<y:k+=1
    if y<TO[3][0]:k=2
    a,b=TO[k],TO[k+1];u=np.clip((y-a[0])/(b[0]-a[0]),0,1);return a[1:]*(1-u)+b[1:]*u
T=A1['top'];keep=T['W'][:,2:6].sum(1)<.5;tr=BVHTree.FromPolygons([Vc(p) for p in T['P']],[f for f in T['F'] if all(keep[i] for i in f)]);NA,NY=48,57;D=np.zeros((NY,NA))
for i in range(NY):
    y=.855+i*.0125;cz,rx,rz=tor(y)
    for j in range(NA):
        a=2*np.pi*j/NA;d=np.array([np.sin(a)*rx,0,-np.cos(a)*rz]);l=np.linalg.norm(d);d/=l;h=tr.ray_cast(Vc([0,y,cz])+Vc(d)*.4,Vc(-d),.4)
        D[i,j]=np.nan if h[0] is None else (lambda v:v if abs(v)<.03 else np.sign(v)*.012)(.4-h[3]-l)
for j in range(NA):
    c=D[:,j];k=np.where(~np.isnan(c))[0];k=k[(k>=3)];D[:,j]=np.interp(np.arange(NY),k,c[k])
import scipy.ndimage as nd;D=nd.gaussian_filter(D,(.7,.7),mode=('nearest','wrap'));print('lệch',D.min(),D.max(),D[40:].round(3).max())
b6=lambda a:base64.b64encode(a.tobytes()).decode();R={'J':np.round(JX,5).tolist(),'D':b6(np.clip(np.round(D*4000),-127,127).astype('i1')),'g':{}}
# tham số dọc cánh tay cho sọc vải
fd=MA[13,:3,3]-MA[3,:3,3];ua=MA[3,:3,3]-MA[2,:3,3]
tot=0
for n,o in OUT.items():
    if n in('J','ax'):continue
    P=np.array(o['P']);W=np.array(o['W']);F=[t for f in o['F'] for t in([[f[0],f[1],f[2]]] if len(f)==3 else [[f[0],f[1],f[2]],[f[0],f[2],f[3]]])]
    si=np.argsort(-W,1)[:,:4];sw=np.take_along_axis(W,si,1);sw/=sw.sum(1)[:,None];w8=np.round(sw*255).astype(int);w8[:,0]+=255-w8.sum(1)
    e=dict(n=len(P),p=b6(np.round(P*20000).astype('<i2')) if np.abs(P*20000).max()<32767 else b6(np.round((P-[0,1,0])*20000).astype('<i2')),i=b6(np.array(F).astype('<u2')),s=b6(si.astype('u1')),w=b6(w8.astype('u1')),a=b6(np.round(np.clip(o['a'],0,1)*255).astype('u1')))
    e['y']=0 if np.abs(P*20000).max()<32767 else 1
    if n=='top':
        X=skin(P,W);s=np.where(P[:,0]>0,1,-1)[:,None];X=X*np.c_[s,s*0+1,s*0+1];t1=(X-MA[2,:3,3])@ua/(ua@ua);t2=(X-MA[3,:3,3])@fd/(fd@fd);t=np.where(t2>0,1+t2,np.minimum(t1,1));e['u']=b6(np.round(np.clip(t,-1,3)*5000).astype('<i2'));e['m']=b6(np.round(W[:,2:6].sum(1)*255).astype('u1'))
    if n in('mouth','lid','head'):e['u']=b6(np.array(o['u']).astype('u1'))
    if n in('top','pan'):e['r']=b6(np.round(np.array(o['n'])*2).astype('u1'))
    R['g'][n]=e;tot+=len(P)
s=json.dumps(R,separators=(',',':'));open(MDL+'/man.json','w').write(s);pickle.dump(OUT,open('fig4.pkl','wb'));print(len(s),tot)
