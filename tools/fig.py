"""Làm mượt nhân vật đang có: hợp khối, vuốt chỗ nối, cân trọng số khớp bằng Blender. Giữ nguyên tỉ lệ, kiểu dáng, màu."""
import sys,time;sys.path.insert(0,'.')
from raw import *
from ren import *
import bpy,bmesh
from mathutils.bvhtree import BVHTree
from mathutils import Vector as Vc
PJ=np.array([[0,.93,-.02],[0,1,0],[.182,1.475,-.08],[.222,1.31,-.265],[-.182,1.475,-.08],[-.222,1.31,-.265],[.14,.88,-.03],[.18,.52,-.04],[-.14,.88,-.03],[-.18,.52,-.04],[.215,.17,-.03],[-.215,.17,-.03],[0,1.585,-.09],[.192,1.14,-.5],[-.192,1.14,-.5]],float)
PPR=[-1,0,1,2,1,4,0,6,0,8,7,9,1,3,5]
from pose import R3,ss
AR={2:(-.86,0,.34),4:(-.86,0,-.34),3:(.3,0,0),5:(.3,0,0)}
def fk(rot):
    M=[]
    for i,p in enumerate(PPR):
        L=np.eye(4);L[:3,:3]=R3(*rot.get(i,(0,0,0)),'ZXY' if i in(2,4) else 'YXZ' if i in(0,1) else 'XYZ');L[:3,3]=PJ[i]-(PJ[p] if p>=0 else 0);M.append(L if p<0 else M[p]@L)
    return np.array(M)
MA=fk(AR);RB=np.array([np.block([[np.eye(3),-PJ[i][:,None]],[np.zeros((1,3)),1]]) for i in range(15)]);SKM=MA@RB
def skin(P,Wt,M=SKM,inv=False):
    T=np.einsum('nb,bij->nij',Wt,M);H=np.c_[P,np.ones(len(P))]
    return np.linalg.solve(T,H[...,None])[:,:3,0] if inv else np.einsum('nij,nj->ni',T,H)[:,:3]
def dense(si,sw,n=15):
    W=np.zeros((len(si),n))
    for k in range(si.shape[1]):np.add.at(W,(np.arange(len(si)),si[:,k]),sw[:,k])
    return W/W.sum(1)[:,None]
def mk(name,P,F):
    me=bpy.data.meshes.new(name);me.from_pydata(toB(P).tolist(),[],[list(map(int,f)) for f in F]);me.update();me.shade_smooth();o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
def rd(o):
    dg=bpy.context.evaluated_depsgraph_get();me=o.evaluated_get(dg).to_mesh();n=len(me.vertices);a=np.zeros(n*3);me.vertices.foreach_get('co',a);a=a.reshape(-1,3);return np.stack([a[:,0],a[:,2],-a[:,1]],1),[list(p.vertices) for p in me.polygons]
def fill(P,F):
    b=bmesh.new();v=[b.verts.new(p) for p in P]
    for f in F:
        try:b.faces.new([v[i] for i in f])
        except ValueError:pass
    bmesh.ops.holes_fill(b,edges=[e for e in b.edges if e.is_boundary],sides=0);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.verts.index_update();R=np.array([x.co[:] for x in b.verts]),[[x.index for x in f.verts] for f in b.faces];b.free();return R
def union(parts,vox,it=4,k=.5):
    """hợp nhiều khối kín thành một mặt liền (Voxel Remesh), rồi vuốt mượt"""
    P=[];F=[];o=0
    for p,f in parts:
        p,f,_=weld(p,np.asarray(f)) if len(np.asarray(f[0]))==3 else (p,f,0);p,f=fill(p,[list(x) for x in f]);P.append(p);F+=[[i+o for i in x] for x in f];o+=len(p)
    ob=mk('u',np.concatenate(P),F);m=ob.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vox;m.adaptivity=0
    s=ob.modifiers.new('s','CORRECTIVE_SMOOTH') if 0 else ob.modifiers.new('s','SMOOTH');s.factor=k;s.iterations=it;R=rd(ob);bpy.data.objects.remove(ob);return R
def deci(P,F,n):
    o=mk('d',P,F);o.modifiers.new('t','TRIANGULATE');m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(P));R=rd(o);bpy.data.objects.remove(o);return R
