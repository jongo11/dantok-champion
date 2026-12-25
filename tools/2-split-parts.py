# 프레임마다 투구, 칼, 방패, 망토를 떼어 내고 한 장의 그림으로 모은다
import numpy as np,json,sys;from PIL import Image,ImageDraw;from scipy import ndimage as nd
G,OUT=sys.argv[1:3];CB=sys.argv[3:]==['combo'];OUT+='/soft' # combo: 30콤보 강화 평타만 따로 art/combo.webp로 모은다
HP=[(224,40),(315,40),(390,100),(389,170),(370,179),(356,199),(346,202),(300,187),(290,181),(281,181),(252,174),(250,115),(224,115)]
# 이름: 투구 [회전, x, y], 칼 [날밑 x, y, 끝 x, y], 방패 [x, y, 반지름 x, y, 회전, 뒷면이 보임]
T={'a16':[[-6,-16,-1],[229,159,173,90],[405,195,31,50,-12,0]],'a17':[[-4,-4,2],[280,140,225,50],[405,207,30,48,-12,0]],'a18':[[-1,33,17],[378,263,450,278],[401,235,24,36,0,1]],'a19':[[1,33,17],[372,275,445,288],[408,231,26,36,0,1]],'a20':[[3,33,16],[352,270,419,280],[408,223,27,36,0,1]],'a21':[[4,31,14],[308,265,383,297],[425,225,16,48,0,0]],'a22':[[4,29,12],[289,249,347,293],[425,220,23,50,0,0]],
'a23':[[5,33,19],[260,237,265,313],[432,218,34,51,0,0]],'a24':[[3,33,19],[259,235,211,300],[430,220,34,51,0,0]],'a25':[[3,33,22],[259,237,213,300],[430,220,34,51,0,0]],'a26':[[5,30,19],[258,242,242,313],[424,220,34,51,0,0]],'a27':[[5,24,15],[260,248,275,317],[418,220,35,51,0,0]],
'b06':[[0,0,-2],[289,233,353,233],[395,213,20,30,0,0]],'b08':[[-32,-61,-10],[255,223,313,257],[377,165,28,48,-35,1]],'b09':[[-35,-69,-8],[237,237,308,263],[369,160,29,47,-38,1]],'b11':[[-30,-70,1],[215,239,281,287],[357,157,31,45,-50,1]],'b12':[[-28,-70,4],[215,245,282,290],[360,165,31,45,-50,1]],'b13':[[-26,-50,8],[245,247,308,285],[378,190,30,46,-38,1]],'b14':[[-14,-27,7],[265,255,337,279],[387,210,28,49,-25,1]],'b15':[[-2,-3,8],[281,251,359,263],[390,228,28,50,-8,1]],'b16':[[12,22,13],[309,243,381,241],[397,239,27,47,8,1]],'b18':[[11,20,9],[302,247,377,245],[399,240,17,52,8,1]]}
T.update({} if CB else json.load(open(G+'/e.json'))) # 강한 공격
yy,xx=np.mgrid[:360,:640]
# 숨쉬기 프레임은 첫 장의 위치를 기준으로 투구, 칼, 방패가 움직인 만큼을 찾아낸다
C0=[[0,2,7],[277,254,340,291],[394,226,32,49,0,0]]
gr=lambda n:np.asarray(Image.open(f'{G}/{n}.png').convert('RGB').convert('L')).astype(float)
if not CB:
    c0=gr('c00');boxes=[((xx>262)&(xx<385)&(yy>75)&(yy<175)),((xx>268)&(xx<342)&(yy>236)&(yy<294)&(abs((yy-254)-(xx-277)*.587)<16)),(((xx-394)/32)**2+((yy-226)/49)**2<1)]
for t in range(0 if CB else 15):
    g=gr(f'c{t:02d}');mv=[]
    for bx in boxes:
        py,px=np.where(bx);v=c0[py,px];mv.append(min((np.minimum(abs(g[py+dy,px+dx]-v),60).mean(),abs(dx)+abs(dy),dx,dy) for dx in range(-9,10) for dy in range(-10,11))[2:])
    h,w,q=mv;T[f'c{t:02d}']=[[0,2+h[0],7+h[1]],[277+w[0],254+w[1],340+w[0],291+w[1]],[394+q[0],226+q[1],32,49,0,0]]
