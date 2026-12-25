"""Chuyển chuyển động ghi từ người thật (CMU, BVH) sang bộ xương của trò chơi, tính bằng Blender."""
import bpy,sys,os,numpy as np,json
from pose import PJ as PJ0,PPR,R3
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../moc/')
PJ=PJ0.copy();PJ[6][0]=.14;PJ[7][0]=.18;PJ[8][0]=-.14;PJ[9][0]=-.18;PJ[10][0]=.215;PJ[11][0]=-.215
FL=np.diag([-1.,1,-1])            # mocap nhìn +z, trò chơi nhìn -z
def load(name,step=1):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try:bpy.ops.import_anim.bvh(filepath=D+name+'.bvh',axis_forward='-Z',axis_up='Y',rotate_mode='NATIVE',update_scene_fps=False,update_scene_duration=True)
    except AttributeError:
        import addon_utils;addon_utils.enable('io_anim_bvh');bpy.ops.import_anim.bvh(filepath=D+name+'.bvh',axis_forward='-Z',axis_up='Y',rotate_mode='NATIVE',update_scene_fps=False,update_scene_duration=True)
    o=bpy.context.object;sc=bpy.context.scene;n=sc.frame_end;B={}
    names=[b.name for b in o.pose.bones];fr=list(range(1,n+1,step))
    if fr[0]!=1:fr=[1]+fr
    H={k:np.zeros((len(fr),4,4)) for k in names}
    for q,f in enumerate(fr):
        sc.frame_set(f)
        for b in o.pose.bones:H[b.name][q]=np.array(o.matrix_world@b.matrix)
    return names,H
C=np.array([[1.,0,0],[0,0,1],[0,-1,0]])   # Blender z lên -> y lên
def parse(name,step=1):
    """đọc BVH trực tiếp (nhanh) -> ma trận quay và vị trí toàn cục; dùng để đối chiếu với Blender"""
    L=open(D+name+'.bvh').read().split('\n');st=[];J=[];i=0
    while 'MOTION' not in L[i]:
        t=L[i].split()
        if t:
            if t[0] in('ROOT','JOINT'):J.append(dict(n=t[1],p=st[-1] if st else -1,o=None,c=[]));cur=len(J)-1
            elif t[0]=='End':cur=-9
            elif t[0]=='{':st.append(cur)
            elif t[0]=='}':st.pop()
            elif t[0]=='OFFSET' and st[-1]>=0:J[st[-1]]['o']=np.array(list(map(float,t[1:4])))
            elif t[0]=='CHANNELS':J[st[-1]]['c']=t[2:]
        i+=1
    n=int(L[i+1].split()[1]);M=np.array([list(map(float,l.split())) for l in L[i+3:i+3+n] if l.strip()]);idx=[0]+list(range(1,len(M),step));M=M[idx];R={};P={};k=0
    ax={'Xrotation':0,'Yrotation':1,'Zrotation':2}
    for j,b in enumerate(J):
        r=np.tile(np.eye(3),(len(M),1,1));t=np.tile(b['o'],(len(M),1))
        for c in b['c']:
            v=M[:,k];k+=1
            if c in ax:
                a=np.radians(v);m=np.tile(np.eye(3),(len(M),1,1));p=[(1,2),(2,0),(0,1)][ax[c]];m[:,p[0],p[0]]=np.cos(a);m[:,p[1],p[1]]=np.cos(a);m[:,p[0],p[1]]=-np.sin(a);m[:,p[1],p[0]]=np.sin(a);r=r@m
            else:t[:,'XYZ'.index(c[0])]=v if b['p']<0 else t[:,'XYZ'.index(c[0])]
        if b['p']<0:R[j]=r;P[j]=t
        else:R[j]=R[b['p']]@r;P[j]=P[b['p']]+np.einsum('nij,nj->ni',R[b['p']],t)
    return {b['n']:R[j] for j,b in enumerate(J)},{b['n']:P[j] for j,b in enumerate(J)}
nm=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def bas(d,n):
    e=nm(d);m=nm(n-e*(n*e).sum(-1,keepdims=True));return np.stack([e,m,np.cross(e,m)],-1)
def q_(R):
    from scipy.spatial.transform import Rotation as S;return S.from_matrix(R)
