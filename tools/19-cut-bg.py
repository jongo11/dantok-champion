# 픽셀바나나로 그린 배경 원본(art/bg-new/raw)을 다듬어 bg/*.webp로 만든다. 실행: python3 tools/19-cut-bg.py
# 크기를 줄이거나 색 수를 줄이지 않는다(줄이면 뭉개져 보인다). 가까운 겹은 하늘 단색을 투명하게 뺀다. 원본은 커서 저장소에 넣지 않는다
import os,json,numpy as np,scipy.ndimage as nd
from PIL import Image
D='art/bg-new/raw/';os.makedirs('bg',exist_ok=True)
SHADE={2:.8,7:.88,8:.78} # 바닥이 밝아 캐릭터가 묻히는 배경은 바닥을 어둡게 한다
SEAM=(2,6) # 좌우가 이어지지 않는 그림
FAR=[('far-A',0),('far-A',1),('far-B',0),('far-B',1),None,('far-C',0),('far-C',1),('far-D',0),('far-D',1)]
def key(a,lo=34): # 단색 하늘을 빼고 가장자리에 묻은 색을 지운다
    c=a[...,:3].astype(int);r,g,b=c[...,0],c[...,1],c[...,2];mag=np.minimum(r,b)-g;grn=g-np.maximum(r,b);p=np.median(c[:6].reshape(-1,3),0);k=mag if p[0]>128 else grn
    s=k>90;l=k>lo;s=nd.binary_propagation(s,mask=l);o=a.copy();e=nd.binary_dilation(s,iterations=2)&~s;q=np.maximum(k,0)
    if p[0]>128:
        for i in(0,2):o[...,i]=np.where(e,np.clip(c[...,i]-q,0,255),o[...,i])
    else:o[...,1]=np.where(e,np.clip(g-q,0,255),o[...,1])
    o[...,3]=np.where(s,0,255);o[s,:3]=0;return o
def star(a): # 오른쪽 아래의 별 표식을 옆 그림으로 메운다
    h,w=a.shape[:2];y0,y1,x0,x1=int(h*.865),int(h*.925),int(w*.825),int(w*.9);d=int(w*.16);a[y0:y1,x0:x1]=a[y0:y1,x0-d:x1-d];return a
def seam(a,n=70): # 좌우 끝이 이어지게 한다: 왼쪽 끝 n칸에 오른쪽 끝의 거울을 겹치고, 가장 덜 어긋나는 길을 따라 자른다
    w=a.shape[1];L=a[:,:n].astype(int);R=a[:,w-1:w-1-n:-1].astype(int);d=np.abs(L-R).sum(-1).astype(float);c=d.copy()
    for y in range(1,len(c)):p=np.pad(c[y-1],1,constant_values=1e18);c[y]+=np.minimum(np.minimum(p[:-2],p[1:-1]),p[2:])
    x=int(c[-1].argmin())
    for y in range(len(c)-1,-1,-1):
        a[y,:x+1]=R[y,:x+1]
        if y:l=max(0,x-1);x=l+int(c[y-1,l:x+2].argmin())
    return a
# 새 구도(원근 있는 돌바닥)로 그린 배경: 발이 닿을 줄, 별 표식 자리(x,y)와 덮어쓸 거울 자리의 기준, 이음새 고치기
NEW={0:dict(foot=745,star=(745,1032),mir=836,seam=0),1:dict(foot=805,star=(746,1031),mir=884,seam=1),
 2:dict(tint=(.8,1.2)),5:dict(tint=(.8,.8),seam=1,blue=.82),6:dict(seam=1),7:dict(dim=.86,tint=(1.1,.75)),
 3:dict(foot=755),4:dict(foot=755),8:dict(foot=760,seam=2,tint=(.92,1.08),dim=.9)} # tint=분홍 하늘빛이 비친 곳을 이 색으로(초록에 대한 빨강, 파랑의 비율)
def patch(a,x,y,r=32): # 별 표식 자리를, 둘레가 가장 비슷한 같은 그림의 다른 바닥으로 덮고 가장자리는 덜 어긋나는 곳에서 섞는다
    v=a[...,:3].astype(float);T=v[y-r:y+r,x-r:x+r];M=np.ones((2*r,2*r),bool);M[7:-7,7:-7]=0;B=None
    for Y in range(y-120,min(y+40,len(a)-r)):
        for X in range(r,a.shape[1]-r,2):
            if abs(X-x)<2*r and abs(Y-y)<2*r:continue
            S=v[Y-r:Y+r,X-r:X+r];e=np.abs(S[:7]-T[:7]).sum()+np.abs(S[-7:]-T[-7:]).sum()
            if B is None or e<B[0]*1.0:
                e+=np.abs(S[7:-7,:7]-T[7:-7,:7]).sum()+np.abs(S[7:-7,-7:]-T[7:-7,-7:]).sum()
                if B is None or e<B[0]:B=(e,X,Y)
    _,X,Y=B;S=v[Y-r:Y+r,X-r:X+r];d=np.minimum.outer(np.minimum(np.arange(2*r),np.arange(2*r)[::-1]),np.minimum(np.arange(2*r),np.arange(2*r)[::-1]));w=np.clip((d-1)/5,0,1)[...,None]
    a[y-r:y+r,x-r:x+r,:3]=(T*(1-w)+S*w).round();return a
