# 픽셀바나나로 그린 배경 원본(art/bg-new/raw)을 다듬어 bg/*.webp로 만든다. 실행: python3 tools/19-cut-bg.py
# 크기를 줄이거나 색 수를 줄이지 않는다(줄이면 뭉개져 보인다). 가까운 겹은 하늘 단색을 투명하게 뺀다. 원본은 커서 저장소에 넣지 않는다
import os,json,numpy as np,scipy.ndimage as nd
from PIL import Image
D='art/bg-new/raw/';os.makedirs('bg',exist_ok=True)
SHADE={2:.8,7:.88,8:.78} # 바닥이 밝아 캐릭터가 묻히는 배경은 바닥을 어둡게 한다
SEAM=(2,6) # 좌우가 이어지지 않는 그림
FAR=[('far-A',0),('far-A',1),('far-B',0),('far-B',1),None,('far-C',0),('far-C',1),('far-D',0),('far-D',1)]
def key(a): # 단색 하늘을 빼고 가장자리에 묻은 색을 지운다
    c=a[...,:3].astype(int);r,g,b=c[...,0],c[...,1],c[...,2];mag=np.minimum(r,b)-g;grn=g-np.maximum(r,b);p=np.median(c[:6].reshape(-1,3),0);k=mag if p[0]>128 else grn
    s=k>90;l=k>34;s=nd.binary_propagation(s,mask=l);o=a.copy();e=nd.binary_dilation(s,iterations=2)&~s;q=np.maximum(k,0)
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
def near(i):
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
