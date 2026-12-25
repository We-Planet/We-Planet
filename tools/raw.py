"""Đọc hình khối nhân vật đang dùng trong trò chơi (xuất từ personG) để làm mượt trong Blender"""
import json,base64,numpy as np,os
MDL=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../mdl')
D_={x['n']:x for x in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../raw/dump.json')))}
def lay(n):
    x=D_[n];f=lambda k,t:np.frombuffer(base64.b64decode(x[k]),t);return dict(P=f('p','<f4').reshape(-1,3).astype(float),C=f('c','<f4').reshape(-1,3),si=f('si','<u2').reshape(-1,4),sw=f('sw','<f4').reshape(-1,4),I=f('i','<u4').reshape(-1,3).astype(int))
def weld(P,I):
    k=np.round(P*2e4).astype(int);u,ix,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();J=inv[I];ok=(J[:,0]!=J[:,1])&(J[:,1]!=J[:,2])&(J[:,0]!=J[:,2]);return P[ix],J[ok],ix
def comps(P,I):
    """tách theo thứ tự thêm vào (không hàn các mảnh khác nhau)"""
    import scipy.sparse as sp;from scipy.sparse.csgraph import connected_components as cc
    n=len(P);a=np.concatenate([I[:,[0,1]],I[:,[1,2]]]);m=sp.csr_matrix((np.ones(len(a)),(a[:,0],a[:,1])),(n,n));k,l=cc(m,False);O=[]
    for c in dict.fromkeys(l[I[:,0]]):
        f=I[l[I[:,0]]==c];ids=np.unique(f);mp=-np.ones(n,int);mp[ids]=np.arange(len(ids));O.append((ids,P[ids],mp[f]))
    return O