def new(i):
    c={**dict(foot=745,star=(745,1032),mir=0,seam=0,tint=(.68,1.2),dim=1),**NEW[i]};a=np.asarray(Image.open(f'{D[:-4]}raw2/S{i}.png').convert('RGBA')).copy();x,y=c['star'];r=40
    if c['mir']:X=np.arange(x-r,x+r);a[y-r:y+r,x-r:x+r]=a[y-r:y+r][:,c['mir']-X]
    else:a=patch(a,x,y)
    o=a.copy();a=key(a,125) # 가는 나뭇가지가 지워지지 않게 하늘에 가까운 색만 뺀다
    k=np.maximum(np.minimum(o[...,0],o[...,2]).astype(int)-o[...,1],0);k[k<12]=0
    if i==1:k[o[...,2]>o[...,1]*1.22]=20
    k[620:]=0 # 멀리 있는 건물에 비친 분홍 하늘빛을 뺀다
    if i in(3,6):k[:]=0;q=np.maximum(a[...,0],a[...,2]);z=(np.arange(len(a))<620)[:,None];a[...,1]=np.where(z,np.minimum(a[...,1],np.maximum(q,a[...,1]//3)),a[...,1])
    for z,v in zip((0,2),c['tint']):a[...,z]=np.where(k>0,np.minimum(a[...,1]*v,255),a[...,z]) # 이웃한 먼 건물과 같은 푸른 회색으로
    if 'blue' in c:a[:620,:,2]=np.minimum(a[:620,:,2],a[:620,:,1]*c['blue']) # 푸른 안개를 먼 숲과 같은 초록으로
    if i==3:q=(a[...,1]>a[...,0]*1.12)&(a[...,1]>50);q[560:]=0;g=a[...,1].astype(float);[a.__setitem__((q,z),(g[q]*v)) for z,v in((0,.8),(1,.5),(2,.55))] # 먼 성을 붉은 하늘에 어울리는 색으로
    if c['seam']==1:a=seam(a)
    else: # 좌우 끝의 밝기만 맞춘다
        g=lambda s:nd.gaussian_filter1d(np.median(s[...,:3].astype(float),1),45,axis=0);m=240;q=np.sqrt(np.clip(g(a[:,:60])/np.maximum(g(a[:,-60:]),1),.5,2))[:,None];u=(np.arange(m)/m)[None,:,None]
        for s,v in((slice(0,m),1+(1/q-1)*(1-u)),(slice(-m,None),1+(q-1)*u)):a[:,s,:3]=np.clip(a[:,s,:3]*v,0,255).round()
        b=seam(a.copy());y0=0 if c['seam']==2 else 650;a[y0:]=b[y0:] # 바닥 돌은 이어지게 자른다
    h,w=a.shape[:2];f=np.clip((h-np.arange(h))/150,0,1)[:,None,None];f=f*np.where(np.arange(h)>600,c['dim'],1)[:,None,None];a[...,:3]=(a[...,:3]*f+np.array([11,9,11])*(1-f)).round()
    n=c['foot']-576;b=np.empty_like(a);b[:]=[11,9,11,255];b[:h-n]=a[n:];return Image.fromarray(b) # 발 줄을 다른 배경과 같은 높이로 맞춘다
def near(i):
    if i in NEW:return new(i)
    a=star(np.asarray(Image.open(f'{D}near-{i}.png').convert('RGBA')).copy());a=key(a);h,w=a.shape[:2]
    if i in SEAM:a=seam(a)
    if i in SHADE:
        y=np.arange(h)/h;k=np.interp(y,[.41,.42],[1,SHADE[i]]);a[...,:3]=(a[...,:3]*k[:,None,None]).round()
    return Image.fromarray(a)
def far(i):
    f,k=FAR[i];a=np.asarray(Image.open(f'{D}{f}.png').convert('RGB')).astype(int);m=a.max(-1).mean(1)<14;m=[y for y in range(len(m)) if m[y] and .35*len(m)<y<.65*len(m)];b=(0,min(m)-2) if k==0 else (max(m)+3,len(a));a=a[b[0]:b[1]].astype(np.uint8)
    if k:a=np.asarray(a).copy();h,w=a.shape[:2];y0,y1,x0,x1=int(h*.72),int(h*.9),int(w*.81),int(w*.92);d=int(w*.14);a[y0:y1,x0:x1]=a[y0:y1,x0-d:x1-d]
    return Image.fromarray(a)
if __name__=='__main__':
    J={'src':{},'sky':[]};T=0
    for i in range(9):
        a=near(i);n=f'bg/near-{i}.webp';a.save(n,quality=88,alpha_quality=100,method=5);J['src'][f'bg{i}']=n;T+=os.path.getsize(n);z=a.size
        if FAR[i]:
            b=far(i);n=f'bg/far-{i}.webp';b.save(n,quality=86,method=5);J['src'][f'f{i}']=n;T+=os.path.getsize(n);print(i,z,b.size)
        J['sky'].append('#%02x%02x%02x'%tuple(np.median(np.asarray(far(i if FAR[i] else 0))[:3].reshape(-1,3),0).astype(int)))
    json.dump(J,open('art/bg.json','w'),separators=(',',':'));print(T//1024,'KB')
