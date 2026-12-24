# 고블린 그림을 금빛으로 다시 칠해 황금 고블린(b_gold, w_gold, g_gold)을 art/foes.webp 아래에 붙인다.
# 실행: python3 tools/5-cut-foes.py art 다음에 python3 tools/13-gold-goblin.py
import json,colorsys,numpy as np
from PIL import Image
O=np.asarray(Image.open('art/foes.webp').convert('RGBA')).copy();J=json.load(open('art/foes.json'))
if 'b_gold' in J: # 다시 실행하면 전에 붙인 줄을 떼고 새로 붙인다
    O=O[:J['b_gold'][1]-1]
    for n in 'bwg':del J[n+'_gold']
GOLD=[(0,'#2a1206'),(.16,'#6e3a0c'),(.34,'#b8701a'),(.52,'#eca428'),(.7,'#ffd23f'),(.86,'#ffec8a'),(1,'#fffbe0')];RED=[(0,'#1c070c'),(.2,'#4e1020'),(.45,'#8e1c2c'),(.7,'#c8383a'),(1,'#f2a078')]
def ramp(L,R):
    k=[r[0] for r in R];C=np.array([[int(c[i:i+2],16) for i in(1,3,5)] for _,c in R],float);return np.dstack([np.interp(L,k,C[:,j]) for j in range(3)])
def gild(a,n):
    c=a[...,:3].astype(float)/255;mx,mn=c.max(2),c.min(2);r,g,b=c[...,0],c[...,1],c[...,2];s=np.where(mx>0,(mx-mn)/np.maximum(mx,1e-6),0);L=c@[.3,.59,.11]
    skin=(g>=r*.98)&(s>.25)&(mx>.13);cloth=(r>g)&(s>.22)&(mx>.13)&(L<.62);o=a[...,:3].astype(float);w=lambda m,R,z:np.where(m[...,None],ramp(np.clip(L*z,0,1),R),o)
    o=w(skin,GOLD,1.22);o=w(cloth,RED if n=='b' else GOLD,1.5);eye=(r>.72)&(g>.62)&(b<.6)&(n=='b');o=np.where(eye[...,None],np.array([255,70,40.]),o);return np.dstack([np.clip(o,0,255).astype(np.uint8),a[...,3]])
T=[(n,gild(O[y:y+h,x:x+w],n),J[n+'_goblin'][4:]) for n in 'bwg' for x,y,w,h in [J[n+'_goblin'][:4]]]
y=O.shape[0]+1;x=1;H=max(a.shape[0] for _,a,_ in T);O=np.concatenate([O,np.zeros((H+2,O.shape[1],4),np.uint8)])
for n,a,q in T:h,w=a.shape[:2];O[y:y+h,x:x+w]=a;J[n+'_gold']=[x,y,w,h,*q];x+=w+2
J['M']['gold']=J['M']['goblin'];Image.fromarray(O).save('art/foes.webp',lossless=True,quality=100,method=6);json.dump(J,open('art/foes.json','w'),separators=(',',':'));print(O.shape)
