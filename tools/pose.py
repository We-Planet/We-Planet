"""Khung xương của trò chơi, tư thế dựng hình (đứng thẳng, tay hơi dang) và ánh xạ thân người vào khung đó. Đơn vị m, mặt hướng -z."""
import numpy as np
from mh import *
PJ=np.array([[0,.93,-.02],[0,1,0],[.182,1.475,-.08],[.222,1.31,-.265],[-.182,1.475,-.08],[-.222,1.31,-.265],[.105,.88,-.03],[.145,.52,-.04],[-.105,.88,-.03],[-.145,.52,-.04],[.18,.17,-.03],[-.18,.17,-.03],[0,1.585,-.09],[.192,1.14,-.5],[-.192,1.14,-.5]],float)
PPR=[-1,0,1,2,1,4,0,6,0,8,7,9,1,3,5]
def R3(x,y,z,o='XYZ'):
    c,s=np.cos,np.sin
    X=np.array([[1,0,0],[0,c(x),-s(x)],[0,s(x),c(x)]]);Y=np.array([[c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]]);Z=np.array([[c(z),-s(z),0],[s(z),c(z),0],[0,0,1]])
    M=dict(X=X,Y=Y,Z=Z);return M[o[0]]@M[o[1]]@M[o[2]]
HS=1.17
AR={1:(.12,0,0),2:(-.9,0,.36),4:(-.9,0,-.36),3:(.34,0,0),5:(.34,0,0),12:(-.12,0,0),13:(.12,0,0),14:(.12,0,0)}
def fk(rot):
    M=[]
    for i,p in enumerate(PPR):
        o='ZXY' if i in(2,4) else 'YXZ' if i in(0,1) else 'XYZ'
        L=np.eye(4);L[:3,:3]=R3(*rot.get(i,(0,0,0)),o);L[:3,3]=PJ[i]-(PJ[p] if p>=0 else 0)
        if i==12:L[:3,:3]*=HS
        M.append(L if p<0 else M[p]@L)
    return M
MA=fk(AR);A=np.array([m[:3,3] for m in MA])
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def rotTo(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
KH=1.34
def toGame(V):return V*np.array([-.1,.1,-.1])
_w={}
def wg():
    if _w:return _w
    _w['head']=wt(['head','jaw','eye.','levator','oculi','orbic','oris','risor','special','tongue'])
    _w['neck']=wt(['neck'])
    for s,S in(('R',1),('L',-1)):
        _w['ua'+s]=wt([f'upperarm01.{s}',f'upperarm02.{s}']);_w['fa'+s]=wt([f'lowerarm01.{s}',f'lowerarm02.{s}'])
        _w['ha'+s]=sum(wt([f'{n}.{s}']) for n in('wrist','metacarpal1','metacarpal2','metacarpal3','metacarpal4'))+sum(wt([f'finger{a}-{b}.{s}']) for a in range(1,6) for b in(1,2,3))
        _w['th'+s]=wt([f'upperleg01.{s}',f'upperleg02.{s}']);_w['sh'+s]=wt([f'lowerleg01.{s}',f'lowerleg02.{s}'])
        _w['ft'+s]=wt([f'foot.{s}'])+sum(wt([f'toe{a}-{b}.{s}']) for a in range(1,6) for b in(1,2,3))
    _w['torso']=wt(['spine','clavicle','shoulder','breast','pelvis','root']);y=V0[:,1];_w['head']=np.where((sum(_w.values())<1e-6)&(y>6.2),1,_w['head']);n=sum(_w.values());_w['torso']=np.where(n<1e-6,1,_w['torso']);n=sum(_w.values());
    for q in _w:_w[q]=_w[q]/n
    return _w
def aff(P,s0,s1,a0,a1,r,twist=0):
    """đưa đoạn s0-s1 về a0-a1: dọc trục co giãn theo độ dài, ngang trục nhân r, xoắn quanh trục"""
    d=s1-s0;e=a1-a0;L=np.linalg.norm(d);M=np.linalg.norm(e);u=d/L;Q=rotTo(d,e);X=P-s0;ax=X@u;rad=X-ax[:,None]*u;Y=(rad*r+np.outer(ax*M/L,u))@Q.T
    if twist:
        n=e/M;c,s=np.cos(twist),np.sin(twist);Y=Y*c+np.cross(n,Y)*s+np.outer(Y@n,n)*(1-c)
    return Y+a0
def fit(V,g=0.,r=1.1,waist=1.):
    """V: đơn vị gốc -> tư thế dựng hình trong hệ trò chơi"""
    P=toGame(V);j=lambda n:toGame(J(V,n)[None])[0];w=wg();O=np.zeros_like(P)
    S=dict(neck=j('neck'),head=j('head'),hip=j('r-upper-leg'),sho=j('r-shoulder'))
    y=P[:,1];hy,sy,ny=S['hip'][1],S['sho'][1],S['neck'][1]
    # thân
    ky=[hy-.3,hy,sy,ny,ny+.2];gy=[A[6][1]-.3,A[6][1],A[2][1],A[12][1],A[12][1]+.2]
    t=ss(hy,sy,y);sx=(A[6][0]/S['hip'][0])*(1-t)+(A[2][0]/S['sho'][0])*t;sx=np.clip(sx,1.0,1.25)
    z0=np.interp(y,[hy,sy,ny],[S['hip'][2],S['sho'][2],S['neck'][2]]);z1=np.interp(y,[hy,sy,ny],[-.02,A[2][2]+.012,A[12][2]+.006])
    TT=np.stack([P[:,0]*sx,np.interp(y,ky,gy),(P[:,2]-z0)*1.1+z1],1)
    HD=(P-S['neck'])*KH+A[12]+np.array([0,-.052 if g<.5 else -.06,.004]);NK=(P-S['neck'])*np.array([1.12,1.12,1.12])+A[12]+[0,0,.004]
    O=TT*w['torso'][:,None]+HD*w['head'][:,None]+NK*w['neck'][:,None]
    for s,q,k in(('R',1,('r',2,3,13)),('L',-1,('l',4,5,14))):
        l,a,b,c=k;so,el,ha,h3=j(l+'-shoulder'),j(l+'-elbow'),j(l+'-hand'),j(l+'-hand-3');hp,kn,an=j(l+'-upper-leg'),j(l+'-knee'),j(l+'-ankle')
        fd=A[c]-A[b];hd=A[c]+fd/np.linalg.norm(fd)*np.linalg.norm(h3-ha)*1.1+np.array([-q*.004,0,-.006])
        O+=aff(P,so,el,A[a],A[b],r)*w['ua'+s][:,None]+aff(P,el,ha,A[b],A[c],r)*w['fa'+s][:,None]
        O+=aff(P,ha,h3,A[c],hd,1.16)*w['ha'+s][:,None]
        ank=np.array([A[10][0]*q+q*.006,.085,-.02])
        O+=aff(P,hp,kn,A[6]*[q,1,1],A[7]*[q,1,1],r)*w['th'+s][:,None]+aff(P,kn,an,A[7]*[q,1,1],ank,r)*w['sh'+s][:,None]+((P-an)*1.05+ank)*w['ft'+s][:,None]
    return O
