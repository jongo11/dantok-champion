# 강화 5단계 공격 GIF(art/knight-combo5.gif)를 그림자 전사의 몸(s)과 불꽃·칼자국(x)으로 나눈다
# 몸은 화면에서 가장 어두운 부분이라 자세마다 대강의 둘레를 적어 두고 그 안의 어두운 곳만 고른다. 효과에 가린 장면은 같은 자세의 깨끗한 몸을 밑에 깐다
# 쓰는 법: python3 tools/10-cut-shadow.py art/knight-combo5.gif art [확인용 그림을 둘 폴더]
import sys,json,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
G=Image.open(sys.argv[1]);OUT=sys.argv[2];MV=(73,1) # 기사와 발 위치를 맞추는 이동
def shot(i):G.seek(i);return np.asarray(G.convert('RGB')).astype(float)
S=[shot(i) for i in range(30)];y,x=np.mgrid[:360,:640]
LEG=[(218,225),(285,225),(305,250),(304,265),(297,285),(298,293),(310,302),(279,303),(281,262),(262,252),(250,262),(232,262),(203,282),(201,303),(178,303),(186,282),(196,262),(214,250)]
LG2=[(205,225),(275,225),(295,255),(297,285),(310,302),(288,303),(279,275),(262,252),(250,258),(230,256),(206,280),(201,303),(178,303),(190,275),(197,255)]
UP={0:[(178,205),(183,182),(197,166),(197,140),(203,126),(214,144),(230,142),(235,112),(250,107),(268,110),(282,122),(286,140),(290,158),(298,152),(298,163),(292,170),(297,190),(304,214),(322,238),(318,254),(306,250),(296,244),(296,228),(218,232),(206,248),(192,250),(178,242)],
3:[(172,165),(200,140),(230,135),(236,115),(250,112),(276,114),(283,130),(280,142),(294,158),(296,175),(312,183),(330,182),(338,187),(339,193),(333,199),(300,206),(280,205),(285,228),(215,230),(200,220),(178,190)],
6:[(205,165),(236,158),(240,140),(250,120),(262,116),(290,119),(304,133),(306,152),(300,163),(330,171),(362,173),(379,183),(377,194),(366,196),(352,189),(300,190),(285,200),(275,215),(285,228),(218,228),(212,222),(198,216),(203,188)],
7:[(208,180),(236,160),(240,140),(250,118),(262,114),(290,119),(304,133),(306,152),(300,165),(330,178),(354,180),(363,186),(362,194),(354,201),(330,192),(290,190),(278,208),(285,228),(218,228),(208,215)],
12:[(205,175),(225,160),(240,138),(252,118),(265,117),(290,124),(304,136),(304,152),(312,166),(335,168),(357,175),(357,188),(320,190),(295,192),(275,210),(285,228),(218,228),(225,205),(206,190)],
22:[(190,160),(205,150),(215,118),(235,116),(258,124),(265,140),(272,165),(276,185),(282,200),(262,210),(275,228),(205,230),(212,200),(200,185)],
23:[(210,150),(225,140),(235,122),(260,122),(282,125),(287,145),(290,165),(291,185),(275,205),(285,228),(218,228),(215,190)],
24:[(205,180),(232,150),(245,130),(258,118),(290,122),(302,140),(300,160),(320,170),(332,160),(338,150),(350,152),(352,170),(345,180),(352,212),(338,212),(332,190),(300,190),(283,205),(285,228),(218,228),(205,205)]}
FX={0:0,1:0,11:0,3:3,4:6,5:6,6:6,7:7,12:12,13:12,14:12,15:12,16:12,17:12,18:12,22:22,23:23,24:24,25:24,26:24,27:24,28:24,29:24}
def poly(p):m=Image.new('L',(640,360));ImageDraw.Draw(m).polygon(p,fill=1);return np.asarray(m)>0
def dark(a,p):
    q=nd.median_filter(a,(3,3,1));k=poly(p)&((q.max(2)<31));k=nd.binary_closing(k,np.ones((3,3)),iterations=2)&poly(p);return nd.binary_fill_holes(k)
