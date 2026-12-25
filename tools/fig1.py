"""áo và quần"""
from fig import *
reset();t0=time.time();L=lay('0c');CM=comps(L['P'],L['I']);Wd=dense(L['si'],L['sw'])
fa=lambda i:(CM[i][1],CM[i][2])
# --- thân áo liền tay, dựng ở dáng buông tay
A=[]
for i in(0,2,10):
    ids,P,F=CM[i];P=P.copy();m_=32 if i==0 else 16;R_=P.reshape(-1,m_,3)
    if i==0:
        for k in range(13):R_[k]=R_[13]-[0,(13-k)*.004,0]
    else:
        for k in range(32,37):R_[k]=R_[31]+(R_[31].mean(0)-R_[28].mean(0))*(k-31)*.4
    A.append((skin(P,Wd[ids]),F))
P,F=union(A,.0075,3,.5);print(len(P),time.time()-t0)
J=MA[:,:3,3];x=np.abs(P[:,0])
# vuốt kỹ vùng vai, nách
from cloth_util import smooth
arm=np.array([J[2],J[3],J[13]]);dv=np.linalg.norm(P*[1,1,1]-np.where(P[:,:1]>0,J[2],J[4]),axis=1);m=1-ss(.05,.16,dv);P=smooth(P,F,.6,14,m);P=smooth(P,F,.5,3)
N=nrm(P,F);q=np.arctan2(P[:,0],-(P[:,2]+.03))
def seg(P,a,b):d=b-a;return ((P-a)@d)/(d@d)
sd=np.where(P[:,0]>0,1,-1)[:,None];Pr=P*np.c_[sd,np.ones_like(sd),np.ones_like(sd)];Jr=MA[:,:3,3]
tu=seg(Pr,Jr[2],Jr[3]);tf=seg(Pr,Jr[3],Jr[13]);isarm=ss(.02,.2,(Pr[:,0]-.17)+0*tu)*(Pr[:,1]<1.5)
el=np.exp(-((tu-1)/.28)**2)*isarm;wr=np.exp(-((tf-.86)/.16)**2)*isarm;wa=np.exp(-((P[:,1]-.965)/.03)**2)*(1-isarm)
dF=np.linalg.norm(Jr[13]-Jr[3]);ph=tu*Jr[2][1]
aA=np.arctan2(N[:,0]*sd[:,0],N[:,2]);nz=lambda a,b:.5+.5*np.sin(a*2.1+b)*np.sin(a*3.7+1.3*b+.5)
fold=.0036*el*np.sin(tu*17+1.1*np.sin(aA+2))*nz(aA,.4)*(.35+.65*ss(.4,-.7,N[:,2]))+.002*wr*np.sin(tf*30+1.6*np.sin(aA))*nz(aA,2.1)+.0024*wa*np.sin(P[:,1]*95+2.6*np.sin(q*2+.7))*nz(q,1.)+.0026*(1-isarm)*ss(1.4,1.25,P[:,1])*ss(.98,1.1,P[:,1])*np.sin(q*4+P[:,1]*11)*ss(.5,1.1,np.abs(np.abs(q)-1.5))+(1-isarm)*.007*ss(.99,.9,P[:,1])
P=P+N*fold[:,None]
q_=.09*ss(1.505,1.525,P[:,1])*(1-isarm);P[:,0]*=1+q_;P[:,2]=-.086+(P[:,2]+.086)*(1+q_)
fd=(Jr[13]-Jr[3])/dF
cut=[((0,.872,0),(0,-1,0),lambda c:abs(c[0])<.27 and c[1]<.98),((0,1.553,-.09),(0,1,-.18),lambda c:abs(c[0])<.12 and c[1]>1.48)]
for s in(1,-1):f=fd*[s,1,1];p=Jr[13]*[s,1,1]-f*.012;cut.append((p,f,lambda c,s=s,p=p:c[0]*s>.27 and abs((np.array(c)-p)@fd*0+1) and (np.linalg.norm(np.array(c)-p)<.12)))
P,F=bis(P,F,cut);P,F=deci(P,F,2050);P,F,inn=hem(P,F,.011,.028)
B={1:((0,1.0,-.03),(0,1.52,-.08)),0:((0,.86,-.02),(0,1.0,-.03))}
for s,(a,b,c) in((1,(2,3,13)),(-1,(4,5,14))):B[a]=(Jr[2]*[s,1,1]+[s*.0,0,0],Jr[3]*[s,1,1]);B[b]=(Jr[3]*[s,1,1],Jr[13]*[s,1,1]+fd*[s,1,1]*.02)
W=heat(P,F,B)
# thân dưới: uốn mềm quanh thắt lưng, vạt áo theo đùi khi ngồi
y=P[:,1];x=P[:,0];fr_=1-ss(.2,.225,np.abs(x))*1.;W[:,2:6]*=(1-fr_*(1-ss(1.12,1.25,y)))[:,None];ar=W[:,2:6].sum(1);k0=1-ss(.93,1.1,y);tor=1-ar;W2=np.zeros_like(W);W2[:,2:6]=W[:,2:6];W2[:,0]=tor*k0;W2[:,1]=tor*(1-k0)
th=.5*np.clip((.97-y)/.1,0,1)*np.minimum(1,np.abs(x)/.11)*(ar<.3)*tor
for s,b in((1,6),(-1,8)):
    k=th*(x*s>.02);W2[:,b]+=k;W2[:,0]-=k