# 걷기 프레임은 칼의 기울기와 방패의 너비도 바뀌므로 함께 찾는다
def fit(g,bx,ox,oy,opts,near,rng):
    py,px=np.where(bx);v=c0[py,px];X,Y=px-ox,py-oy;best=(1e9,)
    for rot,k in opts:
        c,s=np.cos(np.radians(rot)),np.sin(np.radians(rot));U=(X*k*c-Y*s+ox+.5).astype(int);V=(X*k*s+Y*c+oy+.5).astype(int)
        for dx in range(near[0]-rng,near[0]+rng+1):
            for dy in range(near[1]-rng,near[1]+rng+1):best=min(best,(np.minimum(abs(g[V+dy,U+dx]-v),60).mean(),dx,dy,rot,k))
    return best
pw=(0,0)
for t in range(10,10 if CB else 25):
    g=gr(f'd{t:02d}');h=fit(g,boxes[0],310,120,[(r,1) for r in(-2,0,2)],(0,0),12);w=fit(g,boxes[1],277,254,[(r,1) for r in range(-40,17,3)],pw,14);q=fit(g,boxes[2],394,226,[(0,k) for k in(.7,.76,.82,.88,.94,1,1.06,1.12,1.18)],(0,0),16);pw=w[1:3]
    c,s=np.cos(np.radians(w[3])),np.sin(np.radians(w[3]));gx,gy=277+w[1],254+w[2]
    T[f'd{t:02d}']=[[h[3],2+h[1],7+h[2]],[gx,gy,round(gx+63*c-37*s),round(gy+63*s+37*c)],[394+q[1],226+q[2],round(32*q[4]),49,0,0]]
    print(t,*[[round(float(e),2) for e in z] for z in(h,w,q)])
if CB:T=json.load(open(G+'/combo.json'))
out={};info={}
def keep(a,m):o=a.copy();o[~m]=0;return o
for n,(H,W,S) in T.items():
    a=np.asarray(Image.open(f'{G}/{n}.png')).copy();a[a[...,3]<128]=0;a[...,3]=np.where(a[...,3]>0,255,0);on=a[...,3]>0
    d,dx,dy=H;c,s=np.cos(np.radians(d)),np.sin(np.radians(d));m=Image.new('L',(640,360));ImageDraw.Draw(m).polygon([((x-310)*c-(y-120)*s+310+dx,(x-310)*s+(y-120)*c+120+dy) for x,y in HP],fill=1);mh=np.asarray(m)>0
    gx,gy,tx,ty=W;L=np.hypot(tx-gx,ty-gy);ux,uy=(tx-gx)/L,(ty-gy)/L;u=(xx-gx)*ux+(yy-gy)*uy;v=-(xx-gx)*uy+(yy-gy)*ux;mw=((u>3)&(u<L+6)&(abs(v)<13))|((abs(u)<=6)&(abs(v)<21))
    sx,sy,rx,ry,rt,bk=S;c,s=np.cos(np.radians(rt)),np.sin(np.radians(rt));p=(xx-sx)*c+(yy-sy)*s;q=-(xx-sx)*s+(yy-sy)*c;ms=(p/(rx+3*(bk==0)))**2+(q/(ry+3*(bk==0)))**2<=1
    r,g,b=(a[...,i].astype(int) for i in range(3));mx=a[...,:3].max(2).astype(int);sat=mx-a[...,:3].min(2)
    fx=((b>r+45)&(g>r+45)&~mh)|((mx>225)&(sat<60)&~mh&(xx>330)&(n in('a18','a19','a20','a23')))|((r>200)&(b<120)&(n in('b06','b08','b09'))) # 칼자국과 불꽃은 몸에 남긴다
    if n[0] in 'hij':fx&=False
    if n=='b06':ms&=False
    if bk:ms&=~((r>g+22)&(r>85)&(mx<190)&(xx<sx+4)) # 방패 뒤의 손은 남긴다
    s_=on&ms&~fx&~(mh&(bk==1));w_=on&mw&~s_&~fx&~(mh&(n not in('a17','e08','e10','e12','f07','f09','g05','g06','h09','h18','j07','j11','j13')));h_=on&mh&~s_&~w_&~fx;rest=on&~s_&~w_&~h_
    B=keep(a,rest)
    # 떼어 낸 자리는 가장 가까운 몸 색으로 채운다. 투구 자리는 목 둘레만 채운다
    hole=s_|w_|(h_&nd.binary_dilation(rest,iterations=9)&(yy>dy+165));src=~(s_|w_|h_|fx);i,j=nd.distance_transform_edt(~src,return_distances=False,return_indices=True);B[hole]=a[i[hole],j[hole]];B[hole&(B[...,3]==0)]=0
    B[s_]=0
    l,k=nd.label(B[...,3]>0,np.ones((3,3)));sz=nd.sum(B[...,3]>0,l,range(k+1));B[np.isin(l,np.where(sz<45)[0])&~fx]=0
    R,GG,BB=(B[...,i].astype(int) for i in range(3));cl=(B[...,3]>0)&(R>GG*1.42)&(BB>GG*.72)&(R>46)&~fx
    cl=nd.binary_opening(cl,iterations=1)|(cl&nd.binary_dilation(nd.binary_opening(cl,iterations=1),iterations=2))
    out[n+'b']=keep(B,(B[...,3]>0)&~cl);out[n+'c']=keep(B,cl);out[n+'w']=keep(a,w_);out[n+'h']=keep(a,h_)
    if s_.any():out[n+'s']=keep(a,s_)
    info[n]=[H,W,S]
