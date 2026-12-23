# UI 틀, 단추, 아이콘을 입체 음영 없는 평평한 카툰 도트로 다시 그려 art/ui.webp의 같은 자리에 덮어쓴다
# 실행: python3 tools/9-flat-ui.py art   (4-cut-ui.py 다음에 실행한다. 두 픽셀이 한 점이다)
import sys,json,numpy as np,scipy.ndimage as nd
from PIL import Image
import dotart
from dotart import *
dotart.CEL=1;OUT=sys.argv[1];J=json.load(open(OUT+'/ui.json'));A=np.asarray(Image.open(OUT+'/ui.webp').convert('RGBA')).copy()
def put(n,a):
    x,y,w,h=J[n][:4];a=np.kron(a,np.ones((2,2,1),np.uint8))[:h,:w];b=np.zeros((h,w,4),np.uint8);b[:a.shape[0],:a.shape[1]]=a;b[b[...,3]==0]=0;A[y:y+h,x:x+w]=b
def size(n): return (J[n][2]+1)//2,(J[n][3]+1)//2
def dark(c,k=.3): return hexc(c)*(1-k)+np.array([26,12,40])*k
def lite(c,k=.28): return hexc(c)*(1-k)+np.array([255,244,210])*k
# ----- 틀: 먹선, 테두리, 먹선, 바탕을 한 겹씩 쌓는다 -----
def board(w,h,frame,fill,cut=3,fw=3,lip=2,plate=None,ps=9,open_l=0,head=None,icut=None,top=1):
    W=w+open_l;y,x=np.mgrid[:h,:W].astype(float);d=lambda c,o=0:np.minimum.reduce([x-o,y-o,W-1-x-o,h-1-y-o,np.minimum.reduce([x+y,W-1-x+y,x+h-1-y,W-1-x+h-1-y])-c-2*o]);D=d(cut);c=np.zeros((h,W,3));c[:]=INK;a=D>=0
    m=D>=1;c[m]=hexc(frame);c[m&(D<2)&(y<h/2)&(x+y>cut+1)&(W-1-x+y>cut+1)&(y<2)]=lite(frame);c[m&(y>=h-2)]=dark(frame)
    e=d(cut if icut is None else icut,1+fw);I=e>=0;c[I]=INK;I=e>=1;c[I]=hexc(fill)
    if lip:c[I&(e<1+lip)&(y>h/2)&(y>=h-2-fw-lip)]=dark(fill,.32)
    if top:c[I&(y<=fw+2)]=lite(fill)
    if head:hy,hc=head;c[I&(y<hy)]=hexc(hc);c[I&(y>=hy)&(y<hy+1)]=INK;c[I&(y==hy+1)]=lite(fill,.4)
    if plate:
        q=np.minimum(x,W-1-x)+np.minimum(y,h-1-y)-cut;c[a&(q<=ps)]=INK;c[(D>=1)&(q<ps)]=hexc(plate);c[(D>=1)&(q<ps)&(y>=h-2)]=dark(plate);r=cut/2+ps*.27+1
        for X in(r,W-1-r):
            for Y in(r,h-1-r):k=np.hypot(x-X,y-Y);c[k<1.6]=INK;c[(np.abs(x-np.floor(X))<.6)&(np.abs(y-np.floor(Y))<.6)]=lite(plate,.6)
    return np.dstack([np.clip(c,0,255),a*255]).round().astype(np.uint8)[:,open_l:]
