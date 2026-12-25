import numpy as np
def nb(F,n):
    import scipy.sparse as sp
    a=[];b=[]
    for f in F:
        for x,y in zip(f,f[1:]+f[:1]):a+=[x,y];b+=[y,x]
    M=sp.csr_matrix((np.ones(len(a)),(a,b)),(n,n));M.data[:]=1;d=np.asarray(M.sum(1)).ravel();return sp.diags(1/np.maximum(d,1))@M
def smooth(P,F,k,it,m=None):
    M=nb(F,len(P));P=P.copy()
    for i in range(it):
        d=(M@P-P)*k;P+=d if m is None else d*m[:,None]
    return P
