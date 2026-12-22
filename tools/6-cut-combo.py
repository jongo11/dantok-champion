# 30콤보 강화 평타 GIF 두 개: 기사 자세(f##, g##)와 칼자국(f##x, g##x)을 나눠 배경을 지운다
# 칼자국이 다리를 덮는 장면은 몸을 자르지 않고, 덮인 곳이 없는 같은 자세(f21, g20)의 몸 위에 칼자국만 얹는다
# 쓰는 법: python3 tools/6-cut-combo.py 보통공격.gif 강한공격.gif 폴더, 다음에 python3 tools/2-split-parts.py 폴더 art combo
from PIL import Image,ImageDraw;import numpy as np,sys,json
from scipy import ndimage as nd
SRC={'f':Image.open(sys.argv[1]),'g':Image.open(sys.argv[2])};OUT=sys.argv[3];MV={'f':(40,-11),'g':(32,-1)} # 다른 GIF와 발 위치를 맞추는 이동
# 자세: 투구를 숨쉬기 첫 장에 맞춘 값 [x, y, 회전], 칼 [날밑 x, y, 끝 x, y], 방패 [x, y, 반지름 x, y, 뒤에 있음] (GIF 좌표)
E={'f07':[[-55,-9,-1],[200,122,199,8],[362,215,33,52,0]],'f09':[[-21,7,5],[355,197,466,108],[338,240,23,47,1]],'f21':[[-15,13,8],[343,260,456,297],[342,228,18,38,1]],
'g05':[[-32,-8,1],[204,128,200,20],[376,215,30,49,0]],'g06':[[-20,-7,4],[218,126,133,72],[383,219,28,49,0]],'g20':[[16,14,9],[368,254,480,284],[366,222,37,50,1]],'g21':[[8,12,8],[358,245,476,243],[367,226,36,48,1]]}
# 칼자국: 장면마다 밑에 깔 자세와 그 자세에서 투구가 옮겨 간 거리
FX={'f07':('f07',0,0),'f09':('f09',0,0),'f10':('f21',2,-1),'f12':('f21',0,1),'f14':('f21',1,0),'f16':('f21',1,1),'f18':('f21',1,0),'f20':('f21',1,0),
'g06':('g06',0,0),'g08':('g20',-1,2),'g10':('g20',-2,2),'g12':('g20',0,0),'g14':('g20',-1,1),'g17':('g20',0,0),'g19':('g20',0,0),'g21':('g21',0,0)}
HP=[(224,40),(315,40),(390,100),(389,170),(370,179),(356,199),(346,202),(300,187),(290,181),(281,181),(252,174),(250,115),(224,115)]
# 별, 번개, 흙먼지가 겹치는 다리와 망토의 윤곽. 가려진 곳은 옆의 색으로 메운다
LEG={'f21':[[(244,255),(281,262),(284,285),(270,298),(250,302),(236,303),(235,314),(213,314),(214,304),(226,296),(238,278)],[(280,258),(307,258),(309,292),(303,299),(296,293),(290,299),(282,293)],[(306,256),(331,260),(337,272),(331,284),(328,302),(337,306),(337,314),(310,314),(313,300),(308,280)]],
'g06':[[(210,232),(236,238),(242,266),(218,264)],[(238,268),(264,270),(260,292),(248,303),(230,303),(230,297)]],
'g20':[[(262,248),(300,248),(300,275),(292,290),(270,294),(258,294),(247,303),(227,303),(230,294),(244,288),(256,270)],[(298,245),(326,245),(324,290),(316,297),(308,289),(300,295)],[(320,245),(352,250),(354,278),(342,282),(339,294),(343,303),(317,303),(322,288),(322,265)]],
'g21':[[(258,252),(296,250),(294,275),(272,294),(254,295),(246,304),(225,304),(230,294),(244,288),(252,270)],[(294,245),(322,245),(320,290),(312,297),(304,289),(296,295)],[(315,245),(345,250),(354,268),(350,283),(340,285),(341,304),(317,304),(320,285)]]}
SPARK={'g20':[(292,57,10),(375,104,12)],'g21':[(286,57,10),(390,124,14)]} # 투구에 붙은 불티 [x, y, 반지름]
def turn(h): # 숨쉬기 첫 장 기준 값을 투구 조각의 [회전, x, y]로 바꾼다
    c,s=np.cos(np.radians(h[2])),np.sin(np.radians(h[2]));X,Y=312-317,127-136;return [h[2],round(X*c-Y*s+317+h[0]-310),round(X*s+Y*c+136+h[1]-120)]
def helm(d,dx,dy):
    c,s=np.cos(np.radians(d)),np.sin(np.radians(d));m=Image.new('L',(640,360));ImageDraw.Draw(m).polygon([((x-310)*c-(y-120)*s+310+dx,(x-310)*s+(y-120)*c+120+dy) for x,y in HP],fill=1);return np.asarray(m)>0
