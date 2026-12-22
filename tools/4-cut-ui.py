# 종성님이 준 화면 시안 두 장에서 틀, 버튼, 아이콘을 잘라 art/ui.webp 한 장으로 모은다
# 실행: python3 tools/4-cut-ui.py art/ui-title.png art/ui-fight.png art
import sys,json,numpy as np,scipy.ndimage as nd
from PIL import Image,ImageDraw
A,B=[np.asarray(Image.open(p).convert('RGB')).astype(float) for p in sys.argv[1:3]];OUT=sys.argv[3];P={}
def cham(w,h,c):
    # 모서리를 깎은 상자 모양. c=[왼위, 오른위, 오른아래, 왼아래] 깎는 크기
    y,x=np.mgrid[:h,:w];return (x+y>=c[0])&(w-1-x+y>=c[1])&(w-1-x+h-1-y>=c[2])&(x+h-1-y>=c[3])
def put(n,rgb,a,s=None): P[n]=(np.dstack([np.clip(rgb,0,255),np.where(a==True,255,a*255) if a.dtype!=bool else a*255.]).round().astype(np.uint8),s)
def piece(n,S,b,l,mid,r=None,t=0,bt=0,c=6,fix=(),keep=0):
    """왼쪽 l픽셀 + 글자 없는 가운데 mid(x0,x1) + 오른쪽 r픽셀(없으면 왼쪽을 뒤집음). fix=글자가 걸친 곳을 가운데 색으로 덮기"""
    x0,y0,x1,y1=b;C=S[y0:y1];M=C[:,mid[0]:mid[1]];m=M if keep else np.repeat(M.mean(1,keepdims=True),4,1);L=C[:,x0:x0+l].copy()
    for (u0,v0,u1,v1) in fix:
        q=m.mean(1)[v0-y0:v1-y0,None];w=u1-u0;p=L[v0-y0:v1-y0,max(0,u0-x0-2):u0-x0].mean(1)[:,None] if u0>x0+2 else q;k=np.linspace(0,1,w)[None,:,None];L[v0-y0:v1-y0,u0-x0:u1-x0]=p*(1-k)+q*k
    R=C[:,x1-r:x1] if r else L[:,::-1];I=np.concatenate([L,m,R],1);put(n,I,cham(I.shape[1],I.shape[0],c if isinstance(c,list) else [c]*4),[l,r or l,t,bt]);return I
def diff(S,b,bg,th=26,grow=0,near=None):
    """배경색과 다른 덩어리만 남긴다"""
    x0,y0,x1,y1=b;C=S[y0:y1,x0:x1];d=np.abs(C-(bg if np.ndim(bg)==3 else np.array(bg,float))).max(2);k=d>th;l,n=nd.label(k,np.ones((3,3)));sz=nd.sum(k,l,range(1,n+1));k=l==1+np.argmax(sz);k=nd.binary_fill_holes(k)
    if grow:k=nd.binary_dilation(k,iterations=grow)
    return C,k
# --- 단추 ---
piece('gold',A,(25,1041,731,1158),76,(130,180),None,36,36)
bl=piece('blue',A,(25,1175,369,1262),52,(318,331),35,32,30);piece('red',A,(387,1175,731,1262),50,(442,462),None,32,30)
def tone(n,f):
    a,s=P['blue'];I=a[...,:3].astype(float);k=I[...,2]>I[...,0]+6;v=(I@[.3,.59,.11])[...,None];P[n]=(np.dstack([np.where(k[...,None],np.clip(f(v),0,255),I).round().astype(np.uint8),a[...,3]]),s)
tone('gray',lambda v:v*np.array([.86,.80,.74]));tone('kakao',lambda v:np.clip(np.array([254,226,20])*(.62+v/108*.42),0,255))
piece('guard',B,(24,1092,365,1315),45,(172,186),None,48,48,7);piece('attack',B,(391,1092,734,1315),46,(538,546),None,48,48,7,fix=[(427,1228,437,1264)])
# --- 판 ---
S=A.copy()
for y0,y1 in((861,871),(927,937)):
    for y in range(y0,y1):k=(y-y0+1)/(y1-y0+1);S[y,60:700]=S[y0-1,60:700]*(1-k)+S[y1,60:700]*k
S[800:990,59:300]=np.nan
for y in range(800,990):q=S[y,300:360].mean(0);p=S[y,55:59].mean(0);k=np.clip(np.arange(241)/60,0,1)[:,None];S[y,59:300]=p*(1-k)+q*k
for y in range(714,1025): # 가운데 띠의 양끝은 평균색으로 이어지게 하고, 왼쪽 조각도 그 색으로 끝낸다
    q=S[y,290:520].mean(0);e=np.clip(np.minimum(np.arange(230),np.arange(230)[::-1])/40,0,1)[:,None];S[y,290:520]=q+(S[y,290:520]-q)*e
    if y>=734:
        u0=62 if y<796 else 59;p=S[y,u0-4:u0].mean(0) if y<990 else S[y,u0:u0+2].mean(0);k=(np.arange(75-u0)+1)[:,None]/(75-u0)
        if 734<=y<990:S[y,u0:75]=p*(1-k)+q*k
        elif y<1003:S[y,65:75]=S[y,65:75]*(1-(np.arange(10)+1)[:,None]/10)+q*(np.arange(10)+1)[:,None]/10
