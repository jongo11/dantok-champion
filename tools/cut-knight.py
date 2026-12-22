# 보내 준 기사 그림의 네 포즈를 투구·몸·망토·방패·칼 조각으로 나눠 한 장에 모은다
from PIL import Image,ImageDraw;import numpy as np,json,sys
D=sys.argv[1]
def poly(p,o=(0,0)):
    m=Image.new('L',(241,241));ImageDraw.Draw(m).polygon([(x+o[0],y+o[1]) for x,y in p],fill=1);return np.asarray(m)>0
def ell(cx,cy,rx,ry,rot=0):
    y,x=np.mgrid[:241,:241];c,s=np.cos(rot),np.sin(rot);u=(x-cx)*c+(y-cy)*s;v=-(x-cx)*s+(y-cy)*c;return (u/rx)**2+(v/ry)**2<=1
HEAD=[(20,2),(183,2),(183,126),(173,138),(154,152),(138,154),(118,150),(98,143),(88,133),(79,136),(64,134),(48,126),(48,76),(20,74)]
P={'idle':dict(h=(0,0),s=ell(74.5,184,28,35),w=poly([(164,160),(172,162),(204,129),(223,129),(223,150),(190,180),(193,193),(183,192),(164,169)])),
'walk':dict(h=(7,-1),s=poly([(163,139),(183,139),(201,160),(201,190),(188,209),(163,211),(157,200),(158,195),(170,184),(158,177),(156,163),(160,156)]),w=poly([(97,170),(106,169),(108,176),(158,176),(171,184),(161,195),(107,197),(104,207),(95,205),(97,190)])),
'atk':dict(h=(-1,2),s=ell(45,166,31,35,.25),w=poly([(155,175),(167,177),(165,189),(178,188),(216,206),(218,216),(204,229),(164,211),(158,214),(143,214),(144,200)])),
'blk':dict(h=(12,3),s=ell(188.5,160,34,50),w=poly([(82,171),(89,170),(91,178),(98,177),(138,194),(143,203),(130,210),(88,196),(88,201),(79,204),(78,192)]))}
A={k:np.asarray(Image.open(f'/tmp/k_{k}.png')).copy() for k in P};out={}
def lay(a,m):
    o=a.copy();o[~m]=0;return o
for k,p in P.items():
    a=A[k];on=a[...,3]>0;free=on.copy()
    if k=='atk':
        y,x=np.mgrid[:241,:241];sl=on&(x>166)&(y<190+(x-163)*.36-1);sl|=on&(x>176)&(y<175);out['atk_f']=lay(a,sl);free&=~sl
    s=free&p['s'];free&=~s
    w=free&p['w'];free&=~w
    h=free&poly(HEAD,p['h']);free&=~h
    if k=='walk':
        s|=free&(np.mgrid[:241,:241][1]>187);free&=~s
    out[k+'_s']=lay(a,s);out[k+'_w']=lay(a,w);out[k+'_h']=lay(a,h);b=lay(a,free)
    # 칼을 뗀 자리는 위아래 색을 비춰서 채운다
    if k in('walk','blk'):
        for x in range(241):
            ys=np.where(w[:,x])[0]
            if len(ys)==0:continue
            t,bt=ys[0],ys[-1]
            for y in ys:
                u=2*t-y-1;v=2*bt-y+1;c=u if y-t<(bt-t)*.6 else v
                for q in(c,u,v):
                    if 0<=q<241 and b[q,x,3]:b[y,x]=b[q,x];break
    out[k+'_b']=b
# 방패에 가린 왼팔은 막기 포즈에서 가져온다
src=out['blk_b'];m=P['idle']['s'];b=out['idle_b'];sh=np.roll(src,(1,-6),(0,1));f=m&(sh[...,3]>0)&(b[...,3]==0);f[:, :56]=0;b[f]=sh[f]
def big(a):
    from collections import deque
    on=a[...,3]>0;seen=np.zeros(on.shape,bool)
    for i,j in zip(*np.where(on)):
        if seen[i,j]:continue
        st=[(i,j)];seen[i,j]=1;m=[]
        while st:
            y,x=st.pop();m.append((y,x))
            for d in(-1,0,1):
                for e in(-1,0,1):
                    u,v=y+d,x+e
                    if 0<=u<241 and 0<=v<241 and on[u,v] and not seen[u,v]:seen[u,v]=1;st.append((u,v))
        if len(m)<60:
            for q in m:a[q]=0
for k in P:big(out[k+'_b'])
# 망토(붉은 천)와 몸 나누기
for k in P:
    b=out.pop(k+'_b');r,g,l=(b[...,i].astype(float) for i in range(3));cl=(b[...,3]>0)&(r>g*1.42)&(l>g*.8)&(r>42)
    out[k+'_c']=lay(b,cl);out[k+'_b']=lay(b,(b[...,3]>0)&~cl)
for k in('walk','atk','blk'):out.pop(k+'_h') if k!='blk' else None
hd=out.pop('blk_h',None)
R={};x=y=rh=0;S=Image.new('RGBA',(512,1024))
for n,a in sorted(out.items(),key=lambda t:-np.ptp(np.where(t[1][...,3])[0])):
    ys,xs=np.where(a[...,3]);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;w,h=x1-x0,y1-y0
    if x+w>512:x=0;y+=rh;rh=0
    S.paste(Image.fromarray(a[y0:y1,x0:x1]),(x,y));R[n]=[int(v) for v in(x,y,w,h,x0,y0)];x+=w;rh=max(rh,h)
S=S.crop((0,0,512,y+rh));S.save(D+'/knight.png',optimize=True);json.dump(R,open(D+'/knight.json','w'));print(S.size,R)
v=Image.new('RGB',(1928,964),(120,170,90))
for i,k in enumerate(P):
    for r,L in enumerate((['c','b','w','s'],['c','b'])):
        for q in L+(['h'] if r==0 else []):
            a=out.get(k+'_'+q);
            if q=='h':a=np.roll(out['idle_h'],P[k]['h'][::-1],(0,1))
            im=Image.fromarray(a).resize((482,482),0);v.paste(im,(i*482,r*482),im)
v.save('/tmp/lay.png')