R={};x=y=rh=0;WD=1536;S=Image.new('RGBA',(WD,8192))
for n,a in sorted(out.items(),key=lambda t:-np.ptp(np.where(t[1][...,3])[0])):
    ys,xs=np.where(a[...,3]);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;w,h=x1-x0,y1-y0
    if x+w>WD:x=0;y+=rh;rh=0
    S.paste(Image.fromarray(a[y0:y1,x0:x1]),(x,y));R[n]=[int(v) for v in(x,y,w,h,x0,y0)];x+=w;rh=max(rh,h)
S=S.crop((0,0,WD,y+rh));al=np.asarray(S)[...,3]>0;P=S.convert('RGB').quantize(255,method=Image.Quantize.MEDIANCUT,dither=0);p=np.asarray(P).copy();p[~al]=255;Q=Image.fromarray(p,'P');Q.putpalette(P.getpalette()[:765]+[0,0,0]);Q.info['transparency']=255;Q.convert('RGBA').save(OUT+('/combo.webp' if CB else '/knight.webp'),lossless=True,quality=100,method=6)
if CB: # 칼자국은 화면이 커서 절반 크기로 줄여 담는다
    import glob,os;X={};x=y=rh=0;S2=Image.new('RGBA',(1536,2048))
    for p in sorted(glob.glob(G+'/[f-j]*x.png')):
        im=Image.open(p).convert('RGBa').resize((320,180),Image.BOX).convert('RGBA');a=np.asarray(im).copy();a[a[...,3]<14]=0;ys,xs=np.where(a[...,3]);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;w,h=x1-x0,y1-y0
        if x+w>1536:x=0;y+=rh+2;rh=0
        S2.paste(Image.fromarray(a[y0:y1,x0:x1]),(x,y));X[os.path.basename(p)[:3]]=[int(v) for v in(x,y,w,h,x0*2,y0*2)]+[2];x+=w+2;rh=max(rh,h)
    S2=S2.crop((0,0,1536,y+rh));S2.save(OUT+'/../combo-slash.webp',quality=80,alpha_quality=85,method=6);json.dump({'r':R,'f':info,'x':X},open(OUT+'/combo.json','w'),separators=(',',':'));print(S.size,S2.size);sys.exit()
# 강한 공격의 칼자국과 흙먼지는 반투명이라 따로 모은다
X={};x=y=rh=0;WX=1536;S2=Image.new('RGBA',(WX,4096))
for n in sorted(T):
    if n[0]!='e':continue
    a=np.asarray(Image.open(f'{G}/{n}f.png')).copy();a[a[...,3]<14]=0;ys,xs=np.where(a[...,3])
    if len(ys)<40:continue
    x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;w,h=x1-x0,y1-y0
    if x+w>WX:x=0;y+=rh+2;rh=0
    S2.paste(Image.fromarray(a[y0:y1,x0:x1]),(x,y));X[n]=[int(v) for v in(x,y,w,h,x0,y0)];x+=w+2;rh=max(rh,h)
S2=S2.crop((0,0,WX,y+rh));S2.save(OUT+'/../slash.webp',quality=82,alpha_quality=85,method=6);print(S2.size)
json.dump({'r':R,'f':info,'x':X},open(OUT+'/knight.json','w'),separators=(',',':'));print(S.size)