WD='#8a5630';WD2='#5b3820';PAPER='#efd9a8';GD='#e8ac34';ST='#9aa6b8'
def B(n,*a,**o): put(n,board(*size(n),*a,**o))
B('panel',WD,PAPER,3,3,0,GD,9,head=(40,'#6b4224'));B('paper',WD,PAPER,3,3,0,GD,9)
B('wood',WD,WD2,3,2,1,ST,7);B('tag',WD,WD2,3,2,1,'#b07a44',5,top=0)
for n,f,c in(('gold',WD,'#f2ac2c'),('blue',WD,'#2f7cb4'),('red',WD,'#c23440'),('gray',WD,'#6b6660'),('kakao',WD,'#fee21a')):B(n,f,c,4,2,3,GD,6 if n!='gold' else 8,icut=9)
B('guard',ST,'#2f68b0',5,4,4,'#c4ccd8',12,icut=12);B('attack','#b5713c','#c22a2e',5,4,4,'#dc9a5c',12,icut=12)
B('score',GD,WD2,3,2,0,GD,6,open_l=20,top=0);B('coinbar',GD,WD2,3,1,0,open_l=20,top=0)
B('fr',WD,'#3a3036',2,3,0,top=0);B('fr1',GD,'#3a3036',2,2,0,top=0);B('fr2','#c4ccd8','#3a3036',2,2,0,top=0);B('fr3','#c8824a','#3a3036',2,2,0,top=0)
B('hpbar',ST,'#2a1c22',5,4,0,top=0,icut=5)
# 이름표: 오른쪽 끝이 뾰족하다
w,h=size('name');y,x=np.mgrid[:h,:w];e=np.minimum(np.minimum(y-1,h-3-y),(w-1-x)-np.abs(y-h/2)*.75+1);c=np.zeros((h,w,3));c[:]=INK;c[e>=1]=hexc(GD);c[e>=3]=INK;c[e>=4]=hexc(WD2);put('name',np.dstack([c,(e>=0)*255]).astype(np.uint8))
# 두루마리
w,h=size('scroll');y,x=np.mgrid[:h,:w];side=(x<9)|(x>=w-9);s=np.where(side,(y>=1)&(y<h-1)&~((np.minimum(x,w-1-x)<1)|((np.minimum(x,w-1-x)<2)&((y<2)|(y>h-3)))),(y>=4)&(y<h-3));c=np.zeros((h,w,3));c[:]=INK;i=nd.binary_erosion(s);c[i]=hexc('#d9b27c');c[i&side]=hexc('#c0945c');c[i&~side&(y>=h-6)]=hexc('#b98f5c');c[i&side&(y>=h-4)]=hexc('#94683c');c[((x==9)|(x==w-10))&s]=INK;put('scroll',np.dstack([c,s*255]).astype(np.uint8))
# 글쇠
w,h=size('key');q=board(w,h,'#cfc2a4','#f6ecd2',2,1,0,top=0);q[h-5:h-2,2:w-2,:3]=dark('#cfc2a4',.25);q[h-6,2:w-2,:3]=INK;put('key',q)
# 멈춤 단추
w,h=size('pause');q=board(w,h,'#a8703e','#7a4a28',13,4,2,icut=11);Y,X=np.mgrid[:h,:w]
for u in(17,27):q[(X>=u-1)&(X<u+6)&(Y>=14)&(Y<34),:3]=INK;q[(X>=u)&(X<u+5)&(Y>=15)&(Y<33),:3]=hexc('#f3e2bd')
put('pause',q)
# ----- 아이콘 -----
def art(n): w,h=size(n);a=Art(0,0,w,h,1/dotart.Q);a.n=n;return a
def end(a): put(a.n,a.get())
def coin(n,cx,cy,r,ry=None):
    a=art(n);ry=ry or r;a.ell(cx,cy,r,ry,'#f0ae2c',R=9)
    a.c[a.m&~shift(a.m,1,-max(1,int(r*.14)))]=hexc('#c07a1c');t=r*.62
    if r>9:a.ell(cx,cy,r*.7,ry*.7,'#c07a1c',R=9,line=0);a.ell(cx+.3,cy-.3,r*.7-1,ry*.7-1,'#ffc944',R=9,line=0)
    a.flat([(cx,cy-t*.8),(cx+t*.5,cy),(cx,cy+t*.8),(cx-t*.5,cy)],'#fff0b0' if r<9 else '#a8641a')
    if r>9:a.flat([(cx,cy-t*.45),(cx+t*.24,cy),(cx,cy+t*.45),(cx-t*.24,cy)],'#fff0b0')
    end(a)
coin('coin1',15,15.5,12);coin('coin2',21,21,17.5);coin('coin3',8.5,8.5,6.4)
def heart(n,c,hi):
    a=art(n);a.blob([(11.5,6),(15,3),(19,4),(20.4,8.4),(18,13),(11.5,19),(5,13),(2.6,8.4),(4,4),(8,3)],c,R=9)
    if hi:a.c[a.m&~shift(a.m,1,-2)]=hexc('#a81a30');a.flat([(5,6),(8,6),(8,8),(5,8)],'#ffc4c4')
    end(a)