y,x=np.mgrid[:360,:640];disk=lambda r:(lambda a,b:a*a+b*b<=r*r)(*np.mgrid[-r:r+1,-r:r+1])
def shot(n):SRC[n[0]].seek(int(n[1:]));return np.asarray(SRC[n[0]].convert('RGB')).astype(int)
def poly(n):
    m=Image.new('L',(640,360));d=ImageDraw.Draw(m)
    for p in LEG.get(n,[]):d.polygon(p,fill=1)
    return np.asarray(m)>0
def cols(a):r,g,b=(a[...,i] for i in range(3));mx,mn=a.max(2),a.min(2);return r,g,b,mx,mx-mn
BG={k:np.median(shot(k+'00')[10:60,10:120].reshape(-1,3),0) for k in SRC}
def save(a,A,n):
    dx,dy=MV[n[0]];q=np.zeros((360+80,640+80,4),'uint8');q[40+dy:400+dy,40+dx:680+dx]=np.dstack([a.clip(0,255),A]).astype('uint8');Image.fromarray(q[40:400,40:680]).save(f'{OUT}/{n}.png')
M={}
for n in sorted(E,key=lambda n:n!='f21'):
    h,W,Q=E[n];a=shot(n);r,g,b,mx,sat=cols(a);bg=BG[n[0]];H=turn(h);mh=helm(*H);inn=nd.binary_erosion(mh,iterations=5)&(y>70+H[2]+20)
    gx,gy,tx,ty=W;L=np.hypot(tx-gx,ty-gy);ux,uy=(tx-gx)/L,(ty-gy)/L;u=(x-gx)*ux+(y-gy)*uy;v=-(x-gx)*uy+(y-gy)*ux;blade=(u>-4)&(u<L+3)&(abs(v)<13)&(abs(v)<(L+4-u)*.8)|(abs(u)<8)&(abs(v)<25);grip=(abs(v)<9)&(u>-52)&(u<0)
    sx,sy,rx,ry,bk=Q;sh=((x-sx)/(rx+2))**2+((y-sy)/(ry+2))**2<1
    cyan=(b>r+34)&(g>r+30)&~inn;hot=(r>175)&(g>125)&(b<g-45)&~blade&~grip&~mh&~((abs(u)<16)&(abs(v)<30));buckle=(x>270)&(x<330)&(y>225)&(y<272);hot&=~buckle
    if n=='f07':hot|=(x>214)&(y<75)&(r>g+8)&(g>b+20)&(y<62-(300-x)*.55+6)
    if n=='f09':hot|=(b<g-25)&(r>120)&(y<125)|(mx>215)&(sat<60)&(y<150)&(x>350)&~blade|(x>355)&(y<190)&~blade
    if n=='g06':hot|=((r>g+6)&(g>b+12)|(mx>238))&(x<176)|(abs(y-84)<4)&(x<262)&(r>140)&(g>105)
    if n in('f07','f09'):hot|=(r>b+14)&(r>=g)&(g>=b)&(mx<150)&(y<150)&~mh&~blade&(r<g*1.7)&((x>255) if n=='f07' else (x>350)|(y<95))
    dust=(r>=g)&(g>=b)&(r-g<30)&(r-b>12)&(mx>55)&((y>238)&(x<222)|(x>405)&(y>200)|(y>246)&(x>352))&~blade&(n in('g20','g21'))
    fx=(cyan|hot|dust);fx=nd.binary_dilation(fx,iterations=1)&~(blade&(sat<45))&~inn if n in('f09','f07') else nd.binary_dilation(fx,iterations=2)&~inn&~(blade&(sat<45)&(mx>60))
    red=(r>g*1.42)&(b>g*.72)&(r>46);hull=mh|blade|grip|sh|red&(x<330)|((x>(140 if n in('f07','f09') else 185))&(x<(362 if n[0]=='f' else 400))&(y>100)&(y<(318 if n[0]=='f' else 307)));leg=poly(n)
    if n in('f21','g20','g21'):hull&=(y<252)|leg|sh|blade|red&(x<230)&(y<285)
    for X,Y,R in SPARK.get(n,[]):near=np.hypot(x-X,y-Y)<R;hull&=~(near&((Y<60)&(y<Y+5)|(r>g*1.35)&(b<g*.85)|(mx<62)));fx|=near&(r>g*1.35)&(b<g*.85)&((Y<60)|(b<60))
    con=nd.binary_opening(((mx>=58)|(sat>=24)&(r>b+4))&~fx&hull,iterations=1)|(inn&(mx>58))
    k=hull&~fx&(nd.distance_transform_edt(~con)<=3.4)
    k=nd.binary_closing(np.pad(k,9),iterations=2)[9:-9,9:-9];arm=nd.binary_closing(np.pad(k,14),disk(10))[14:-14,14:-14]&(mx<62)&(y>150)&(y<285)&(x>205)&(x<372)
    # 별과 번개가 가린 몸의 작은 구멍을 메운다
    k=nd.binary_fill_holes(k|arm|leg&fx|blade&(u>L*.45)&(n in('f21','g20','g21')));l,_=nd.label(k,np.ones((3,3)));k=l==1+np.argmax(nd.sum(k,l,range(1,l.max()+1)))
    k=nd.gaussian_filter(k.astype(float),.9)>.5;c=a.copy();bad=k&(fx|blade&(u>L*.6)&((mx<62)&(abs(v)<8)|(r>b+8)|cyan)&(n in('f21','g20','g21')))&~inn;i,j=nd.distance_transform_edt(bad|~k,return_distances=False,return_indices=True);c[bad]=a[i[bad],j[bad]]
    ed=k&~nd.binary_erosion(k);c[ed&(mx<75)&(sat<22)]=(10,7,10)
    if n=='f09': # 칼자국에 가린 깃털 장식은 같은 자세의 것을 가져온다
        ka,ca=[nd.shift(z,t,order=0) for z,t in((M['f21'][0],(-6,-6)),(M['f21'][5],(-6,-6,0)))];add=ka&(y<118)&(x<322)&~nd.binary_erosion(k,iterations=3);c[add]=ca[add];k|=add
    save(c,k*255,n);M[n]=(k,mh,inn,blade,L,c)