W2=np.clip(W2,0,1);W2/=W2.sum(1)[:,None];W=W2
R=skin(P,W,inv=True)
Pr=P*np.c_[np.where(x>0,1,-1),np.ones(len(P)),np.ones(len(P))];tl=np.where(ar>.5,np.clip(np.where(seg(Pr,Jr[3],Jr[13])>0,.5+.5*seg(Pr,Jr[3],Jr[13]),.5*np.clip(seg(Pr,Jr[2],Jr[3]),0,1)),0,1),-1)
o=ao(P,F);put('top',P=R,F=F,W=W,a=o,u=np.where(tl>=0,2+tl,y),n=inn)
# --- quần
A=[fa(3),fa(11),fa(18)]
P,F=union(A,.0085,3,.5);x,y,z=P.T
m=ss(.9,.86,y)*ss(.66,.76,y)*(1-ss(.03,.1,np.abs(x)));P=smooth(P,F,.6,16,m);P=smooth(P,F,.5,3);N=nrm(P,F);x,y,z=P.T
an=np.arctan2(N[:,0],N[:,2]);kn=np.exp(-((y-.52)/.05)**2);ak=np.exp(-((y-.185)/.045)**2);cr=np.exp(-((y-.85)/.035)**2)*ss(-.2,.6,-N[:,2])*ss(.02,.06,np.abs(x))
nz=lambda a,b:.5+.5*np.sin(a*2+b)*np.sin(a*3+1.7*b)
P=P+N*(.0034*kn*np.sin(y*62+1.8*np.sin(an+.6))*nz(an,.6)*(.4+.6*ss(-.3,.5,N[:,2]))+.0042*ak*np.sin(y*64+2.2*np.sin(an+1.))*nz(an,1.4+np.sign(x))+.003*cr*np.sin(y*70+np.abs(x)*45))[:,None]
w_=ss(.8,.885,P[:,1]);P[:,0]*=1-.075*w_;P[:,2]=-.02+(P[:,2]+.02)*(1-.07*w_)
P,F=bis(P,F,[((0,.098,0),(0,-1,0),lambda c:c[1]<.2),((0,.99,0),(0,1,0),lambda c:c[1]>.9)]);P,F=deci(P,F,1500);P,F,inn=hem(P,F,.009,.022)
B={0:((0,.93,-.02),(0,1.02,-.02))}
for s,(a,b,c) in((1,(6,7,10)),(-1,(8,9,11))):B[a]=(PJ[6]*[s,1,1],PJ[7]*[s,1,1]);B[b]=(PJ[7]*[s,1,1],np.array([s*.215,.09,-.03]))
W=heat(P,F,B);o=ao(P,F);put('pan',P=P,F=F,W=W,a=o,u=P[:,1],n=inn)
import pickle;pickle.dump(OUT,open('fig1.pkl','wb'));print(time.time()-t0)