heart('heart1','#e8303c',1);heart('heart0','#4a2c26',0)
a=art('shield');a.poly([(4,9),(16,7),(25.5,3),(35,7),(47,9),(46,33),(39,46),(25.5,57),(12,46),(5,33)],'#e4eaf2',R=9);a.poly([(9,13),(18,11.4),(25.5,8.4),(33,11.4),(42,13),(41,32),(35,43),(25.5,51),(16,43),(10,32)],'#a3b0c8',R=9);a.c[a.m&(np.mgrid[:a.h,:a.w][1]<25.5)]=hexc('#8492ae')
a.poly([(22.5,16),(28.5,16),(28.5,25),(36,25),(36,31),(28.5,31),(28.5,43),(22.5,43),(22.5,31),(15,31),(15,25),(22.5,25)],'#f2f5fa',R=9);end(a)
a=art('sword');a.poly([(15,38),(46,6),(53,3),(50.6,10.4),(20,43)],'#eef2f8',R=9);a.flat([(17.5,40.5),(50.6,6),(50.6,10.4),(20,43)],'#a6b2c6');a.limb([(12,45,2.4),(5,52.4,2.4)],'#7a4628',R=9);a.poly([(8,36),(11,33),(25,47),(22,50)],GD,R=9);a.ell(4.8,52.6,3,3,GD,R=9);end(a)
NUM={1:[(-2,-3),(1,-5),(1,4)],2:[(-3,-3),(-1,-5),(2,-5),(3,-3),(2.6,-1),(-3,4),(3.4,4)],3:[(-3,-5),(3,-5),(0,-1.4),(3,1),(2,4),(-3,4)]}
for i,(c,c2) in enumerate((('#f4b830','#fff0b0'),('#c4ccd8','#ffffff'),('#d08a50','#ffe0bc')),1):
    a=art(f'medal{i}');cx,cy=a.w/2-.2,12;a.poly([(cx-7,16),(cx-9,26.4),(cx-5,24),(cx-2,27),(cx,18)],'#c8303a',R=9);a.poly([(cx+7,16),(cx+9,26.4),(cx+5,24),(cx+2,27),(cx,18)],'#c8303a',R=9) if i<3 or 1 else 0
    a.ell(cx,cy,9,9,c,R=9);a.c[a.m&~shift(a.m,1,-2)]=dark(c);a.line([(cx+x,cy+y+.4) for x,y in NUM[i]],2.3,INK);end(a)
a=art('gear');cx,cy=11.6,12;p=[]
for k in range(8):
    for t,r in((-.27,6.8),(-.2,9.6),(.2,9.6),(.27,6.8)):z=(k+t)*np.pi/4;p.append((cx+r*np.cos(z),cy+r*np.sin(z)))
a.poly(p,'#c4ccd8',R=9);a.ell(cx,cy,2.8,2.8,'#4a4e5c',R=9);end(a)
a=art('cup')
for s in(-1,1):a.line([(12.5+s*5,5),(12.5+s*9,5),(12.5+s*8,10),(12.5+s*4,12)],3.2,INK);a.line([(12.5+s*5,5),(12.5+s*9,5),(12.5+s*8,10),(12.5+s*4,12)],1.2,GD)
a.poly([(6.5,3),(18.5,3),(17.6,10),(14.4,14),(10.6,14),(7.4,10)],'#f4b830',R=9);a.flat([(7,3.4),(10,3.4),(10.6,13),(7.8,10)],'#c07a1c');a.poly([(11.2,14),(13.8,14),(13.8,17.6),(11.2,17.6)],'#c07a1c',R=9);a.poly([(7.4,18),(17.6,18),(17.6,21),(7.4,21)],'#8a5630',R=9);end(a)
# 제목 글자: 글자 면, 옆면, 바깥 금테를 갈라 한 색씩 칠한다
x,y,w,h=J['logo'][:4];L=A[y:y+h//2*2,x:x+w//2*2].astype(float);D=L.reshape(h//2,2,w//2,2,4).mean((1,3));al=np.pad(D[...,3]>127,1);R=np.pad(D[...,0],1);R=nd.median_filter(R,3)
rim=al&~nd.binary_erosion(al,iterations=2);br=(R>172)&al&nd.binary_erosion(al,iterations=3);face=nd.binary_opening(nd.binary_closing(br,iterations=1),iterations=1);l,n=nd.label(face);z=nd.sum(face,l,range(1,n+1));face=np.isin(l,[i+1 for i,v in enumerate(z) if v>60])
c=np.zeros(al.shape+(3,));c[al]=hexc('#5a1c10');c[rim]=hexc('#f0a028');c[nd.binary_dilation(face)&~face&~rim]=hexc('#2e0e0a');c[face]=hexc('#ffc233');c[face&~shift(face,0,-2)]=hexc('#e0861c');c[face&~shift(face,0,2)]=hexc('#fff0a0');q=np.dstack([c,al*255])[1:-1,1:-1].astype(np.uint8);put('logo',q)
Image.fromarray(A).save(OUT+'/ui.webp',lossless=True,quality=100,method=6)