def nrm(P,F):
    N=np.zeros_like(P);T=np.array([t for f in F for t in ([f[0],f[1],f[2]],)+(([f[0],f[2],f[3]],) if len(f)==4 else ())]);n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for k in range(3):np.add.at(N,T[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None]
def heat(P,F,bones):
    """trọng số khớp bằng Automatic Weights của Blender; bones: {chỉ số:(đầu,đuôi)}"""
    o=mk('h',P,F);a=bpy.data.armatures.new('a');ao=bpy.data.objects.new('a',a);bpy.context.scene.collection.objects.link(ao);bpy.context.view_layer.objects.active=ao;bpy.ops.object.mode_set(mode='EDIT')
    for k,(h,t) in bones.items():b=a.edit_bones.new('b%d'%k);b.head=Vc(toB([h])[0]);b.tail=Vc(toB([t])[0])
    bpy.ops.object.mode_set(mode='OBJECT');bpy.ops.object.select_all(action='DESELECT');o.select_set(True);ao.select_set(True);bpy.context.view_layer.objects.active=ao;bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    W=np.zeros((len(P),15));g={x.index:int(x.name[1:]) for x in o.vertex_groups}
    for v in o.data.vertices:
        for e in v.groups:W[v.index,g[e.group]]=e.weight
    bpy.data.objects.remove(o);bpy.data.objects.remove(ao);s=W.sum(1);print('  heat trống',(s<1e-4).sum());W[s<1e-4,list(bones)[0]]=1;return W/W.sum(1)[:,None]
def knn(Q,P,k=6):
    from scipy.spatial import cKDTree;d,i=cKDTree(P).query(Q,k);w=1/np.maximum(d,1e-5)**2;return i,w/w.sum(1)[:,None]
def bis(P,F,cuts):
    b=bmesh.new();vs=[b.verts.new(p) for p in P]
    for f in F:
        try:b.faces.new([vs[i] for i in f])
        except ValueError:pass
    for co,no,reg in cuts:
        co,no=np.array(co),np.array(no,float);no/=np.linalg.norm(no);g=[x for x in list(b.verts)+list(b.edges)+list(b.faces) if all(reg(v.co) for v in ([x] if isinstance(x,bmesh.types.BMVert) else x.verts))]
        bmesh.ops.bisect_plane(b,geom=g,dist=1e-5,plane_co=co,plane_no=no);bmesh.ops.delete(b,geom=[v for v in b.verts if reg(v.co) and (np.array(v.co)-co)@no>1e-4],context='VERTS')
    b.verts.index_update();R=np.array([v.co[:] for v in b.verts]),[[v.index for v in f.verts] for f in b.faces];b.free();return R
def rims(F):
    E={(a,b) for f in F for a,b in zip(f,f[1:]+f[:1])};nx={b:a for a,b in E if (b,a) not in E};L=[]
    while nx:
        s=next(iter(nx));l=[s];c=nx.pop(s)
        while c!=s and c in nx:l.append(c);c=nx.pop(c)
        if len(l)>6:L.append(l)
    return L
def hem(P,F,t,d):
    """gập mép vào trong để thấy độ dày; trả về thêm cờ mặt trong"""
    P0=P;N=nrm(P,F);P=list(P);F=[list(f) for f in F];fl=[0]*len(P)
    for l in rims(F):
        c=P0[l].mean(0);S=set(l);ins=np.mean([P0[i] for f in F for i in f if any(q in S for q in f) and i not in S and i<len(P0)],0)-c;ins/=np.linalg.norm(ins);k=len(P);n=len(l)
        for s in(0,1):
            for i in l:P.append(P0[i]-N[i]*t*(.55 if s==0 else 1)-ins*(t*.35 if s==0 else 0)+ins*(d if s else 0));fl.append(1 if s else .5)
        for i in range(n):j=(i+1)%n;F+= [[l[i],l[j],k+j,k+i],[k+i,k+j,k+n+j,k+n+i]]
    return np.array(P),F,np.array(fl)
def ao(P,F,occ=None,n=40,dist=.25,seed=1):
    """độ che khuất ánh sáng tại từng đỉnh"""
    N=nrm(P,F);t=BVHTree.FromPolygons([Vc(p) for p in P],[list(map(int,f)) for f in F]);ts=[t]
    for q,g in(occ or []):ts.append(BVHTree.FromPolygons([Vc(p) for p in q],[list(map(int,f)) for f in g]))
    r=np.random.default_rng(seed);D=r.normal(size=(n,3));D/=np.linalg.norm(D,axis=1)[:,None];O=np.zeros(len(P))
    for i in range(len(P)):
        a=0;b=0;p=Vc(P[i]+N[i]*.0015)
        for d in D:
            if d@N[i]<0:d=-d
            w=d@N[i];b+=w
            for tr in ts:
                h=tr.ray_cast(p,Vc(d),dist)
                if h[0] is not None:a+=w*(1-h[3]/dist)**.6;break
        O[i]=1-a/b
    return O
OUT={}
def put(nm_,**k):OUT[nm_]=k;print(nm_,{a:len(b) for a,b in k.items()})