I=piece('panel',S,(25,714,731,1025),50,(290,520),None,100,44,3,keep=1)
low=I[-44:];mid=I[150:230];I2=np.concatenate([low[::-1],mid,low]);put('paper',I2,cham(I2.shape[1],I2.shape[0],[3]*4),[50,50,44,44])
piece('scroll',A,(137,324,620,390),31,(220,224),32,0,0,0)
a,s=P['scroll'];h,w=a.shape[:2];k=np.zeros((h,w),bool);k[6:h-5]=1;k[1:h-1,2:19]=1;k[1:h-1,w-22:w-3]=1;k[:3,2:4]=0;k[-3:,2:5]=0;a[...,3]=k*255
piece('name',A,(105,31,247,102),2,(107,114),42,0,0,0)
a,s=P['name'];h,w=a.shape[:2];y,x=np.mgrid[:h,:w];a[...,3]=((w-1-x)>=np.abs(y-34)*.75-1)*((y>1)&(y<h-3)|(x>w-28))*255
piece('coinbar',A,(640,36,732,97),2,(641,648),20,18,18,[0,7,7,0])
piece('wood',B,(24,36,299,118),32,(88,92),None,34,34,4,fix=[(43,57,56,101)])
piece('tag',B,(50,115,234,174),30,(196,206),None,22,26,3)
piece('score',B,(583,36,732,118),2,(592,664),30,34,34,[0,3,3,0])
a,s=P['score'];a[22:64,-30:-20,:3]=a[22:64,3:4,:3]
piece('hpbar',B,(429,500,596,543),15,(548,572),17,0,0,0)
a,s=P['hpbar'];h,w=a.shape[:2];a[...,3]=cham(w,h,[13,13,13,13])*255
# --- 네모 액자(얼굴 자리) ---
def ring(n,b,t,c):
    x0,y0,x1,y1=b;C=A[y0:y1,x0:x1].copy();h,w=C.shape[:2];v=np.linspace(0,1,h-2*t)[:,None,None];C[t:h-t,t:w-t]=np.array([74,62,60])*(1-v)+np.array([44,36,38])*v;put(n,C,cham(w,h,[c]*4),[t+4]*4)
ring('fr',(26,27,106,106),9,7);ring('fr1',(125,806,177,858),6,5);ring('fr2',(125,872,177,924),6,5);ring('fr3',(125,938,177,990),6,5)
# --- 아이콘 ---
def icon(n,S,b,bg,th=26,g=0): C,k=diff(S,b,bg,th,g);put(n,C,k)
def rows(S,b,x0,x1): return np.repeat(S[b[1]:b[3],x0:x1].mean(1)[:,None],b[2]-b[0],1)
def disc(n,S,b,cx,cy,rx,ry):
    x0,y0,x1,y1=b;y,x=np.mgrid[y0:y1,x0:x1];put(n,S[y0:y1,x0:x1],((x-cx)/rx)**2+((y-cy)/ry)**2<=1)
disc('coin1',A,(582,34,642,97),611,65,28.6,30);disc('coin2',B,(503,34,587,118),545,75.5,38.6,40);disc('coin3',B,(680,127,714,162),696.7,144.5,14.8,16.2)
b=(68,1141,170,1262);icon('shield',B,b,rows(B,b,172,186),30);b=(428,1142,540,1258);icon('sword',B,b,rows(B,b,538,546),30)
b=(77,1193,124,1242);icon('gear',A,b,rows(A,b,318,331),26);a,_=P['gear'];C=a[...,:3].astype(float);y,x=np.mgrid[:49,:47];a[...,3][((x-23)**2+(y-24)**2<60)]=0
b=(464,1193,515,1242);icon('cup',A,b,rows(A,b,442,462),26)
for i,b in enumerate([(56,804,120,864),(62,870,113,928),(62,937,113,987)]):icon(f'medal{i+1}',A,b,rows(A,b,290,340) if i!=1 else rows(A,b,290,340),40)
b=(44,56,90,100);icon('heart1',B,b,rows(B,b,88,92),18);b=(231,56,277,100);icon('heart0',B,b,rows(B,b,88,92),14)
b=(329,31,427,126);C=B[b[1]:b[3],b[0]:b[2]];put('pause',C,cham(98,95,[24]*4)&(np.mgrid[:95,:98][0]>2)&(np.mgrid[:95,:98][0]<92)&(np.mgrid[:95,:98][1]>2)&(np.mgrid[:95,:98][1]<95))
b=(187,1217,244,1271);C=B[b[1]:b[3],b[0]:b[2]].copy();C[9:42,13:45]=C[9:42,9:13].mean(1)[:,None];put('key',C,cham(57,54,[8]*4)&(np.mgrid[:54,:57][1]>0))
def glyph(n,b):
    C=A[b[1]:b[3],b[0]:b[2]];v=C.max(2);lo=np.median(v);k=np.clip((v-lo-14)/(np.percentile(v,97)-lo-24),0,1);put(n,np.full(C.shape,255.),k)