for n,(p,ox,oy) in FX.items():
    a=shot(n);r,g,b,mx,sat=cols(a);bg=BG[n[0]];f=int(n[1:]);sf=lambda m:nd.shift(m.astype('uint8'),(oy,ox),order=0)>0;k,mh,inn,blade,L,_=M[p];k,mh,inn,blade=map(sf,(k,mh,inn,blade));same=n==p
    red=(r>g*1.4)&(b>g*.7)&(r>40);red=nd.binary_dilation(nd.binary_opening(red,iterations=1),iterations=3)&(x<345)&(r>g*1.15)&(b>g*.6)
    cyan=(b>r+30)&(g>r+30);hot=(r>165)&(g>105)&(b<g-32);white=(mx>236)&(sat<45)
    keep=(cyan|hot|white&(x>300)&(f in(8,10,12,14))|(n[0]=='g')&(y>272)&(r-b>10)&(r-g<32)&(mx>60)&~blade)&~nd.binary_dilation(inn,iterations=3)
    keep|=nd.binary_closing(keep,disk(2))&~mh
    soil=(n[0]=='g')&(r>=g)&(g>=b-2)&(r-g<36)&(r-b>10)&(mx>72)&(y>225)|(n[0]=='f')&(r>=g)&(r-g<36)&(r-b>10)&(mx>72)&(y>240)&(x>400)&(f<20)
    if same:keep&=~k|cyan
    else:
        gx,gy=E[p][1][:2];guard=(np.hypot(x-gx-ox,y-gy-oy)<30)&~cyan;belt=(x>265)&(x<330)&(y>228)&(y<270)&~cyan;keep&=~(guard|belt) if f not in(8,10) or n[0]=='f' else True
    A=((a-bg)/(255.-bg)).max(2);d=A;A=np.clip((d-.05)*2.1,0,1);A=np.where(A<.06,0,np.maximum(A,d));A=np.where(nd.binary_opening(soil),np.maximum(A,.96),A);A[nd.binary_dilation(k,iterations=2)&~keep]=0;A[red&~cyan]=0
    A[(y>225)]*=np.clip((556-x)/36.,0,1)[y>225]
    l,_=nd.label(A>.15,np.ones((3,3)));sz=nd.sum(A>.15,l,range(l.max()+1));A[(sz<7)[l]&(l>0)]=0
    q=np.where(A[...,None]>0,(a-bg*(1-A[...,None]))/np.maximum(A[...,None],.01),0);A=np.where((x<4)|(x>635),0,A);A2=nd.shift(A,(-oy,-ox),order=0);q=nd.shift(q,(-oy,-ox,0),order=0);save(q,A2*255,n+'x')
def mv(n):
    h,W,Q=E[n];H=turn(h);dx,dy=MV[n[0]];return [[H[0],H[1]+dx,H[2]+dy],[W[0]+dx,W[1]+dy,W[2]+dx,W[3]+dy],[Q[0]+dx,Q[1]+dy,Q[2],Q[3],0,Q[4]]]
json.dump({n:mv(n) for n in E},open(OUT+'/combo.json','w'))