def retarget(name,step=8,cut=None,face=True):
    """-> dict bone -> (n,3,3) quay cục bộ theo khung trò chơi; hip: dịch chuyển"""
    R,P=parse(name,step);G=lambda k:FL@(R[k][1:]@np.linalg.inv(R[k][0]))@FL;p=lambda k:P[k][1:]@FL
    n=len(R['Hips'])-1;s=(1.0525-.17)/((P['LeftUpLeg'][0]-P['LeftFoot'][0])[1]) *1.0
    hip=G('Hips');ch=G('Spine1');hd=G('Head')
    if face:
        f=ch@np.array([0,0,-1.]);y=np.unwrap(np.arctan2(-f[:,0],-f[:,2]));k=max(3,int(len(y)*(.0 if n<60 else .15))|1);k=min(k,n if n%2 else n-1)
        ys=np.convolve(np.pad(y,k//2,'edge'),np.ones(k)/k,'valid') if n>=60 else np.full(n,y.mean());c,t=np.cos(-ys),np.sin(-ys);Y=np.zeros((n,3,3));Y[:,0,0]=c;Y[:,0,2]=t;Y[:,1,1]=1;Y[:,2,0]=-t;Y[:,2,2]=c
    else:Y=np.tile(np.eye(3),(n,1,1));ys=np.zeros(n)
    O={};W={}
    W[0]=Y@hip;_p=np.median(np.arctan2(W[0][:,2,1],W[0][:,1,1]));W[0]=W[0]@R3(-_p,0,0);W[1]=Y@ch@R3(.105,0,0);W[12]=Y@hd
    O[0]=W[0];O[1]=np.linalg.inv(W[0])@W[1];O[12]=np.linalg.inv(W[1])@W[12]
    X=np.array([1.,0,0])
    for a,b,h,sd,q in((2,3,13,'Right',1),(4,5,14,'Left',-1)):
        A_=G(sd+'Arm');Fm=G(sd+'ForeArm');Hn=G(sd+'Hand')
        # trong khung ngực
        CI=np.linalg.inv(W[1])@Y;du=CI@(p(sd+'ForeArm')-p(sd+'Arm'))[...,None];df=CI@(p(sd+'Hand')-p(sd+'ForeArm'))[...,None]
        nn=CI@A_@np.array([0,q*1.,0])            # trục bản lề khuỷu
        U=PJ[b]-PJ[a];F=PJ[h]-PJ[b];uM=bas(U,X).T;fM=bas(F,X).T
        Q1=bas(du[...,0],nn)@uM;Q2=bas(df[...,0],nn)@fM;O[a]=Q1;O[b]=np.linalg.inv(Q1)@Q2
        d=nm(np.array([-.03,-.17,-.235])*[q,1,1]);ref=np.stack([np.array([0,0,1.])*1.0,np.cross(np.array([0,0,1.]),np.array([q*1.,0,0])),np.array([q*1.,0,0])],-1)
        r0=np.stack([X,np.cross(X,d),d],-1);sg=ref.copy()
        if q<0:sg=np.stack([np.array([0,0,-1.]),np.cross(np.array([0,0,-1.]),np.array([-1.,0,0])),np.array([-1.,0,0])],-1)
        HR=sg@r0.T;O[h]=np.linalg.inv(Q2)@(CI@Hn@HR)
    hp=(Y@(p('Hips')-p('Hips').mean(0))[...,None])[...,0]*s
    return O,hp,dict(R=R,P=P,s=s,Y=Y,ys=ys)

ORD=[0,1,12,2,3,13,4,5,14]
def pack(O,hp,a=0,b=None,fps=15,loop=0,src=15,sm=1):
    """cắt đoạn [a,b] giây, làm mượt, khép vòng nếu loop; trả về dict đã nén"""
    import base64;from scipy.spatial.transform import Rotation as S
    n=len(hp);i0=int(a*src);i1=min(n,int(b*src)+1) if b else n;m=i1-i0;Q=np.zeros((m,9,4))
    for k,j in enumerate(ORD):
        q=S.from_matrix(O[j][i0:i1]).as_quat()
        for i in range(1,m):
            if q[i]@q[i-1]<0:q[i]*=-1
        for _ in range(sm):
            r=q.copy();r[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4;q=r
        Q[:,k]=q/np.linalg.norm(q,axis=1)[:,None]
    H=hp[i0:i1]-hp[i0:i1].mean(0)
    if loop:
        L=int(loop*src)
        for i in range(L):
            u=(i+1)/(L+1);u=u*u*(3-2*u);x=Q[m-L+i];y=Q[i]*np.where((Q[i]*x).sum(1)<0,-1,1)[:,None];Q[i]=x*(1-u)+y*u;Q[i]/=np.linalg.norm(Q[i],axis=1)[:,None];H[i]=H[m-L+i]*(1-u)+H[i]*u
        Q=Q[:m-L];H=H[:m-L];m-=L
    b6=lambda x:base64.b64encode(np.clip(np.round(x),-32767,32767).astype('<i2').tobytes()).decode()
    return dict(n=int(m),f=src,l=int(bool(loop)),q=b6(Q*32767),h=b6(H*10000))
