# 픽셀바나나로 그린 새 주인공(art/knight-new/poses)을 몸, 투구, 방패, 칼로 나눠 art/hero.webp, hero.json으로 모은다. 실행: python3 tools/16-cut-hero.py
# 자리는 예전 기사 그림과 같은 좌표(발 가운데 318, 303)로 적고, 한 점은 예전 그림의 1.2점(.24칸)이다
# json: r=조각 [x, y, 너비, 높이, 놓을 x, y, 점 크기], f=[투구 [회전, 목 x, y, 좌우], 칼 [날밑, 끝], 방패 [x, y, 반너비, 반높이, 회전, 뒷면]], m=갈아입을 몸의 부위 지도(body와 같은 규칙)
import json,glob,os,numpy as np,scipy.ndimage as nd
from PIL import Image,ImageDraw
Z=1.2;O8=np.ones((3,3))
HELM=[(36,15),(175,15),(170,95),(166,104),(162,126),(157,130),(140,142),(138,143),(120,138),(104,133),(96,127),(94,121),(88,119),(82,119),(76,117),(68,112),(70,104),(72,92),(70,76),(66,77),(52,78),(38,63)]
SWORD=[(81,170),(87,174),(82,182),(111,198),(133,216),(133,220),(113,220),(103,210),(75,194),(74,202),(66,201),(66,196)];POM=[(43,167),(52,167),(53,172),(55,173),(54,179),(43,179)]
SH=(178,163.5,29,39,0)
# h 투구, w 칼 조각들, s 방패(타원 또는 다각형), H 목 자리 [회전, x, y], W 칼 [날밑, 끝], S 방패 자리(그림의 점), top 방패보다 투구가 앞
T={
 'stand':dict(h=HELM,w=[SWORD,POM],s=SH,H=[0,115,142],W=[77,187,131,218]),
 'raise':dict(h=HELM,w=[[(12,43),(30,53),(57,101),(66,96),(70,103),(56,111),(43,123),(36,122),(36,113),(43,110),(30,88),(12,64)],[(64,132),(72,132),(75,140),(66,143)]],s=SH,H=[0,115,142],W=[53,110,14,46]),
 'upcut':dict(h=HELM,w=[[(242,64),(236,80),(206,111),(171,137),(176,144),(171,150),(164,143),(147,125),(150,120),(156,122),(161,126),(205,81),(224,68)],[(130,152),(139,152),(141,160),(132,164),(129,158)]],s=SH,H=[0,115,142],W=[162,135,239,67]),
 'slam':dict(h=[(55,20),(135,20),(180,93),(178,110),(173,125),(168,142),(157,151),(144,160),(140,159),(112,144),(103,135),(101,128),(90,129),(82,125),(73,117),(80,109),(80,92),(84,75),(55,72)],w=[[(136,180),(146,182),(142,191),(186,200),(206,205),(222,217),(218,222),(196,223),(180,218),(138,208),(136,213),(129,213),(129,197)],[(98,185),(105,185),(106,194),(98,194)]],s=SH,H=[6.5,119,155],W=[135,198,219,218]),
 'guard':dict(h=HELM,w=[[(38,177),(56,170),(71,169),(72,178),(63,180),(67,205),(71,218),(66,236),(56,229),(51,216),(52,208),(47,184),(42,187),(38,186)],[(44,144),(53,144),(54,152),(45,152)]],s=(174.5,145.5,31.6,42.6,0),H=[0,115,142],W=[55,177,65,234]),
 'hurt':dict(h=[(18,36),(105,38),(143,46),(153,72),(160,90),(153,111),(144,113),(142,116),(104,124),(94,119),(92,122),(84,121),(80,128),(72,128),(72,115),(66,107),(58,90),(38,95),(18,88)],w=[SWORD,POM],s=[(162,56),(175,44),(195,42),(215,56),(233,85),(230,108),(215,119),(200,117),(187,109),(191,98),(183,91),(172,93),(162,72)],S=[197,80,29,41,-38,1],H=[-28,129,133],W=[77,187,132,219]),
}
# 뒷걸음질 베기(06)만 1.155배 작게 그려져서 게임에서 그만큼 키운다
SMALL=1.155;ST=dict(h=HELM,w=[SWORD,POM],s=SH,H=[0,115,142],W=[77,187,131,218])
T.update({'walk-a':ST,'walk-b':ST,
 'slash':dict(h=HELM,w=[[(159,164),(166,168),(163,176),(200,186),(243,209),(243,214),(222,215),(200,208),(160,195),(158,200),(150,200),(150,190)],[(123,176),(130,176),(130,182),(123,182)]],s=[(143,144),(148,137),(155,129),(162,131),(170,145),(173,160),(170,178),(166,177),(164,167),(158,165),(152,172),(146,168)],S=[152,153,22,28,0,1],H=[0,115,142],W=[157,182,242,211]),
 'thrust':dict(h=HELM,w=[[(180,136),(189,136),(189,144),(236,143),(248,151),(236,159),(189,159),(189,167),(180,167)],[(156,149),(163,149),(163,159),(156,159)]],s=(64.3,176,21.8,27,0),H=[0,115,142],W=[184,151,247,151]),
 'overhead':dict(h=HELM,w=[[(40,16),(46,20),(52,36),(51,48),(53,70),(55,92),(66,91),(66,100),(52,103),(33,105),(28,102),(28,94),(38,95),(32,40),(34,28)],[(45,128),(54,129),(55,137),(45,138)]],s=SH,H=[0,115,142],W=[47,99,40,18]),
 'sweepback':dict(z=1.2*SMALL,cx=125,h=[(97+(x-71)/SMALL,165+(y-142)/SMALL) for x,y in HELM],w=[[(79,182),(86,182),(92,195),(98,210),(92,211),(88,203),(48,221),(30,230),(14,230),(14,224),(28,212),(60,200),(84,191)],[(110,184),(115,185),(115,190),(110,190)]],s=(189.5,167.5,20.5,32.6,-6),H=[0,135,165],W=[89,197,16,226]),
})
LOW=[(x,y+(5 if y>125 else 0)) for x,y in HELM]
T.update({
 'jump-up':dict(h=HELM,w=[[(25,21),(34,30),(42,38),(45,55),(49,64),(57,96),(66,96),(68,102),(62,107),(34,114),(31,107),(42,103),(36,82),(27,56),(20,42),(20,36)],[(54,132),(62,132),(64,141),(55,143)]],s=(191.3,146,26.6,39.8,0),S=[191,146,26,40,0,1],H=[0,115,142],W=[49,103,25,23]),
 'jump-down':dict(h=HELM,w=[[(42,180),(50,179),(62,185),(73,196),(72,201),(66,201),(61,197),(40,228),(26,239),(18,244),(19,235),(24,221),(54,188),(42,185)],[(69,169),(76,169),(78,176),(70,177)]],s=(190.4,151,23.8,36,-8),S=[190,151,23,36,-8,1],H=[0,115,142],W=[57,190,20,241]),
 'spin-back':dict(h=[(106,30),(138,30),(141,45),(165,64),(171,82),(171,102),(166,121),(162,126),(150,129),(126,135),(100,134),(84,130),(74,122),(71,118),(74,108),(67,98),(67,82),(74,69),(80,59),(98,46)],H=[0,122,140],flip=1,noshield=1,clear=[[(200,154),(250,136),(253,155),(236,170),(209,177)]]),
 'dual-air':dict(h=[(237-x,y+(4 if y>100 else 0)) for x,y in HELM],H=[0,122,145],flip=1),
 'dual-side':dict(h=[(124,13),(198,13),(199,62),(165,61),(164,75),(165,95),(169,112),(167,118),(152,121),(134,122),(130,118),(129,124),(118,132),(88,146),(82,145),(66,126),(66,110),(58,96),(58,80),(66,65),(82,49),(100,38),(122,36)],H=[0,117,144],flip=1),
 'dual-land':dict(h=LOW,H=[3,115,146],clear=[[(172,171),(176,175),(167,184),(161,184),(161,178)]],patch=[[(61,178),(66,176),(76,185),(73,189),(66,187),(58,181)]]),
 'dual-leap':dict(h=HELM,H=[0,115,142]),
 'dual-crouch':dict(h=[(118,52),(140,28),(180,26),(202,45),(202,57),(222,66),(236,98),(237,112),(230,130),(219,155),(205,162),(192,169),(175,161),(160,149),(150,133),(142,131),(134,119),(134,113),(142,105),(142,82),(120,81)],H=[12,174,162],cx=138,fy=232,patch=[[(107,190),(112,186),(118,192),(118,198),(112,199)],[(180,178),(186,174),(207,189),(201,199),(195,198)]]),
})
def tidy(im,t):
    """게임이 불꽃 칼날을 그리는 동작에서 남은 칼날 토막과 방패를 지운다. clear=비움, patch=둘레 색으로 메움"""
    for p in t.get('clear',[]):im[poly(p)]=0
    if t.get('noshield'):
        c=im[...,:3].astype(int);red=(c[...,0]>c[...,1]*2.2)&(c[...,0]>c[...,2]*1.5)&(c[...,0]>70);red=big(red,60);ink=(c.max(-1)<46)&nd.binary_dilation(red,O8,iterations=2)
        y,x=np.mgrid[:256,:256];im[(x<76)&(y>106)&(y<197)&~red&~ink&~poly([(58,128),(66,117),(76,115),(82,130),(80,150),(60,156),(46,156),(43,146),(52,138)])]=0;im[~big(im[...,3]>0,60)]=0
    for p in t.get('patch',[]):
        m=nd.binary_dilation(poly(p));good=~m&(im[...,3]>0)&(im[...,:3].max(-1)>30);gold=(im[...,0]>150)&(im[...,2]<130);i=nd.distance_transform_edt(~(good&~gold),return_distances=False,return_indices=True);im[m]=im[i[0],i[1]][m]
    return im
