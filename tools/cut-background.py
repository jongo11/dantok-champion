from PIL import Image,ImageDraw;import numpy as np
from collections import deque
I=Image.open('art/knight-source.png').convert('RGB')
X={'idle':36,'walk':294,'atk':552,'blk':810}
sheet=Image.new('RGB',(1960,1960),(255,0,255))
for n,(k,x0) in enumerate(X.items()):
    a=np.asarray(I.crop((x0,260,x0+241,501))).astype(int);h,w=a.shape[:2]
    lum=a.mean(2);sat=a.max(2)-a.min(2)
    ok=(lum>=19)&(sat<36)&(lum<118)
    o=ok.copy()
    for d,ax in((1,0),(-1,0),(1,1),(-1,1)):o&=np.roll(ok,d,ax)
    o[:3]=o[-3:]=1;o[:,:3]=o[:,-3:]=1
    seen=np.zeros((h,w),bool);q=deque([(0,0)]);seen[0,0]=1
    while q:
        y,x=q.popleft()
        for d,e in((1,0),(-1,0),(0,1),(0,-1)):
            u,v=y+d,x+e
            if 0<=u<h and 0<=v<w and not seen[u,v] and o[u,v]:seen[u,v]=1;q.append((u,v))
    s=seen.copy()
    for d,ax in((1,0),(-1,0),(1,1),(-1,1)):s|=np.roll(seen,d,ax)&(ok|0>0)
    al=~s
    # drop specks
    lab=np.zeros((h,w),int);c=0
    for i in range(h):
        for j in range(w):
            if al[i,j] and not lab[i,j]:
                c+=1;st=[(i,j)];lab[i,j]=c;m=[]
                while st:
                    y,x=st.pop();m.append((y,x))
                    for d in(-1,0,1):
                        for e in(-1,0,1):
                            u,v=y+d,x+e
                            if 0<=u<h and 0<=v<w and al[u,v] and not lab[u,v]:lab[u,v]=c;st.append((u,v))
                if len(m)<30:
                    for y,x in m:al[y,x]=0
    r=Image.fromarray(np.dstack([a,al*255]).astype('uint8'));r.save(f'/tmp/k_{k}.png')
    z=r.resize((964,964),0);sheet.paste(z,(n%2*980,n//2*980),z)
d=ImageDraw.Draw(sheet)
for n in range(4):
    for t in range(0,241,20):
        ox,oy=n%2*980,n//2*980;d.line((ox+t*4,oy,ox+t*4,oy+964),fill=(255,255,0) if t%100==0 else (190,120,255));d.line((ox,oy+t*4,ox+964,oy+t*4),fill=(255,255,0) if t%100==0 else (190,120,255));d.text((ox+t*4+2,oy),str(t),fill=(255,255,255));d.text((ox,oy+t*4),str(t),fill=(255,255,255))
sheet.save('/tmp/k.png')
