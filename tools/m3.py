from moc import *
from raw import MDL
CL=dict(i1=('77_02',.4,7.6,.8),i2=('40_10',.3,8,0),i3=('40_10',17,26,0),i4=('40_10',38,50.5,0),i5=('111_28',1.5,15.5,0),i6=('40_11',2,14,0),i7=('40_11',24,36,0),
 wv=('113_27',.05,2.7,0),sh=('113_16',.3,4.6,0),st=('111_32',0,6.2,0),la=('79_70',.7,6.2,0),bo=('113_02',.3,4.2,0),
 t1=('18_08',7.2,12.2,0),t2=('18_08',12.2,17.2,0),t3=('19_08',1,6.5,0),t4=('19_08',6.5,12,0),t5=('19_08',11.8,17.2,0),t6=('13_27',11,17,0))
C={};R={}
for k,(n,a,b,l) in CL.items():
    if n not in R:R[n]=retarget(n)[:2]
    O,hp=R[n];C[k]=pack(O,hp,a,b,loop=l,sm=2)
os.makedirs(MDL,exist_ok=True)
json.dump(C,open('moc0.json','w'),separators=(',',':'));print(os.path.getsize('moc0.json'),{k:c['n'] for k,c in C.items()})