DARK='idle','punch','hook','guard','final'
# 예전 장면 이름을 새 그림에 잇는다. 끝에 ^가 붙으면 공중이라 높이도 예전 투구 자리에 맞춘다
MAP={'a16':'raise','a17':'overhead',**{f'a{i}':'slash' for i in range(18,22)},'a22':'stand',**{f'a{i}':'guard' for i in range(23,28)},
 **{f'b{i:02d}':'hurt' for i in(6,8,9,11,12,13,14)},'b15':'stand','b16':'stand','b18':'stand',**{f'c{i:02d}':'stand' for i in range(15)},**{f'd{10+i}':('walk-a','walk-b')[i//4%2] for i in range(15)},
 'e08':'overhead','e10':'raise','e12':'raise','e13':'upcut',**{f'e{i}':'slam' for i in(14,15,16,18,20,21,22)},'e23':'slash','e25':'stand','f07':'overhead','f09':'upcut','f21':'slash','g05':'overhead','g06':'raise','g20':'slash','g21':'thrust',
 'h07':'sweepback','h08':'thrust','h09':'upcut','h18':'overhead','i09':'jump-up^','i11':'upcut^','i12':'upcut^','i21':'slam','j05':'slash','j07':'jump-down^','j09':'jump-down^','j11':'jump-up^','j13':'jump-up^','j15':'slam','j21':'slam',
 'k05':'dual-crouch','k06':'dual-side^','k08':'spin-back^','k09':'spin-back^','k11':'spin-back^','k12':'dual-air^','k23':'slash','l06':'dual-crouch','l07':'spin-back','l09':'dual-side^','l12':'dual-air^','l14':'dual-land','l22':'dual-land','m04':'dual-leap^','m05':'dual-leap^','m09':'dual-crouch','m16':'dual-crouch','m20':'dual-crouch'}
MAP.update({'d'+str(10+i):('walk-a','stand','walk-b','stand')[i*4//15] for i in range(15)})
HOP={'d'+str(10+i):-3 for i in range(15) if i*4//15%2}
# 5단계 검은 기사: 장면마다 [그림, 옮길 x]
DMAP={'n05':'guard','n06':'guard','n07':'hook','n08':'hook','n09':'punch','n10':'hook','n11':'punch','n12':'hook','n13':'punch','n14':'punch+','n15':'hook','n16':'guard','n17':'idle','n27':'final','n29':'final','n37':'idle','n50':'guard','n51':'guard+',**{f'n{i}':'idle' for i in range(55,60)}}
OLDF={}
for f in('knight','combo','flame'):OLDF.update(json.load(open(f'art/{f}.json'))['f'])
def neck(H):
    if len(H)>3:return H[1],H[2]
    a=np.radians(H[0]);return 310+H[1]+6*np.cos(a)-76*np.sin(a),120+H[2]+6*np.sin(a)+76*np.cos(a)
def poly(p):
    m=Image.new('1',(256,256));ImageDraw.Draw(m).polygon(p,fill=1);return np.asarray(m).copy()
def oval(cx,cy,rx,ry,r=0):
    y,x=np.mgrid[:256,:256];a=np.radians(r);u=(x-cx)*np.cos(a)+(y-cy)*np.sin(a);v=(y-cy)*np.cos(a)-(x-cx)*np.sin(a);return (u/rx)**2+(v/ry)**2<=1
def big(m,n):l,k=nd.label(m,O8);z=np.bincount(l.ravel());z[0]=0;return (z>=n)[l]
def cut(im,t):
    """조각마다 가린 자리를 나눈다. 앞에 있는 순서: 칼, 방패, 투구, 몸"""
    al=im[...,3]>0;left=al.copy();P={}
    for k in'wsh':
        v=t.get(k);
        if not v:continue
        m=np.any([poly(p) for p in v],0) if k=='w' else oval(*v) if len(v)==5 and not isinstance(v[0],tuple) else poly(v);m&=left;P[k]=m;left&=~m
    b=big(left,40);P['b']=b;return P
def fill(im,P):
    """몸에서 칼, 방패, 투구에 가렸던 자리를 둘레 색으로 메운다. 꾸미기 장비가 원래 장비보다 조금 작을 때 구멍이 보이지 않는다"""
    b=P['b'];gone=np.any([P[k] for k in P if k!='b'],0) if len(P)>1 else b&False;add=gone&nd.binary_closing(np.pad(b,13),iterations=12)[13:-13,13:-13]|gone&nd.binary_dilation(b,iterations=3)
    good=b&(im[...,:3].max(-1)>45);i=nd.distance_transform_edt(~good,return_distances=False,return_indices=True);o=np.zeros_like(im);o[b]=im[b];o[add]=im[i[0],i[1]][add];o[add,3]=255;return o,add
def regions(o,add):
    """부위 지도. 빨강=부위*24 (1 윤곽 2 쇠 3 가죽 4 천 6 쇠판 아래 테 7 천 끝단), 초록=밝기, 파랑=망토에서 아래 끝까지의 거리*4"""
    al=o[...,3]>0;c=o[...,:3].astype(float);r,g,b=c[...,0],c[...,1],c[...,2];M=c.max(-1);ink=al&(M<46);red=al&~ink&(r>g*1.9)&(r>b*1.5);brown=al&~ink&~red&(r>b*1.35);met=al&~ink&~red&~brown
    l,k=nd.label(brown,O8)
    for j,s in enumerate(nd.find_objects(l),1): # 쇠에 묻은 녹은 쇠로 본다
        s=tuple(slice(max(0,q.start-2),q.stop+2) for q in s);a=l[s]==j;ring=nd.binary_dilation(a,O8)&~a
        if a.sum()<40 and (met[s]&ring).sum()>(ink[s]&ring).sum():brown[s]&=~a;met[s]|=a
    lab=np.where(ink,1,np.where(met,2,np.where(brown,3,np.where(red,4,0))));L=np.zeros(al.shape)
    for q in(2,3,4):
        a=lab==q
        if a.sum()>30:lo,hi=np.percentile(M[a],[4,97]);L[a]=np.clip(.14+(M[a]-lo)/max(20,hi-lo)*(.6 if q==4 else .8),0,1)
    up=lambda a,n:np.concatenate([a[n:],np.zeros((n,a.shape[1]),bool)]);edge=ink|~al
    near=np.any([up(edge,q) for q in(1,2)],0);t=big(nd.binary_opening((lab==2)&near,np.ones((1,4))),8);lab[t]=6
    cloth=big((lab==4)|ink&nd.binary_dilation(lab==4),300);bot=np.any([up(~al,q) for q in range(1,6)],0);lab[big((lab==4)&cloth&bot,6)]=7
    run=np.zeros(256);D=np.full(al.shape,63.)
    for y in range(255,-1,-1):run=np.where(al[y],run+1,0);D[y]=np.where(cloth[y],run*Z,63)
    m=np.dstack([lab*24,np.round(L*15)*17,np.clip(D,0,63)*4,al*255]).astype(np.uint8);m[~al]=0;return m
def trim(a):y,x=np.nonzero(a[...,3]);return a[y.min():y.max()+1,x.min():x.max()+1],int(x.min()),int(y.min())
X0=lambda x,z=Z,c=119:round(318+(x-c)*z,2)
Y0=lambda y,z=Z,f=226:round(303+(y-f)*z,2)
def main():
    G={};F={}
    g=lambda n:np.asarray(Image.open(glob.glob(f'art/knight-new/poses/*-{n}.png')[0]).convert('RGBA')).copy()
    for n in DARK:G['dark-'+n,'b']=trim(g('dark-'+n))
    # 검은 기사의 걷기: 걷는 그림의 앞다리를 가져와 검은 기사의 색으로 바꾼다
    a,d=g('stand'),g('dark-idle');yx=np.mgrid[:256,:256];leg=(yx[0]>180)&(yx[1]>=134-(yx[0]-180)*.05)&~oval(178,163.5,30,40);both=(yx[0]>120)&(a[...,3]>0)&(d[...,3]>0)&(yx[1]>60)&(yx[1]<170);tone={}
    for c in np.unique(a[both][:,:3],axis=0):q,k=np.unique(d[both&(a[...,:3]==c).all(-1)],axis=0,return_counts=True);tone[tuple(c)]=q[k.argmax()]
    for n in('walk-a','walk-b'):
        w=g(n);o=d.copy();o[leg]=0;m=leg&(w[...,3]>0);o[m]=[tone.get(tuple(c[:3]),(40,36,40,255)) for c in w[m]];G['dark-'+n,'b']=trim(o)
    for f in sorted(glob.glob('art/knight-new/poses/*.png')):
        n=os.path.basename(f)[3:-4]
        if n not in T:
            if n[:4]!='dark':print('자리표 없음',n)
            continue
        im=np.asarray(Image.open(f).convert('RGBA')).copy();im[im[...,3]<128]=0;t=T[n];im=tidy(im,t);z=t.get('z',Z);P=cut(im,t);o,add=fill(im,P);G[n,'b']=trim(o);G[n,'m']=trim(regions(o,add))
        for k in'hsw':
            if k in P:q=im.copy();q[~P[k]]=0;G[n,k]=trim(q)
        s=t.get('S') or (t.get('s') and [*t['s'],0]);w=t.get('W');X=lambda x:X0(x,z,t.get('cx',119));Y=lambda y:Y0(y,z,t.get('fy',226));F[n]=[[t['H'][0],X(t['H'][1]),Y(t['H'][2]),t.get('flip',0)],w and [X(w[0]),Y(w[1]),X(w[2]),Y(w[3])],s and [X(s[0]),Y(s[1]),round(s[2]*z,1),round(s[3]*z,1),s[4],s[5]]]
    # 검은 기사의 주먹에 붙는 흰 불꽃 여섯 장면
    for f in range(6):
        o=np.zeros((30,22,4),np.uint8);ph=f*2*np.pi/6
        for y in range(30):
            u=(29.5-y)/30;c=10.5+np.sin(u*5-ph)*3.2*u;w=9*min(1,(u+.03)*5)**.5*(1-u)**.75*(1+.22*np.sin(u*13-ph*2))
            for x in range(22):
                d=abs(x-c)/max(w,.01)
                if d<=1:q=d+u*.55;o[y,x]=(255,255,255,255) if q<.62 else (255,236,170,255) if q<.95 else (246,176,72,255)
        G['fire'+str(f),'b']=(o,0,0)
    W=1536;x=y=1;H=0;O=np.zeros((9000,W,4),np.uint8);R={};M={};zc=lambda n:(T.get(n,{}).get('z',Z),T.get(n,{}).get('cx',119),T.get(n,{}).get('fy',226))
    for (n,k),(a,ox,oy) in sorted(G.items(),key=lambda q:-q[1][0].shape[0]):
        h,w=a.shape[:2]
        if x+w+1>W:x=1;y+=H+1;H=0
        O[y:y+h,x:x+w]=a;(M if k=='m' else R)[n if k=='m' else n+':'+k]=[x,y,w,h,X0(ox,*zc(n)[:2]),Y0(oy,zc(n)[0],zc(n)[2]),round(zc(n)[0],3)];x+=w+1;H=max(H,h)
    O=O[:y+H+1];Image.fromarray(O).save('art/hero.webp',lossless=True,quality=100,method=5,exact=True);B={}
    for n,v in MAP.items():
        p=v.rstrip('^')
        if p in F:X,Y=neck(OLDF[n]['H'] if isinstance(OLDF[n],dict) else OLDF[n][0]);B[n]=[p,round(np.clip(X-F[p][0][1],-90,90)),round(Y-F[p][0][2]) if v[-1]=='^' else HOP.get(n,0)]
    for n,v in DMAP.items():B[n]=['dark-'+v.rstrip('+'),6 if v[-1]=='+' else 0,0]
    json.dump({'r':R,'f':F,'m':M,'p':B},open('art/hero.json','w'),separators=(',',':'));print(O.shape,len(F),'빠진 장면',sorted(set(MAP)-set(B)))
def fist():
    """5단계 주먹 불꽃 효과만 stage5 그림에서 따로 모은다"""
    J=json.load(open('art/stage5.json'));A=Image.open('art/stage5.webp').convert('RGBA');W=2048;x=y=1;H=0;O=Image.new('RGBA',(W,6000));X={}
    for n,(a,b,w,h,ox,oy) in sorted(J['x'].items(),key=lambda q:-q[1][3]):
        if x+w+1>W:x=1;y+=H+1;H=0
        O.paste(A.crop((a,b,a+w,b+h)),(x,y));X[n]=[x,y,w,h,ox,oy];x+=w+1;H=max(H,h)
    O=O.crop((0,0,W,y+H+1));O.save('art/fist-fx.webp',quality=88,alpha_quality=94,method=6);json.dump(X,open('art/fist-fx.json','w'),separators=(',',':'));print('fist',O.size)
if __name__=='__main__':main();fist()
