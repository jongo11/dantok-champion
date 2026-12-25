# 강화 5단계 GIF 두 개(공격 art/knight-combo5.gif, 막기 art/knight-guard5.gif)를 불꽃 주먹 기사의 몸(r)과 앞으로 나가는 효과(x)로 나눈다
# 자세마다 넉넉한 둘레를 적어 두고 그 안의 어두운 곳을 몸으로 고른다. 몸은 불투명하게, 흰 불꽃은 밝기만큼 비치게 남긴다
# 장면 번호는 공격이 0~29, 막기가 30~59다. 쓰는 법: python3 tools/10-cut-stage5.py art/knight-combo5.gif art/knight-guard5.gif art [확인용 그림을 둘 폴더]
import sys,json,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
GIF=[Image.open(f) for f in sys.argv[1:3]];OUT=sys.argv[3]+'/soft';MV=(22,-5);FY=309 # MV=다른 기사 그림과 발 위치를 맞추는 이동
def shot(i):G=GIF[i//30];G.seek(i%30);return np.asarray(G.convert('RGB')).astype(float)
y,x=np.mgrid[:360,:640];STAR=(abs(x-593)<34)&(abs(y-304)<26);SM=nd.gaussian_filter(((abs(x-593)<29)&(abs(y-304)<20)).astype(float),3)[...,None];SM=np.clip(SM*1.5,0,1);SN=np.clip(nd.gaussian_filter((np.hypot(x-580,y-299)<13).astype(float),2)*1.5,0,1)[...,None]
def clean(i,a):M,d=(SM,76) if i<31 else (SN,34);return a*(1-M)+a[:,np.clip(x[0]-d,0,639)]*M
S=[clean(i,shot(i)) for i in range(60)] # 오른쪽 아래 표식은 옆 그림으로 덮는다
def poly(p,dx=0,dy=0):m=Image.new('L',(640,360));ImageDraw.Draw(m).polygon([(a+dx,b+dy) for a,b in p],fill=1);return np.asarray(m)>0
HEAD=[(281,160),(282,132),(296,110),(320,97),(352,95),(380,106),(400,130),(405,150),(400,182),(392,214),(372,218),(325,204),(290,184)]
BODY=[(276,186),(290,178),(330,196),(378,212),(372,225),(352,232),(345,250),(368,270),(368,290),(364,309),(328,309),(333,290),(312,304),(296,290),(270,284),(252,309),(226,309),(228,292),(248,262),(262,248),(274,240)]
FRONT=[(243,160),(246,130),(258,104),(284,84),(312,80),(338,90),(362,118),(368,134),(362,165),(357,200),(362,215),(334,226),(326,248),(352,266),(352,290),(354,309),(326,309),(326,290),(304,296),(286,282),(268,292),(252,309),(228,309),(232,288),(250,262),(258,240),(240,220),(236,196),(248,180)]
GUARD=[(261,157),(262,129),(276,107),(300,94),(332,92),(360,103),(380,127),(387,148),(382,180),(372,211),(362,240),(352,262),(360,285),(354,309),(326,309),(328,290),(318,304),(304,304),(290,285),(270,298),(256,309),(230,309),(240,290),(252,262),(264,250),(264,225),(252,190),(254,176)]
IDLE=[(236,160),(238,128),(250,102),(275,80),(305,74),(335,84),(358,110),(368,130),(362,165),(360,200),(356,218),(340,222),(332,232),(332,250),(350,266),(354,285),(354,309),(324,309),(326,288),(306,300),(286,282),(272,292),(256,309),(230,309),(236,285),(248,262),(262,245),(250,215),(240,190),(230,170)]
LIFT=[(243,140),(246,110),(258,88),(282,72),(306,70),(336,84),(358,114),(360,130),(354,170),(350,195),(362,210),(330,212),(318,232),(342,250),(344,270),(328,292),(312,286),(300,284),(286,274),(268,290),(250,310),(224,310),(228,290),(240,262),(252,240),(256,215),(244,190),(240,165)]
# 어두워서 색으로는 안 잡히는 앞다리는 둘레 그대로 채운다
LEG={'G':[(318,250),(344,252),(357,270),(358,287),(348,295),(353,309),(328,309),(328,295),(333,281),(322,268)],'I':[(312,250),(336,250),(348,274),(346,287),(351,309),(328,309),(330,284),(316,268)],'F':[(312,250),(336,252),(349,266),(351,284),(346,294),(353,306),(332,309),(330,298),(333,285),(322,274),(312,268)],'A':[(322,250),(338,252),(354,262),(365,276),(364,288),(357,295),(361,307),(333,309),(333,301),(343,292),(339,281),(326,268)],'L':[(312,234),(322,234),(340,248),(344,259),(338,269),(326,272),(330,284),(317,284),(306,272)]}
# 투구 뒤쪽, 등, 뒷다리의 어두운 곳
DOME={'G':[[(263,155),(263,130),(271,111),(285,99),(304,94),(325,94),(325,162),(270,165)],[(262,165),(285,165),(322,250),(272,250),(268,215),(255,184)],[(260,256),(291,256),(277,284),(271,298),(255,309),(232,309),(241,298),(256,280)],[(300,94),(319,91),(353,101),(375,123),(388,146),(383,180),(372,200),(330,200),(300,180)]],
'I':[[(241,150),(241,130),(252,104),(272,85),(298,77),(318,78),(318,158),(250,165)],[(245,165),(275,160),(290,240),(268,240),(254,205),(238,185)],[(252,267),(272,254),(276,267),(269,292),(255,309),(234,309),(243,295)],[(300,79),(330,87),(355,110),(366,128),(363,150),(358,194),(328,205),(280,186)],[(270,190),(330,205),(332,245),(335,256),(275,256)],[(328,200),(356,196),(352,225),(334,230)]],
'A':[[(283,158),(283,133),(291,114),(305,102),(324,97),(345,97),(345,165),(290,168)],[(280,165),(302,165),(322,250),(279,250),(277,200)],[(272,242),(300,258),(278,280),(266,295),(247,309),(228,309),(232,298),(250,282),(250,266)]],
'F':[[(247,152),(247,130),(258,106),(275,91),(302,82),(320,82),(320,160),(256,165)],[(251,160),(276,160),(290,240),(268,240),(256,210),(252,190)],[(250,254),(281,254),(277,275),(266,294),(257,309),(234,309),(238,298),(252,281)]],
'L':[[(242,140),(245,112),(259,90),(281,77),(303,73),(320,76),(320,155),(250,152)],[(247,150),(290,150),(290,235),(268,240),(264,205),(250,185)],[(251,245),(278,247),(266,275),(260,290),(246,309),(225,309),(230,298),(244,274)]]}
SH={37:(GUARD,-3,-1),50:(GUARD,0,0),51:(GUARD,0,0),**{n:(IDLE,0,0) for n in range(55,60)},5:(FRONT,10,5),14:(LIFT,4,2),15:(LIFT,-1,0),16:(LIFT,0,0),17:(LIFT,6,2)}
SH.update({n:(None,d,0) for n,d in {6:0,7:3,8:0,9:0,10:0,11:3,12:0,13:-6,25:-6,27:-3,29:-3}.items()})
BG=lambda n:np.array([13,14,19.]) if n<30 else np.array([30,33,37.])
def red(a):r,g,b=(a[...,i] for i in range(3));return (r>44)&(r>g*1.55)&(r>b*1.35)&(r<200)
def big(k,n):l,c=nd.label(k,np.ones((3,3)));sz=nd.sum(k,l,range(c+1));return k&(sz>=n)[l]
# 투구: 깨끗하게 보이는 6번과 59번 장면에서 둘레를 따고, 나머지 장면은 투구 그림이 가장 잘 겹치는 자리를 찾아 옮겨 쓴다
HELM={6:[(305,104),(318,96),(332,94),(352,95),(366,100),(378,107),(388,119),(394,130),(399,138),(405,145),(406,155),(403,170),(400,189),(397,205),(388,213),(366,222),(338,212),(315,200),(292,190),(280,186),(276,181),(282,173),(280,165),(279,150),(281,135),(286,122),(295,111)],
59:[(273,80),(290,75),(306,74),(318,78),(330,85),(341,94),(350,105),(356,116),(362,120),(367,126),(367,135),(365,150),(362,170),(360,185),(352,195),(345,199),(329,204),(300,205),(275,190),(250,179),(243,178),(232,170),(238,164),(243,157),(240,148),(238,130),(240,117),(246,104),(258,91)]}
L=[nd.gaussian_filter(np.log(a.max(2)+12),1) for a in S];MOVE={}
def move(n):
    if n in MOVE:return MOVE[n]
    f=6 if n<30 else 59;x0,y0,x1,y1=(290,106,372,172) if f==6 else (250,88,330,154);t=L[f][y0:y1,x0:x1];t=t-t.mean();best=(-9,0,0)
    for dy in range(-34,26):
        for dx in range(-46,34):q=L[n][y0+dy:y1+dy,x0+dx:x1+dx];q=q-q.mean();best=max(best,((q*t).sum()/np.sqrt((q*q).sum()*(t*t).sum()),dx,dy))
    MOVE[n]=best;return best
def helm(n):_,dx,dy=move(n);return poly(HELM[6 if n<30 else 59],dx,dy)
def warm(n): # 망토와 깃털: 바탕은 푸르고 천은 어두운 안쪽까지 붉은 기가 돈다
    a=S[n];r,b=(nd.gaussian_filter(nd.median_filter(a[...,i],3),1.1) for i in (0,2));k=(r-b>(1.5 if n<18 else 9 if n<30 else 2))&(a.max(2)<170)&(a[...,1]<a[...,0]*.86+3)&(x>130)&(x<350)&(y<296)&(y>(44 if 13<n<18 else 54))
    k=nd.binary_opening(k,np.ones((3,3)));k=big(k,200);near=nd.binary_dilation(k,iterations=8);lo=nd.gaussian_filter(a.max(2),.7);ink=near&(nd.grey_closing(lo,(9,9))-lo>45)&(lo<60) # 불꽃과 맞닿은 검은 테두리
    k|=ink;k=nd.binary_closing(k,np.ones((3,3)),iterations=2);h=nd.binary_fill_holes(k)&~k&(a.max(2)<60);return big(k|h,200)
FISTS={5:[(221,197),(397,194)],6:[(394,194)],7:[(394,190)],8:[(315,216)],9:[(300,216)],10:[(330,194)],11:[(401,190)],12:[(401,186)],13:[(349,197)],14:[(240,190),(379,182)],15:[(214,175),(379,171)],16:[(210,166),(379,171)],17:[(236,171),(382,179)],25:[(382,190)],27:[(382,190)],29:[(382,190)],37:[(341,212)],50:[(311,216),(371,194)],51:[(311,216),(371,194)],55:[(270,227),(375,216)],56:[(262,227),(377,216)],57:[(259,227),(377,216)],58:[(255,224),(375,212)],59:[(255,224),(375,212)]}
def lend(n,f,m):d=[move(n)[i]-move(f)[i] for i in (1,2)];m=nd.gaussian_filter(m.astype(float),1)[...,None];S[n]=S[n]*(1-m)+np.roll(S[f],(d[1],d[0]),(0,1))*m # 빛에 가린 곳을 깨끗한 f번 장면으로 되돌린다
for n,f in ((12,7),(10,8),(13,8)):
    dx,dy=[move(n)[i]-move(f)[i] for i in (1,2)];m=helm(n)
    for g in (n,f):u,v=FISTS[g][0];u,v=(u,v) if g==n else (u+dx,v+dy);m&=np.hypot(x-u,(y-v)*(1 if v>195 else .8))>(40 if g==n else 46)
    lend(n,f,nd.binary_erosion(m));
    if f==8:lend(n,f,(x>334+dx)&(x<385)&(y>236)&(y<312))
def body(n):
    p,dx,dy=SH[n];a=nd.median_filter(S[n],(2,2,1));z=poly(p,dx,dy) if p else poly(HEAD,dx,dy)|poly(BODY,dx,dy);lo=a.max(2)
    k=z&(lo>(30 if n<30 else 46))&(lo<165);k=nd.binary_closing(k,np.ones((3,3)),iterations=2)&z;k=big(nd.binary_fill_holes(k),150)
    t={id(FRONT):'F',id(LIFT):'L',id(GUARD):'G',id(IDLE):'I'}.get(id(p),'A');k|=poly(LEG[t],dx,dy)
    h=helm(n);hx,hy=move(n)[1:];up=y<(178 if n<30 else 160)+hy
    for q in DOME[t][1:3]+DOME[t][4:]:k|=poly(q,dx,dy)&(lo<165)
    k=np.where(up,k&h,k)|(h&(lo<165))|(nd.binary_erosion(h,iterations=3)&up);w=warm(n)
    for u,v in FISTS[n]:k&=~((np.hypot(x-u,y-v)<34)&(nd.gaussian_filter(lo,3)>150)&(a[...,0]-a[...,2]<45))
    k|=w;k=big(k,60);k|=nd.binary_fill_holes(k)&(lo<110);return nd.binary_dilation(k,iterations=1)&(y<=FY)
def glow(n):
    a=S[n];bg=BG(n);d=((a-bg)/(255-bg)).max(2).clip(0,1);A=np.clip((d-(.2 if n<30 else .34))*2.8,0,1);A[~big(A>.2,12)&(A<=1)&~nd.binary_dilation(big(A>.2,12),iterations=2)]=0
    if n<18 or n>36 and n not in range(40,50):nt=(a.max(2)-a.min(2)<26);a=np.where(nt[...,None],np.maximum(a,bg*(1-A[...,None])+A[...,None]*np.array([246,247,250.])*np.clip(.45+d*.6,0,1)[...,None]),a) # 흰 불꽃 가장자리가 잿빛으로 뜨지 않게
    q=np.where(A[...,None]>0,(a-bg*(1-A[...,None]))/np.maximum(A[...,None],.01),0).clip(0,255);return q,A
def light(n): # 효과의 빛: 밝기를 그대로 투명도로 옮겨, 어두운 바탕에 놓으면 원본 GIF와 똑같이 보이게 한다
    a=S[n];bg=BG(n)if n<30 else np.array([34,38,43.]);A=((a-bg)/(255-bg)).max(2).clip(0,1);A=np.clip((A-.045)*1.05,0,1);q=np.where(A[...,None]>0,(a-bg*(1-A[...,None]))/np.maximum(A[...,None],.01),0).clip(0,255);return q,A
FIST={37:420,50:399,51:399,5:415,6:412,7:412,8:372,9:372,10:372,11:408,12:408,13:392,14:392,15:384,16:384,17:384,25:404,27:408,29:408} # 이보다 오른쪽 빛은 효과로 보낸다
R={};X={}
for n in SH:
    k=body(n);q,A=glow(n);A=A.copy();r,g,b=(S[n][...,i] for i in range(3))
    A[(r>b*1.4)&(x<350)&~k&(n<18 or n>30)&(np.min([np.hypot(x-u,y-v) for u,v in FISTS[n]],0)>28)]=0 # 떠다니는 불티
    F=FISTS[n];cx,cy=F[-1]
    if n in (8,9,10):A*=np.clip(((374 if n==10 else 352)-x)/24,0,1)
    elif n in FIST:A*=np.maximum(np.clip(((60 if n==37 else 40 if 13<n<17 else 48)-np.hypot(x-cx,(y-cy)*.9))/12,0,1),np.clip((cx-14-x)/16,0,1)) # 주먹 둘레만 둥글게 남긴다
    for u,v in F:
        o=np.hypot(x-u,y-v)<25;h=nd.binary_fill_holes(A>.6)&o&~k;q[h]=S[n][h];A[h]=1 # 불꽃 속의 손가락
    A*=np.clip((300-y)/16,0,1);sh=nd.binary_fill_holes(nd.binary_closing(k|(A>.5),iterations=1))&~k&(A<.6);l,c=nd.label(sh);kk=nd.binary_dilation(k)
    for i in range(1,c+1): # 몸과 불꽃 사이에 갇힌 어두운 틈은 팔과 망토의 안쪽이다
        h=l==i;e=nd.binary_dilation(h)&~h
        if h.sum()<700 and (kk&e).sum()>.3*e.sum():k|=h
    A*=np.clip((y-1)/14,0,1);A=np.where(k,1,A);c=np.where(k[...,None],S[n],q)
    rim=nd.binary_dilation(~k&(A<.5))&k&(S[n].max(2)<70)&(np.min([np.hypot(x-u,y-v) for u,v in FISTS[n]],0)>22);c=np.where(rim[...,None],[20,14,16.],c)
    if n in (8,9,10,12,13,25):e=k&~nd.binary_erosion(k,iterations=3)&helm(n)&(x>375+move(n)[1])&nd.binary_dilation(A<.5,iterations=3);c=np.where(e[...,None],[20,14,16.],c)
    R['n%02db'%n]=np.dstack([c,A*255])
K50=body(50);K27=nd.binary_dilation(body(27),iterations=2)
for n in [*range(7,30),*range(40,51)]:
    q,A=light(n);A=A.copy();a=S[n];m=FIST.get(n,300)
    if n>30: # 막기: 막는 순간의 번쩍임. 몸은 따로 그리므로 주먹 앞쪽과 바닥만 남긴다
        r,g,b=(a[...,i] for i in range(3));soil=nd.binary_closing((a.min(2)>84)&(r-b>8)&(r-b<70)&(y>228)&(y<322)&(x<350),iterations=2);soil=big(soil,90) if n<47 else soil&False
        A*=np.where(y>286,np.clip((x-316)/30,0,1),np.clip((x-398)/22,0,1));A[nd.binary_erosion(K50,iterations=2)]=0;A=np.maximum(A,nd.gaussian_filter(soil.astype(float),.8)*np.clip((a.max(2)-60)/60,0,1)*.97) # 왼쪽 흙먼지는 몸 앞에 불투명하게 남긴다
    elif n>17:
        soil=(a.max(2)-a.min(2)<90)&(a.max(2)>95)&(x>330)&(n>20);soft=nd.gaussian_filter(nd.binary_opening(soil,iterations=1).astype(float),1.2);A=np.maximum(A,soft*np.clip((a.max(2)-80)/70,0,1)*.96)
        r,b=a[...,0],a[...,2];spark=np.clip((r-b-22)/30,0,1)*(A>.3) # 왼쪽에는 금빛 번개와 흙먼지만 남긴다
        A*=np.where(K27,np.clip((a.min(2)-150)/60,0,1),1);left=np.clip(((300 if n<25 else 345)+30-x)/60,0,1);keep=np.where((y>258+(x-150)*.34)&(n<21)&(x<320),1,spark*(n<23)*~K27);A*=1-left*(1-keep);A[red(a)&(x<330)]=0;A[(x<290)&(y<235)]=0 # 왼쪽에 남은 망토 조각과 불꽃 테두리는 지운다
        if n>=25:A[(x<418)&(y>140)&(y<275)]=0
        if n>=23:A[(x<400)&(y<275)&(y>150)&K27]=0
    else: # 크게 키워도 왼쪽이 벽처럼 잘려 보이지 않게 서서히 흐리고, 몸 그림에 있는 주먹은 뺀다
        A*=np.clip((x-m+8)/50,0,1);u,v=FISTS[n][-1];A*=np.clip((np.hypot(x-u,y-v)-32)/16,0,1) if n>10 or n==7 else 1;A[body(n)]=0
    B0=np.maximum(A,light(n)[1]);bg=BG(n);q=((a-bg*(1-B0[...,None]))/np.maximum(B0[...,None],.02)).clip(0,255) # 투명도를 정한 뒤 색을 다시 구해 가장자리가 검게 뜨지 않게 한다
    A*=np.clip((y-1)/14,0,1)*np.clip((639-x)/50,0,1)*np.clip((359-y)/10,0,1);A*=np.clip(nd.gaussian_filter(nd.binary_dilation(big(A>.1,10),iterations=9).astype(float),6)*2-1,0,1)if n>17 and n<30 else nd.binary_dilation(big(A>.1,10),iterations=9);X['n%02d'%n]=np.dstack([q,A*255])
# 걷는 동작: 58번 자세를 윗몸과 두 다리로 나눈다
T=R['n58b'];k=T[...,3]>0;HIP={'l':(262,264),'r':(326,262)};B58=body(58);B58&=~big(red(S[58])&(x<262),60);side=x<294;mid=(abs(x-296)<19)&(y<292);LG=B58&(y>np.where(side,256,248))&~mid&(x>230)&~((S[58].min(2)>150)&(y<276))&~((x<246)&(y<284))
u=T.copy();u[...,3]*=~LG*1.;u[(y>272)&(x>232)&~mid&~((x<262)&red(S[58])),3]=0;R['n58t']=u
for z in 'lr':
    v=T.copy();v[...,3]*=LG&(side if z=='l' else ~side);R['n58'+z]=v
wd=2040;X0=Y0=1;H=0;J={'r':{},'x':{},'h':[HIP['l'][0]+MV[0],HIP['r'][0]+MV[0],HIP['l'][1]+MV[1]]};O=Image.new('RGBA',(wd,8000));C=[]
for t,D in (('r',R),('x',X)):
    for n,a in D.items():
        ys,xs=np.nonzero(a[...,3]>8)
        if len(ys):v,u=int(ys.min()),int(xs.min());C.append((t,n,a[v:ys.max()+1,u:xs.max()+1].clip(0,255).astype('uint8'),[u+MV[0],v+MV[1]]))
for t,n,a,e in sorted(C,key=lambda c:-c[2].shape[0]):
    h,w=a.shape[:2]
    if X0+w+1>wd:X0=1;Y0+=H+1;H=0
    O.paste(Image.fromarray(a),(X0,Y0));J[t][n]=[X0,Y0,w,h]+e;X0+=w+1;H=max(H,h)
O=O.crop((0,0,wd,Y0+H+1));O.save(OUT+'/stage5.webp',quality=86,alpha_quality=92,method=6);json.dump(J,open(OUT+'/stage5.json','w'),separators=(',',':'));print(O.size)
if len(sys.argv)>4: # 확인용: 잘라낸 그림을 밝은 바탕에 놓아 본다
    L=[(t,n) for t in 'rx' for n in J[t]];L.sort();W=Image.new('RGB',(6*330,-(-len(L)//6)*200),(122,112,102))
    for i,(t,n) in enumerate(L):
        c=J[t][n];I=Image.new('RGBA',(660,400),(122,112,102,255));I.alpha_composite(O.crop((c[0],c[1],c[0]+c[2],c[1]+c[3])),(max(0,c[4]),max(0,c[5]+20)));W.paste(I.convert('RGB').resize((330,200)),(i%6*330,i//6*200));ImageDraw.Draw(W).text((i%6*330+4,i//6*200+4),t+n,fill=(255,255,0))
    W.save(sys.argv[4]+'/s5.png');W.crop((0,int(W.height*.45),W.width,W.height)).save(sys.argv[4]+'/s5b.png')
    for f,ns in (('a',('n37b','n50b','n51b','n55b','n57b','n59b','n58t','n58l')),('b',('n05b','n06b','n12b','n17b','n16b','n14b','n27b','n58r'))): # 크게 보기
        W=Image.new('RGB',(2000,1160))
        for i,n in enumerate(ns):
            c=J['r'][n];I=Image.new('RGBA',(660,400),(122,112,102,255));I.alpha_composite(O.crop((c[0],c[1],c[0]+c[2],c[1]+c[3])),(max(0,c[4]),max(0,c[5]+20)));W.paste(I.convert('RGB').crop((150,20,450,340)).resize((500,533)),(i%4*500,i//4*580))
        W.save(sys.argv[4]+'/z%s.png'%f)
