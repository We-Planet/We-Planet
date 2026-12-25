"""Tinh chỉnh đoạn chuyển động cho vóc dáng nhân vật: bớt cúi gập, tay không lọt vào đầu hay thân"""
import json,base64,numpy as np
from scipy.spatial.transform import Rotation as Ro, Slerp
from scipy.ndimage import gaussian_filter1d as gf
from raw import *
from fig import PJ,PPR
MOJ=[0,1,12,2,3,13,4,5,14];j=json.load(open('moc0.json'));TIP=np.array([-.03,-.17,-.235]);TIP/=np.linalg.norm(TIP)
CP=[(0,.0),(1,.06),(1,.11)]
def fk(Q):
    """Q: n×9×4 -> vị trí, xoay từng khớp"""
    n=len(Q);R={};X={}
    for i in(0,1,12,2,3,13,4,5,14):
        p=PPR[i];L=Ro.from_quat(Q[:,MOJ.index(i)])
        if p<0:R[i]=L;X[i]=np.tile(PJ[0],(n,1))
        else:R[i]=R[p]*L;X[i]=X[p]+R[p].apply(PJ[i]-PJ[p])
    return R,X
def dep(R,X,h,s,at,face):
    """độ lọt vào đầu/thân của ba điểm trên bàn tay"""
    d=np.full(len(X[0]),0.);t=TIP*[s,1,1]
    for u in(-.02,.05,.11,.15):
        P=X[h]+R[h].apply(t*u)
        c=X[12]+R[12].apply(np.array([0,.143*1.17,-.018])*1);q=R[12].inv().apply(P-c)/np.array([.112,.155,.128])/1.17*1.0;r=np.linalg.norm(q,axis=1);d=np.maximum(d,np.maximum(0,(1.09+(.05 if u>.1 else 0))-r)*.13)
        q=R[1].inv().apply(P-X[1])+PJ[1];y=q[:,1];ok=(y>.86)&(y<1.5);w=np.interp(y,[.9,1.05,1.2,1.4,1.5],[.186,.176,.172,.186,.12]);z=np.interp(y,[.9,1.05,1.2,1.4,1.5],[.144,.134,.128,.124,.09]);zc=np.interp(y,[.9,1.2,1.5],[-.02,-.035,-.08]);r=np.hypot(q[:,0]/(w+.022),(q[:,2]-zc)/(z+.022));d=np.maximum(d,np.where(ok,np.maximum(0,1-r)*.14,0))
    return d
for k,c in j.items():
    q=np.frombuffer(base64.b64decode(c['q']),'<i2').reshape(-1,9,4)/32767;q=q/np.linalg.norm(q,axis=2,keepdims=True);n=len(q);Q=q.copy()
    lim={0:(6 if k[0]=='i' else 99),1:(9 if k[0]=='i' else 99),2:(24 if k[0]=='i' else 99)}
    for b,m in lim.items():
        r=Ro.from_quat(Q[:,b]);v=r.as_rotvec();p=np.degrees(v[:,0]);p=np.where(p<-m,-m+(p+m)*.3,p);v[:,0]=np.radians(gf(p,1.2,mode='wrap' if c['l'] else 'nearest'));Q[:,b]=Ro.from_rotvec(v).as_quat()
    R,X=fk(Q);b0=max(dep(R,X,13,1,0,0).max(),dep(R,X,14,-1,0,0).max())
    for s,ju,jf,h in((1,3,4,13),(-1,6,7,14)):
        # thử nới khuỷu và dang vai từng chút tới khi tay nằm ngoài
        amt=np.zeros(n);
        for it in range(24):
            Z=Q.copy();Z[:,jf]=(Ro.from_quat(Q[:,jf])*Ro.from_rotvec(np.c_[-amt*.9,0*amt,0*amt])).as_quat();Z[:,ju]=(Ro.from_rotvec(np.c_[amt*.25,0*amt,s*amt*.45])*Ro.from_quat(Q[:,ju])).as_quat()
            R,X=fk(Z);d=dep(R,X,h,s,0,0)
            if d.max()<.004:break
            amt=np.maximum(amt,gf(np.maximum(amt,amt+d*2.2),2.5,mode='wrap' if c['l'] else 'nearest'))
        Q=Z
    R,X=fk(Q);b1=max(dep(R,X,13,1,0,0).max(),dep(R,X,14,-1,0,0).max());print(k,'lọt trước %.3f sau %.3f'%(b0,b1))
    for f in range(1,n):Q[f]*=np.sign((Q[f]*Q[f-1]).sum(1,keepdims=True))+0
    c['q']=base64.b64encode(np.round(Q*32767).astype('<i2').tobytes()).decode()
json.dump(j,open(MDL+'/moc.json','w'),separators=(',',':'))