P={};K={}
for n in UP:
    a=S[n].copy();k=dark(a,UP[n])
    s=12 if n in(6,24) else n;lg=dark(S[s],LG2 if n==22 else LEG) # 발이 효과에 가린 자세는 다리를 12번 장면에서 가져온다
    use=lg&(y>(262 if s!=n else 220));k=np.where(y>262,False,k|dark(a,LEG))|use if s!=n else k|lg;a=np.where((use&~(k&(y<=262)))[...,None],S[s],a) if s!=n else a
    if n==24:k|=poly([(233,176),(285,176),(285,191),(233,191)])|poly([(238,226),(278,226),(290,242),(236,242)])|poly([(272,164),(292,172),(336,172),(336,181),(306,185),(272,190)])|poly([(214,188),(234,172),(236,186),(222,197)]) # 몸 앞을 지나는 빛줄기 자리를 메운다
    k=nd.binary_opening(nd.binary_fill_holes(k),np.ones((2,2)));l,c=nd.label(k,np.ones((3,3)));sz=nd.sum(k,l,range(c+1));k&=(sz>=60)[l]
    r,g,b=(a[...,i] for i in range(3));line=(r>95)&(r>b*1.5);q=np.where(line[...,None],a,np.array([19,14,24.]));q=np.where((nd.binary_dilation(~k)&k)[...,None],np.array([58,34,74.]),q) # 어두운 배경에서도 윤곽이 보이게 보랏빛 테를 두른다
    P[n]=np.dstack([q,k*255]).clip(0,255).astype('uint8');K[n]=k
bg=nd.gaussian_filter(np.percentile(np.stack([nd.median_filter(s,(3,3,1)) for s in S]),12,axis=0),(6,6,0))
XF={}
star=np.hypot(x-583,y-299)<24;i,j=nd.distance_transform_edt(star,return_distances=False,return_indices=True)
for n,p in FX.items():
    a=S[n][i,j];d=((a-bg)/(255-bg)).max(2).clip(0,1);A=np.clip((d-.13)*2.6,0,1);A=np.where(A<.08,0,np.maximum(A,d))
    if n<24:A[star]=0
    r,g,b=(a[...,c] for c in range(3));soil=(a.max(2)-a.min(2)<34)&(a.max(2)>70)&(a.max(2)<225)&(y>225);A=np.where(nd.binary_opening(soil,iterations=1),np.maximum(A,.94),A) if n>=24 else A
    line=(r>95)&(r>b*1.5)&nd.binary_erosion(K[p],iterations=2);A[line&(n==p)]=0
    l,c=nd.label(A>.15,np.ones((3,3)));sz=nd.sum(A>.15,l,range(c+1));ember=nd.mean((r>b*1.4)&(r>g),l,range(c+1))>.5;A[((sz<(22 if n<24 else 9))|(sz<45)&ember)[l]&(l>0)]=0
    A=A*np.clip((y-1)/16,0,1)*np.clip(x/40,0,1)*np.clip((639-x)/60,0,1)*np.clip((359-y)/12,0,1)
    q=np.where(A[...,None]>0,(a-bg*(1-A[...,None]))/np.maximum(A[...,None],.01),0).clip(0,255);XF[n]=np.dstack([q,A*255]).astype('uint8')
# --- 기사와 같은 비율로 바꾸기: 머리를 떼어 크게 키우고 몸은 눌러 짧게 한다. 머리와 불꽃은 0번 장면 것을 모든 자세에 같이 쓴다 ---
HD=[(230,104),(262,104),(281,112),(289,126),(291,150),(284,158),(270,163),(250,163),(237,153),(235,142),(226,132)];NECK={0:(262,160),3:(262,158),6:(280,160),7:(279,160),12:(280,162),22:(245,158),23:(262,160),24:(277,161)}
KY=.68;HZ=2.35;INK=np.array([19,14,24.]);RIM=np.array([58,34,74.]);FY=303
wx=lambda X,Y:245+(X-245)*np.interp(Y,[215,303],[1,.84]);wy=lambda Y:FY-(FY-Y)*KY
def rim(k,q):return np.where((nd.binary_dilation(~k)&k)[...,None],RIM,q)
def squash(k,col): # 화면 줄마다 원래 줄을 찾아 눌러 그린다
    sy=FY-(FY-y)/KY;sx=245+(x-245)/np.interp(sy,[215,303],[1,.84]);m=nd.map_coordinates(nd.gaussian_filter(k.astype(float),.7),[sy,sx],order=1)>.5
    c=np.dstack([nd.map_coordinates(col[...,i],[sy,sx],order=0) for i in range(3)]);return m&(y<=FY),c