glyph('snd',(22,1296,62,1332));glyph('exit',(608,1296,644,1332))
# --- 제목 글자: 금빛 바깥 선 안쪽만 ---
x0,y0,x1,y1=88,164,672,318;C=A[y0:y1,x0:x1];r,g,bb=C[...,0],C[...,1],C[...,2]
line=(r>205)&(g>140)&(r-bb>60);dark=(r<100)&(g<48)&(bb<48)&(r>g+14);k=nd.binary_closing(np.pad(line|dark,6),iterations=1)[6:-6,6:-6]
out=~(line);lab,n=nd.label(out);edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0};bg=np.isin(lab,list(edge));k=~bg;l,n=nd.label(k,np.ones((3,3)));sz=nd.sum(k,l,range(1,n+1));k=np.isin(l,[i+1 for i,v in enumerate(sz) if v>3000])
hole=nd.binary_opening((r>95)&(r<215)&(g<120)&(bb<95)&(np.mgrid[y0:y1,x0:x1][1]>208)&(np.mgrid[y0:y1,x0:x1][1]<262)&(np.mgrid[y0:y1,x0:x1][0]>212)&(np.mgrid[y0:y1,x0:x1][0]<266));l,n=nd.label(hole);hole=l==1+np.argmax(nd.sum(hole,l,range(1,n+1)));k&=~nd.binary_dilation(hole,iterations=1);put('logo',C,k)
# --- 닌자: 검은 테두리 바깥을 지운다 ---
x0,y0,x1,y1=450,440,656,672;C=A[y0:y1,x0:x1];z=lambda *q:[(X/4+440-x0,Y/4+350-y0) for X,Y in q];im=Image.new('L',(x1-x0,y1-y0));d=ImageDraw.Draw(im)
d.polygon(z((58,668),(92,668),(165,735),(150,640),(132,620),(136,530),(158,470),(200,410),(330,374),(450,378),(600,455),(632,480),(605,530),(612,612),(690,650),(700,668),(800,662),(842,750),(740,790),(832,825),(745,895),(640,888),(590,850),(585,940),(560,1010),(560,1070),(606,1130),(606,1180),(632,1262),(536,1266),(530,1235),(480,1200),(410,1138),(370,1140),(330,1190),(328,1256),(208,1256),(208,1190),(205,1110),(270,1048),(180,980),(190,920),(60,765)),fill=1)
m=np.asarray(im)>0;v=C.max(2);sat=v-C.min(2);bgc=(v>58)&(sat<44)|(C[...,1]>C[...,0]+8)&(v>50);bgc&=~((C[...,2]>C[...,0]+6)&(v<110));seed=~m
free=bgc&m;l,n=nd.label(free|seed);k=m&~(l==l[0,0])
for X,Y in z((625,740),(700,800),(640,740)):
    j=l[int(Y),int(X)]
    if j:k&=~(l==j)
im=Image.new('L',(x1-x0,y1-y0));ImageDraw.Draw(im).polygon(z((66,674),(92,680),(130,712),(170,762),(222,836),(278,890),(218,962),(188,905),(150,862),(68,768)),fill=1)
xx=np.mgrid[:y1-y0,:x1-x0][1];rb=Image.new('L',(x1-x0,y1-y0));e=ImageDraw.Draw(rb)
e.polygon(z((590,612),(640,622),(684,642),(690,682),(735,676),(790,668),(790,695),(836,745),(750,755),(715,780),(640,797),(545,775),(600,750),(652,725),(625,705),(594,672)),fill=1);e.polygon(z((540,768),(600,788),(650,820),(700,823),(745,800),(790,803),(828,828),(800,850),(745,888),(650,888),(600,850),(550,815)),fill=1)
low=np.mgrid[:y1-y0,:x1-x0][0];rz=(xx>598/4+10-20)&(low>610/4-90)&(low<900/4-90)&(xx>598/4-10);k=np.where(rz,False,k)|(np.asarray(rb)>0);k=nd.binary_opening(k,iterations=1)|(np.asarray(im)>0);l,n=nd.label(k);k=l==1+np.argmax(nd.sum(k,l,range(1,n+1)));put('ninja',C,k)
print({n:(v[0].shape[1],v[0].shape[0]) for n,v in P.items()})
# --- 한 장으로 모으기 ---
W=1024;X=Y=H=1;J={};O=np.zeros((2048,W,4),np.uint8)
for n in sorted(P,key=lambda n:-P[n][0].shape[0]):
    a,s=P[n];h,w=a.shape[:2]
    if X+w+1>W:X=1;Y+=H+2;H=0
    a=a.copy();O[Y:Y+h,X:X+w]=a;J[n]=[X,Y,w,h]+(s or []);X+=w+2;H=max(H,h)
O=O[:Y+H+1];Image.fromarray(O).save(OUT+'/ui.webp',lossless=True,quality=100,method=6);json.dump(J,open(OUT+'/ui.json','w'),separators=(',',':'));print(O.shape)
