# 5단계 검은 기사의 두 팔(손끝~어깨)에서 타오르는 하얀 불꽃. 동작마다 8장이 끊김 없이 되풀이된다. 실행: python3 tools/19-draw-armfire.py
# 결과 art/armfire.webp, json: 이름 = 동작 + 장면 번호 + b(몸 뒤에 그리는 큰 불길) 또는 f(팔 위에 그리는 불꽃)
import json,numpy as np
from PIL import Image
Z=1.2;X0,Y0,W,H=130,60,290,185;N=8;rng=np.random.RandomState(11)
# 팔마다 (x, y, 굵기, 불길 길이): 어깨, 팔꿈치, 주먹 차례. 끝의 수는 불길이 뒤로 눕는 정도
A=lambda *p,t=0:(p,t)
P={'idle':[A((273,190,17,46),(256,216,13,40),(251,248,16,50)),A((362,196,14,44),(368,222,13,42),(375,246,16,54))],
 'punch':[A((273,190,17,44),(257,216,13,38),(268,238,15,40),t=.25),A((352,196,14,34),(386,199,14,44),(417,206,19,60),t=.55)],
 'hook':[A((270,178,17,44),(250,200,13,38),(236,219,16,46),t=.2),A((376,176,16,46),(404,196,16,50),(358,208,17,44),t=.2)],
 'guard':[A((273,190,17,46),(293,220,13,30),(331,192,15,32)),A((377,214,13,38),(376,200,13,40),(372,184,14,30))],
 'final':[A((273,190,17,44),(245,220,13,38),(232,247,16,46),t=.3),A((362,196,14,36),(400,202,16,48),(440,212,21,64),t=.65)]}
C=[np.array([int(h[i:i+2],16) for i in(0,2,4)]+[255],np.uint8) for h in 'd98c2e ffe08c fff6d8 ffffff'.split()]
yy,xx=np.mgrid[:H,:W].astype(float);PX,PY=xx*Z+X0,yy*Z+Y0
# 불꽃 한 갈래: 밑은 둥글고 위로 갈수록 휘며 뾰족해진다. 갈래마다 금빛 테두리가 있어 겹쳐도 결이 보인다
def tongue(o,bx,by,w,l,tl,ph,amp):
    u=(by-PY)/l;m=(u>-w/l*.8)&(u<1);v=np.clip(u,0,1);cx=bx-v*l*tl+np.sin(v*4.2-ph)*amp*v
    ww=np.where(u<0,w*np.sqrt(np.clip(1-(u*l/(w*.8))**2,0,1)),w*(1-v)**.8*(1+.18*np.sin(v*9-ph*2)));d=ww-np.abs(PX-cx);on=m&(d>0)
    k=np.where(d<Z*1.05,0,np.where((d<Z*1.9)|(u>.88),1,np.where((d<Z*2.8)|(u>.74),2,3)))
    for c in range(4):o[on&(k==c)]=C[c]
def at(p,s):
    q=s*(len(p)-1);j=min(int(q),len(p)-2);return [p[j][k]+(p[j+1][k]-p[j][k])*(q-j) for k in range(4)]
F={}
for n,arms in P.items():
    L={'b':[],'f':[]}
    for a,(p,tl) in enumerate(arms):
        ln=sum(np.hypot(p[i][0]-p[i+1][0],p[i][1]-p[i+1][1]) for i in(0,1))
        for z,M,wd,le in(('b',int(ln/2.8),.8,1.55),('f',int(ln/3.6),.6,.78)):
            for i in range(M): # 팔을 따라 고르게, 때는 서로 어긋나게
                sp=(i+rng.rand()*.6)/M;x,y,r,l=at(p,sp);g=.8+.4*rng.rand();f=1+.35*sp if z=='f' else 1
                L[z].append((x+(rng.rand()-.5)*2*r*(.75 if z=='b' else .55),y+r*(.25 if z=='b' else .45)*(.4+rng.rand()),r*wd*g*f,l*le*g,tl+(rng.rand()-.5)*.16,(i*.382+rng.rand()*.12)%1,rng.rand()*6.28,a))
            if z=='f': # 주먹은 늘 불길에 싸여 있다
                x,y,r,l=p[-1]
                for i in range(5):L[z].append((x+(i-2)*r*.42,y+r*.55-abs(i-2)*2,r*.62,l*(.95-.13*abs(i-2)),tl,(i*.41)%1,i*1.3,-1))
    em=[(rng.randint(0,2),rng.rand(),rng.rand()*34-17,rng.randint(0,N),rng.rand()*6.28) for _ in range(12)]
    for t in range(N):
        for z,Q in L.items():
            o=np.zeros((H,W,4),np.uint8);q=[]
            for x,y,w,l,tl,f0,ph,a in Q:
                f=(t/N+f0)%1
                if a<0:k=.82+.3*np.sin(2*np.pi*f);q.append((y,x,y,w,l*k,tl,ph+2*np.pi*f,6))
                else: # 돋아나서 위로 오르며 가늘어진다
                    g=np.sin(np.pi*min(1,f*1.02+.04))**.6;q.append((y-14*f,x-14*f*tl,y-14*f,w*(1-.55*f)*min(1,.5+g),l*g,tl,ph+2*np.pi*f,5+3*f))
            for _,x,y,w,l,tl,ph,am in sorted(q):
                if l>5 and w>1.6:tongue(o,x,y,w,l,tl,ph,am)
            if z=='b':
                for q_,sp,ox,ph,sw in em: # 위로 날아가는 불티
                    p,tl=arms[q_];x,y,r,l=at(p,sp);u=((t+ph)%N)/N;X=int((x+ox-u*46*tl+np.sin(u*6+sw)*5-X0)/Z);Y=int((y-26-u*52-Y0)/Z);k=3 if u<.35 else 2 if u<.75 else 1
                    if 0<=Y<H-3 and 0<=X<W-3:o[Y:Y+k,X:X+k]=C[2 if u<.4 else 1 if u<.75 else 0]
            F[n+str(t)+z]=o
def main():
    G={}
    for n,a in F.items():ys,xs=np.nonzero(a[...,3]);G[n]=(a[ys.min():ys.max()+1,xs.min():xs.max()+1],xs.min()*Z+X0,ys.min()*Z+Y0)
    w0=2048;x=y=1;h0=0;O=np.zeros((4096,w0,4),np.uint8);J={}
    for n,(a,ox,oy) in sorted(G.items(),key=lambda q:-q[1][0].shape[0]):
        h,w=a.shape[:2]
        if x+w+1>w0:x=1;y+=h0+1;h0=0
        O[y:y+h,x:x+w]=a;J[n]=[x,y,w,h,round(float(ox),1),round(float(oy),1),Z];x+=w+1;h0=max(h0,h)
    O=O[:y+h0+1];Image.fromarray(O).save('art/armfire.webp',lossless=True,quality=100,method=5);json.dump(J,open('art/armfire.json','w'),separators=(',',':'));print(O.shape,len(J))
main()