B={};D={}
for n in P:
    nx,ny=NECK[n];k=K[n]&~poly([(a+nx-262,b+ny-160) for a,b in HD]);k&=~((y<ny-14)&(abs(x-nx)<34));l,c=nd.label(k,np.ones((3,3)));sz=nd.sum(k,l,range(c+1));k&=(sz>=150)[l]
    a=P[n][...,:3].astype(float);line=(a[...,0]>95)&(a[...,0]>a[...,2]*1.5);m,q=squash(k,np.where(line[...,None],a,INK));D[n]=(m,q);B['n%02db'%n]=np.dstack([rim(m,q),m*255])
m,q=D[0];HIP={'l':(236,260),'r':(262,260)};side=x<249;hand=((x<211)&(y<268))|((x>291)&(y<271)) # 걷는 동작에 쓸 윗몸과 두 다리
B['n00t']=np.dstack([rim(m,q),(m&(hand|(y<264)&~((y>254)&((x<226)|(x>272)))))*255])
for z,(hx,hy) in HIP.items():
    disc=np.hypot(x-hx,y-hy)<9;leg=m&(y>250)&(side if z=='l' else ~side)&~((y<262)&(abs(x-249)<6))&~hand;k=leg|disc;B['n00'+z]=np.dstack([np.where((nd.binary_dilation(~m)&m&(y>262))[...,None],RIM,np.where(m[...,None],q,INK)),k*255])
def big(a,box,z,ink=False): # 네모 안을 z배로 키운다. 알파를 곱해 키워 가장자리에 다른 색이 섞이지 않게 한다
    x0,y0,x1,y1=box;c=a[y0:y1,x0:x1].astype(float);A=c[...,3:]/255;f=np.dstack([c[...,:3]*A,A[...,0]*255]);w,h=int((x1-x0)*z),int((y1-y0)*z)
    f=np.dstack([np.asarray(Image.fromarray(f[...,i].astype('float32')).resize((w,h),Image.BICUBIC)) for i in range(4)]);al=f[...,3].clip(0,255);t=np.clip((al-110)*6,0,255) if ink else np.clip((al-70)*2.4,0,255);return np.dstack([(f[...,:3]*255/np.maximum(al[...,None],1)).clip(0,255),t])
a=S[0];r,g,b=(a[...,c] for c in range(3));hk=nd.binary_fill_holes(K[0]&poly(HD)|poly([(248,134),(290,134),(291,150),(284,158),(252,158)]));glow=a.max(2)>62;eye=glow&poly([(249,134),(284,134),(287,156),(252,157)])
q=np.where(eye[...,None],a,INK);H=big(np.dstack([q,hk*255]),(222,100,296,168),HZ,True);lum=H[...,:3].max(2) # 눈: 흰 속, 주황 테 두 색으로 끊는다
H[...,:3]=np.where((lum>205)[...,None],[255,246,214],np.where((lum>112)[...,None],[255,146,44],INK));H[...,:3]=rim(np.pad(H[...,3]>127,1),np.pad(H[...,:3],((1,1),(1,1),(0,0))))[1:-1,1:-1]
PC={'nhd':(H,(262-222)*HZ,(160-100)*HZ)}
for z,n in enumerate((0,1,11)):
    f=XF[n].copy();hair=poly([(176,50),(300,50),(300,128),(262,132),(240,150),(214,142),(196,112),(176,100)]);h=f.copy();h[...,3]*=hair;PC['nha%d'%z]=(big(h,(170,52,304,152),1.75),(262-170)*1.75,(134-52)*1.75) # 기준은 정수리 아래
    c=f.copy();c[...,3]*=(~hair&(x<232)&(y<262));PC['nbk%d'%z]=(big(c,(100,90,236,264),1.0),(245-100),(264-90))
