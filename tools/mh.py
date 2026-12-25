"""Đọc lưới người CC0 của MakeHuman và các biến dạng, trả về numpy. Đơn vị gốc dm, mặt hướng +z."""
import numpy as np, json, os, functools
D=os.environ.get('MH_DATA') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/makehuman/makehuman/data')
def _obj():
    V=[];G={};g=''
    for l in open(D+'/3dobjs/base.obj'):
        if l[:2]=='v ':V.append([float(x) for x in l.split()[1:4]])
        elif l[:2]=='g ':g=l[2:].strip()
        elif l[:2]=='f ':G.setdefault(g,[]).append([int(t.split('/')[0])-1 for t in l.split()[1:]])
    return np.array(V),G
V0,G=_obj();NV=len(V0)
W=json.load(open(D+'/rigs/default_weights.mhw'))['weights']
@functools.lru_cache(None)
def T(n):
    A=np.zeros((NV,3))
    for l in open(D+'/targets/'+n+'.target'):
        if l[0]=='#' or not l.strip():continue
        a=l.split();A[int(a[0])]+=[float(x) for x in a[1:4]]
    return A
def lr(n,k):
    """'eyes/@-eye-scale' -> cả hai bên"""
    if '@' in n:return sum(T(n.replace('@',s)) for s in 'lr')*k
    return T(n)*k
def pm(n,k):
    """tên không đuôi, k>0 là -incr/-up/-out/-forward, k<0 là chiều ngược lại"""
    for a,b in(('incr','decr'),('up','down'),('out','in'),('forward','backward'),('convex','concave')):
        for sep in'-':
            f=(n.replace('@','l'))+sep+(a if k>0 else b)
            if os.path.exists(D+'/targets/'+f+'.target'):return lr(n+sep+(a if k>0 else b),abs(k))
    raise KeyError(n)
def macro(g=0.,race=(1/3,1/3,1/3),old=0.,mus=.5,wt=.5,cup=None):
    """g:0 nữ 1 nam; old 0..1; mus,wt 0..1"""
    A=np.zeros((NV,3));R=('caucasian','asian','african')
    def ax(v,lo,hi):return ((lo,max(0,1-2*v)),('average'+hi[3:],1-abs(2*v-1)),(hi,max(0,2*v-1)))
    for s,gw in(('female',1-g),('male',g)):
        if gw<=0:continue
        for a,aw in(('young',1-old),('old',old)):
            if aw<=0:continue
            for r,rw in zip(R,race):
                if rw>0:A+=T(f'macrodetails/{r}-{s}-{a}')*gw*aw*rw
            for m,mw in(('minmuscle',max(0,1-2*mus)),('averagemuscle',1-abs(2*mus-1)),('maxmuscle',max(0,2*mus-1))):
                for w,ww in(('minweight',max(0,1-2*wt)),('averageweight',1-abs(2*wt-1)),('maxweight',max(0,2*wt-1))):
                    if mw*ww>0:A+=T(f'macrodetails/universal-{s}-{a}-{m}-{w}')*gw*aw*mw*ww
    return A
def grp(*names):
    out=[]
    for n in names:out+=G[n]
    return out
def J(V,n):
    ids=np.unique(np.concatenate([np.array(f) for f in G['joint-'+n]]));return V[ids].mean(0)
def wt(prefixes):
    w=np.zeros(NV)
    for b,L in W.items():
        if any(b.startswith(p) for p in prefixes):
            for i,x in L:w[int(i)]+=x
    return w
