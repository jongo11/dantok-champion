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
# 걷는 동작: 서 있는 몸을 윗몸과 두 다리로 나눠 게임에서 엉덩이를 축으로 다리를 흔든다
a=P[0];k=K[0];HIP={'l':(234,240),'r':(264,240)};LP={'l':[(224,232),(240,232),(238,262),(232,262),(203,282),(201,304),(177,304),(186,282),(196,262),(212,246)],'r':[(258,232),(285,228),(306,250),(305,265),(298,285),(299,293),(311,303),(278,304),(280,262),(262,254)]}
top=k&~(poly(LP['l'])&(x<229)&(y>238))&~(poly(LP['r'])&(x>271)&(y>234))&(y<264);Q={'t':(np.dstack([a[...,:3],top*255]).astype('uint8'),None)}
for q in 'lr':
    hx,hy=HIP[q];disc=np.hypot(x-hx,y-hy)<11;m=k&poly(LP[q])|disc;c=np.where((disc&~poly(LP[q])|~k)[...,None],np.array([19,14,24]),a[...,:3]);Q[q]=(np.dstack([c,m*255]).astype('uint8'),HIP[q])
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
wd=2040;X=Y=H=1;H=0;J={'r':{},'x':{}};O=Image.new('RGBA',(wd,8000));C=[]
for t,D in(('r',P),('x',XF)):
    for n,a in D.items():ys,xs=np.nonzero(a[...,3]>5);x0,y0=xs.min(),ys.min();C.append((t,n,a[y0:ys.max()+1,x0:xs.max()+1],int(x0),int(y0)))
for q,(a,hip) in Q.items():ys,xs=np.nonzero(a[...,3]>5);x0,y0=xs.min(),ys.min();C.append(('r','00'+q,a[y0:ys.max()+1,x0:xs.max()+1],int(x0),int(y0)))
for t,n,a,x0,y0 in sorted(C,key=lambda c:-c[2].shape[0]):
    h,w=a.shape[:2]
    if X+w+1>wd:X=1;Y+=H+1;H=0
    O.paste(Image.fromarray(a),(X,Y));J[t]['n'+n if isinstance(n,str) else 'n%02d'%n+('b' if t=='r' else '')]=[X,Y,w,h,x0+MV[0],y0+MV[1]];X+=w+1;H=max(H,h)
O=O.crop((0,0,wd,Y+H+1));O.save(OUT+'/shadow.webp',quality=84,alpha_quality=90,method=6);json.dump(J,open(OUT+'/shadow.json','w'),separators=(',',':'));print(O.size)
if len(sys.argv)>3:
    T=Image.new('RGB',(5*400,5*225))
    for k,(n,p) in enumerate(FX.items()):
        I=Image.new('RGBA',(640,360),(120,112,104,255));I.alpha_composite(Image.fromarray(P[p]));I.alpha_composite(Image.fromarray(XF[n])) if len(sys.argv)<5 else 0;T.paste(I.convert('RGB').resize((400,225)),(k%5*400,k//5*225))
    T.save(sys.argv[3]+'/sx.png');T=Image.new('RGB',(4*480,2*480))
    for k,n in enumerate(P):I=Image.new('RGBA',(640,360),(120,112,104,255));I.alpha_composite(Image.fromarray(P[n]));T.paste(I.convert('RGB').crop((150,90,390,330)).resize((480,480),0),(k%4*480,k//4*480))
    T.save(sys.argv[3]+'/sb.png')