# 칼자국: 몸 둘레의 불꽃은 따로 그리므로 지우고, 짧아진 팔 끝에 맞춰 줄이고 내린다
SZ=.92;HAND=(368,183);TO=(366,wy(183)+4);SX={}
for n in XF:
    if n in(0,1,11,3,22,23):continue
    a=XF[n];A=a[...,3].astype(float);r,g,b=(a[...,c].astype(int) for c in range(3));A[(r>b+20)&(x<(262 if n<16 or n>23 else 200))&(y>70)&(y<268)]=0;A[(r>b+20)&(x<302)&(y>100)&(y<178)]=0
    if n<8:A[(x<(330 if n>5 else 300))&(y<255)&((y>(105 if n>5 else 0))|(x<240))]=0
    l,c=nd.label(A>70,np.ones((3,3)));L=range(c+1);sz=nd.sum(A>70,l,L);cy,cx=np.array(nd.center_of_mass(A>70,l,L)).T if c else (0,0);bad=(sz<(1300 if n<24 else 420))&(cx<316)&(cy>75)&(cy<272);bad[0]=False;A[nd.binary_dilation(bad[l],iterations=3)]=0
    l,c=nd.label(A>30,np.ones((3,3)));sz=nd.sum(A>30,l,range(c+1));A[(sz<14)[l]&(l>0)]=0;A[((sz<90)[l])&(x<150)]=0;A[(l==0)&~nd.binary_dilation(l>0,iterations=3)]=0;SX['n%02d'%n]=np.dstack([a[...,:3],A]).astype('uint8')
wd=2040;X=Y=H=1;H=0;J={'r':{},'x':{},'n':{'n%02d'%n:[round(float(wx(a,b)))+MV[0],round(float(wy(b)))+MV[1]] for n,(a,b) in NECK.items()},'h':[HIP['l'][0]+MV[0],HIP['r'][0]+MV[0],260+MV[1]]};O=Image.new('RGBA',(wd,8000));C=[]
def crop(t,n,a,fn):ys,xs=np.nonzero(a[...,3]>5);x0,y0=xs.min(),ys.min();C.append((t,n,a[y0:ys.max()+1,x0:xs.max()+1].clip(0,255).astype('uint8'),fn(int(x0),int(y0))))
for n,a in B.items():crop('r',n,a,lambda u,v:[u+MV[0],v+MV[1]])
for n,(a,ax,ay) in PC.items():crop('r',n,a,lambda u,v:[round(ax-u,1),round(ay-v,1)]) # 조각은 [기준점 x, y]
for n,a in SX.items():crop('x',n,a,lambda u,v:[round(TO[0]+(u-HAND[0])*SZ+MV[0],1),round(TO[1]+(v-HAND[1])*SZ+MV[1],1),SZ])
for t,n,a,e in sorted(C,key=lambda c:-c[2].shape[0]):
    h,w=a.shape[:2]
    if X+w+1>wd:X=1;Y+=H+1;H=0
    O.paste(Image.fromarray(a),(X,Y));J[t][n]=[X,Y,w,h]+e;X+=w+1;H=max(H,h)
O=O.crop((0,0,wd,Y+H+1));O.save(OUT+'/shadow.webp',quality=84,alpha_quality=90,method=6);json.dump(J,open(OUT+'/shadow.json','w'),separators=(',',':'));print(O.size)
if len(sys.argv)>3: # 확인용: 몸, 불꽃, 머리, 칼자국을 게임과 같은 차례로 겹친 그림
    T=Image.new('RGB',(7*285,3*240));g=lambda t,n:O.crop((J[t][n][0],J[t][n][1],J[t][n][0]+J[t][n][2],J[t][n][1]+J[t][n][3]))
    for k,(n,p) in enumerate(FX.items()):
        I=Image.new('RGBA',(760,480),(120,112,104,255));bn='n%02d'%p;nx,ny=J['n'][bn];z=k%3;put=lambda n,X,Y:I.alpha_composite(g('r',n),(max(0,round(X-J['r'][n][4])),max(0,round(Y-J['r'][n][5])+60)))
        put('nbk%d'%z,318,300);r=J['r'][bn+'b'];I.alpha_composite(g('r',bn+'b'),(r[4],r[5]+60));put('nha%d'%z,nx,ny-78);put('nhd',nx,ny+4);m='n%02d'%n
        if m in J['x']:r=J['x'][m];i=g('x',m);I.alpha_composite(i.resize((int(i.width*SZ),int(i.height*SZ))),(max(0,int(r[4])),max(0,int(r[5]+60))))
        T.paste(I.convert('RGB').crop((80,0,650,480)).resize((285,240)),(k%7*285,k//7*240))
    T.save(sys.argv[3]+'/sx.png')
