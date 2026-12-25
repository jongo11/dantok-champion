# 꾸미기 장비를 만들어 art/gear.webp 한 장으로 모은다. 실행: python3 tools/7-cut-gear.py art
# 새로 그리지 않고, 종성님이 준 몬스터 그림(foes.webp)의 투구와 무기를 기사(knight.webp)의 투구, 방패와 짜 맞춘다. 그래서 그림체가 게임과 같다
import sys,json,numpy as np,scipy.ndimage as nd
from PIL import Image,ImageDraw
OUT=sys.argv[1];FJ=json.load(open(OUT+'/foes-old.json'));M=FJ.pop('M');FI=Image.open(OUT+'/foes-old.webp').convert('RGBA');KR=json.load(open(OUT+'/soft/knight.json'))['r'];KI=Image.open(OUT+'/soft/knight.webp').convert('RGBA');S={}
foe=lambda n:FI.crop((FJ[n][0],FJ[n][1],FJ[n][0]+FJ[n][2],FJ[n][1]+FJ[n][3]));kni=lambda n:KI.crop((KR[n][0],KR[n][1],KR[n][0]+KR[n][2],KR[n][1]+KR[n][3]))
INK=(20,17,27,255)
def keep(im,p): # 다각형 안쪽만 남긴다
    m=Image.new('L',im.size);ImageDraw.Draw(m).polygon(p,fill=255);a=np.array(im);a[np.asarray(m)==0]=0;return Image.fromarray(a)
def lone(im): # 떨어져 나온 부스러기를 없앤다
    a=np.array(im);l,n=nd.label(a[...,3]>0,np.ones((3,3)))
    if n>1:s=np.bincount(l.ravel())[1:];a[~np.isin(l,1+np.nonzero(s>s.max()*.12)[0])]=0
    return Image.fromarray(a)
def edge(im,w=1): # 잘린 자리를 검은 윤곽으로 닫는다
    a=np.pad(np.array(im),((w,w),(w,w),(0,0)));m=a[...,3]>0;e=nd.binary_dilation(m,np.ones((3,3)),iterations=w)&~m;a[e]=INK;return Image.fromarray(a)
def size(im,k,ky=None): # 가장자리가 흐려지지 않게 크기를 바꾼다
    w,h=max(1,round(im.width*k)),max(1,round(im.height*(ky or k)));a=np.array(im).astype(float);a[...,:3]*=a[...,3:]/255;f=lambda c:np.asarray(Image.fromarray(c.astype(np.float32)).resize((w,h),Image.LANCZOS));p=np.dstack([f(a[...,i]) for i in range(4)]);A=np.maximum(p[...,3:],1);return Image.fromarray(np.dstack([np.clip(p[...,:3]/A*255,0,255),np.where(p[...,3]>127,255,0)]).astype(np.uint8))
def turn(im,deg):
    a=im.resize((im.width*4,im.height*4),0).rotate(deg,Image.NEAREST,expand=True);return size(a,.25)
def ramp(im,cols,m=None,g=1): # 밝기는 그대로 두고 색만 바꾼다. 붓 자국과 흠집이 살아 있다
    a=np.array(im);c=a[...,:3]/255;L=(c@np.array([.35,.5,.15]))**g;C=np.array([[int(h[i:i+2],16) for i in(1,3,5)] for h in cols],float);t=np.linspace(0,1,len(C));n=np.dstack([np.interp(L,t,C[:,i]) for i in range(3)]);q=a[...,3]>0
    if m is not None:q=q&m
    a[q,:3]=n[q];return Image.fromarray(a)
GOLD=['#120a08','#5a3410','#b87a1e','#eebc48','#fff0b4','#fffbe8'];STEEL=['#0c0e16','#2c3648','#66788f','#a4b6cc','#e2ecf8','#ffffff'];BRONZE=['#120a08','#4a2a16','#94602c','#cf9a50','#f4d594','#fff4d8'];RED=['#12060a','#4a0e18','#98202a','#d8463c','#f79a72','#ffe0c0'];BLUE=['#080a1c','#152a5c','#2a55a8','#4f8ae0','#a4d0ff','#f0faff']
def put(cv,im,x,y): cv.alpha_composite(im,(round(x),round(y)))
# ===== 투구. 눈 사이 가운데를 기사 투구의 눈(119.5, 98)에 맞춘다. z=그림 한 점이 기사 그림 몇 점인지 =====
def trim(im): return im.crop(im.getbbox())
EX={}
def helm(id,im,ex,ey,z): im=edge(lone(im));EX['h_'+id]=ex+1;S['h_'+id]=(im,ex+1-30.5/z,ey+1+52/z,.2*z)
helm('plume',keep(foe('b_dark'),[(0,0),(210,0),(210,95),(185,100),(185,133),(176,139),(170,171),(155,174),(138,174),(108,158),(96,140),(70,136),(45,126),(45,140),(0,140)]),145,118,1.14)
helm('dragon',keep(foe('b_demon'),[(0,0),(242,0),(242,116),(207,126),(206,160),(199,168),(196,186),(186,201),(170,206),(150,212),(122,200),(112,186),(92,172),(76,170),(71,132),(30,125),(0,120)]),158,151,.96)
helm('skull',keep(foe('b_reaper'),[(15,0),(200,0),(200,146),(186,150),(170,158),(150,178),(135,182),(100,170),(70,152),(50,152),(28,130),(15,60)]),139,106,.9)
helm('pot',keep(foe('b_skel'),[(0,0),(130,0),(130,100),(118,122),(100,130),(98,148),(75,152),(52,146),(44,128),(28,126),(5,118)]),80,100,1.2)
v=keep(foe('b_valk'),[(115,0),(249,0),(249,60),(252,80),(250,130),(240,156),(224,161),(205,161),(180,150),(165,138),(148,134),(146,100),(130,92),(116,60)]);d=ImageDraw.Draw(v)
for x,w in((193,8),(231,5)):
    for r,c in((3,(24,58,84,255)),(1.6,(58,176,220,255)),(0,(190,250,255,255))):d.ellipse([x-w/2-r,106-2-r*.7,x+w/2+r,106+2+r*.7],fill=c)
helm('samurai',v,212,106,1.2)
# 기사 투구에서 깃을 떼어 낸 바탕
def shell():
    a=np.array(kni('c00h'));c=a[...,:3].astype(int);im=Image.new('L',(160,157));ImageDraw.Draw(im).polygon([(0,0),(100,0),(92,16),(74,22),(56,33),(42,50),(33,70),(0,72)],fill=1);a[np.asarray(im)>0]=0;Y,X=np.mgrid[:157,:160];a[(Y>132)&(c[...,0]>c[...,1]*1.7)&(c[...,0]>60)]=0;return lone(Image.fromarray(a))
def eyes(im): a=np.array(im)[...,:3].astype(int);return (a[...,2]>a[...,0]+22)&(a[...,1]>a[...,0]+22)&(np.mgrid[:im.height,:im.width][0]>im.height*.5)
b=shell();e=eyes(b);cv=Image.new('RGBA',(300,330));cr=keep(foe('b_ogre'),[(40,28),(50,18),(63,26),(62,43),(79,58),(91,32),(88,10),(100,3),(111,12),(107,28),(125,51),(144,28),(142,10),(158,0),(171,14),(167,28),(176,54),(184,47),(185,32),(196,31),(203,42),(197,60),(190,80),(194,101),(160,95),(125,92),(90,97),(50,108),(45,104),(59,92),(57,60),(52,45),(41,37)])
put(cv,ramp(b,GOLD,~e,.9),60,130);c=edge(trim(turn(size(cr,.92),3)));put(cv,c,60+103-c.width/2,130+70-c.height);helm('king',cv,60+119.5,130+98,1)
Z=1.2;cv=Image.new('RGBA',(280,260));ox,oy=80,80;y=foe('b_yeti');l=trim(edge(lone(keep(y,[(0,0),(42,0),(34,45),(62,52),(71,60),(71,90),(60,96),(0,97)]))));r=trim(edge(lone(keep(y,[(190,0),(230,0),(230,92),(199,92),(191,76),(185,60),(200,45)]))));B=size(shell(),1/Z)
put(cv,r,ox+112,oy-44);put(cv,ramp(B,STEEL,~eyes(B),.85),ox,oy);dm=edge(keep(foe('b_skel'),[(0,0),(130,0),(130,82),(97,80),(97,103),(79,103),(79,80),(34,89),(34,124),(5,118),(0,90)]));put(cv,ramp(dm,BRONZE,None,.85),ox+119.5/Z-81,oy+98/Z-101);put(cv,l,ox-38,oy-38);helm('viking',cv,ox+119.5/Z,oy+98/Z,Z)
# ===== 무기. 위로 세우고 (0, 0)을 쥔 손에 맞춘다 =====
def up(n): t=M[n];return lone(turn(foe('w_'+n),np.degrees(np.arctan2(t[2],-t[3]))))
def rows(im): return np.array(im)[...,3].any(1)
def weapon(id,im,tip,hand): # tip=손에서 끝까지의 길이(장면 칸), hand=손이 놓일 줄
    im=edge(lone(im));s=tip/(hand+1);a=np.array(im);y=int(min(im.height-1,hand+1));x=np.nonzero(a[max(0,y-3):y+4,:,3].any(0))[0];S['w_'+id]=(im,float(x.mean())+.5,hand+1,s)
def grip(n,L): # 다른 무기의 자루 끝을 칼자루로 쓴다
    im=trim(up(n));r=rows(im);g=np.nonzero(~r)[0];a=np.array(im)[g[-1]+1:];return trim(Image.fromarray(a[-L:]))
def head(n,deg): # 무기 머리만 떼어 세운다
    a=np.array(foe('w_'+n));l,k=nd.label(a[...,3]>0,np.ones((3,3)));a[l!=1+np.argmax(np.bincount(l.ravel())[1:])]=0;return trim(turn(Image.fromarray(a),deg))
for id,n,deg,h,L,z,t,dy in(('bat','toad',49,'toad',92,1,43,8),('hammer','orc',50,'ogre',112,1.15,41,8),('axe','wolf',48,'ogre',104,1.05,42,44)): # 손에 가려 끊긴 자루는 다른 무기의 온전한 자루로 바꾼다
    b=head(n,deg);g=edge(size(grip(h,L),z));cv=Image.new('RGBA',(b.width+60,b.height+g.height+20));a=np.array(b);w=np.nonzero(a[-9:-1,:,3].any(0))[0];x=30+w.mean();y=b.height-dy
    if id=='axe':w=np.nonzero(a[-10:-1,:,3].any(0))[0];c=int(b.width*.52);a[-dy+6:,:c+9]=0;b=lone(Image.fromarray(a));x=30+c-3
    put(cv,g,x-g.width/2,y);put(cv,b,30,0);im=trim(cv);weapon(id,im,t,im.height-34)
for id,n,h,t in(('flame','demon','garg',46),('beam','crys','garg',45)):
    b=trim(up(n));g=size(grip(h,44),1.1 if id=='flame' else 1);cv=Image.new('RGBA',(b.width+20,b.height+g.height));a=np.array(b);w=np.nonzero(a[-14:-6,:,3].any(0))[0];x=10+w.mean();put(cv,g,x-g.width/2,b.height-10);put(cv,b,10,0);weapon(id,trim(cv),t,b.height+8)
im=trim(up('imp'));weapon('katana',im,45,im.height-14)
b=ramp(trim(up('valk')),STEEL,None,.9);g=grip('ogre',44);cv=Image.new('RGBA',(b.width+20,b.height+g.height));a=np.array(b);x=10+np.nonzero(a[-14:-6,:,3].any(0))[0].mean();put(cv,g,x-g.width/2,b.height-10);put(cv,b,10,0);weapon('sword',trim(cv),42,b.height+8)
# ===== 방패. 기사의 나무 방패를 정면으로 펴서 쇠와 색을 입히고 문장을 올린다. (0, 0)이 가운데 =====
D=size(kni('a27s'),104/74,1);rgb=np.array(D)[...,:3].astype(int);Y,X=np.mgrid[:D.height,:D.width];WOOD=((X-D.width*.54)/(D.width*.36))**2+((Y-D.height*.49)/(D.height*.40))**2<1;BOSS=((X-D.width*.575)/(D.width*.15))**2+((Y-D.height*.5)/(D.height*.15))**2<1
def shield(id,im,s=.262): im=edge(lone(im));S['s_'+id]=(im,im.width/2,im.height/2,s)
star=edge(keep(foe('b_valk'),[(203,86),(212,72),(221,54),(230,72),(240,86),(230,102),(220,119),(211,102)]))
def disc(face,rim): return ramp(ramp(D,face,WOOD,.62),rim,~WOOD,.8)
def on(im,o,k=1,dy=0): o=size(o,k) if k!=1 else o;c=im.copy();b=o.getbbox();o=o.crop(b);put(c,o,D.width*.55-o.width/2,D.height*.49-o.height/2+dy);return c
# 끝이 뾰족한 방패: 나무 방패의 판자 무늬를 채우고 두꺼운 쇠테를 두른다
def kite(face,rim,o,k=1,dy=0,g=.62):
    w,h=112,130;P=[(8,12),(30,14),(56,3),(82,14),(104,12),(106,52),(98,82),(80,108),(56,126),(32,108),(14,82),(6,52)];im=Image.new('L',(w*4,h*4));ImageDraw.Draw(im).polygon([(x*4,y*4) for x,y in P],fill=255);m=np.asarray(im.resize((w,h),Image.BOX))>127
    tx=size(D.crop((28,30,80,48)),1).resize((w,h),Image.BICUBIC);tl=np.asarray(tx.convert('RGB')).astype(float)@np.array([.35,.5,.15]);wd=np.asarray(D.crop((22,14,84,90)).resize((w,h),Image.BICUBIC).convert('RGB')).astype(float)@np.array([.35,.5,.15])
    d=nd.distance_transform_edt(np.pad(m,1))[1:-1,1:-1];gy,gx=np.gradient(nd.gaussian_filter(d,2));lit=(-gx*-.55+gy*.75);R=d<11;L=np.where(R,np.where(d<5.5,165+lit*62,120-lit*58),wd*.95+18);Y,X=np.mgrid[:h,:w];L=np.where(R,L,L*(1.12-.32*Y/h)+(X>w/2)*6);n=nd.gaussian_filter(np.random.default_rng(4).random((h,w)),1.3);L+=(n-n.mean())*110;L=np.round(np.clip(L,0,255)/12)*12
    a=np.dstack([L,L,L,m*255]).clip(0,255).astype(np.uint8);t=ramp(ramp(Image.fromarray(a),face,~R,g),rim,R,.85);a=np.array(t);a[(d>=11)&(d<13)]=INK;a[(d>=13)&(d<17),:3]=a[(d>=13)&(d<17),:3]*.62;t=Image.fromarray(a);dr=ImageDraw.Draw(t)
    for x,y in((13,20),(99,20),(56,115),(16,66),(96,66)):dr.ellipse([x-3.4,y-3.4,x+3.4,y+3.4],fill=INK);q=[tuple(int(v[i:i+2],16) for i in(1,3,5)) for v in rim];dr.ellipse([x-2,y-2,x+2,y+2],fill=q[3]);dr.point((x,y-1),fill=q[5])
    o=size(o,k) if k!=1 else o;o=o.crop(o.getbbox());put(t,o,w/2-o.width/2,h*.47-o.height/2+dy);return t
DARK=['#08060c','#1d1a28','#3a3648','#625c74','#9a94aa','#d8d4e4'];EMBER=['#0c0406','#3c0c0a','#7c1e12','#c8481c','#ff9a3a','#ffe6a0'];ICE=['#0a1430','#1f4a8a','#3f8ad0','#7fd0f4','#d4f6ff','#ffffff']
shield('steel',kite(BLUE,STEEL,star,1.35),.225)
sk=edge(lone(keep(foe('b_reaper'),[(120,46),(150,46),(172,66),(181,92),(176,120),(164,130),(158,152),(140,160),(118,156),(104,142),(100,131),(86,128),(82,112),(92,88)])));shield('skull',kite(DARK,STEEL,sk,.72),.235)
dm=edge(lone(keep(foe('b_demon'),[(104,108),(140,122),(165,92),(185,122),(204,118),(206,160),(196,186),(170,206),(150,212),(122,200),(110,184)])));shield('demon',kite(EMBER,DARK,dm,.72,2),.235)
ic=foe('w_yeti');shield('ice',ramp(trim(lone(ic)),ICE,None,.9),.205)
o=np.array(foe('w_ogre'));l,n=nd.label(o[...,3]>0,np.ones((3,3)));k=1+np.argmax(np.bincount(l.ravel())[1:]);o[l!=k]=0;ball=trim(Image.fromarray(o));shield('spike',ball,.205)
shield('lion',kite(RED,GOLD,edge(cr),.46,-3),.225)
wg=edge(lone(keep(foe('b_valk'),[(115,0),(134,0),(150,40),(162,52),(160,64),(150,70),(148,90),(140,94),(130,92),(116,60)])));g=on(disc(BLUE,GOLD),star,1.25);cv=Image.new('RGBA',(200,150));W=size(wg,1.15).rotate(12,Image.NEAREST,expand=True);W=trim(W);put(cv,W,18,6);put(cv,W.transpose(Image.FLIP_LEFT_RIGHT),182-W.width,6);put(cv,g,100-g.width/2,26);shield('gold',trim(cv),.25)
# ===== 종성님이 준 꾸미기 시안(art/dress-*.webp)에서 물건 그림을 오려 낸다. u_로 시작하는 것은 물건 칸에 놓을 그림 =====
DR={n:np.asarray(Image.open(f'{OUT}/dress-{n}.webp').convert('RGB')).astype(int) for n in('helm','shield','weapon','cape','armor')}
def item(tab,i,th=30,peel=3,lim=105): # 종이 바탕을 지우고, 검은 윤곽 바깥에 남은 밝은 테를 벗긴다
    x,y=[30,208,386,564][i%4]+12,[694,948][i//4]+13;c=DR[tab][y:y+170,x:x+140];bg=np.median(np.concatenate([c[2:8].reshape(-1,3),c[:,2:5].reshape(-1,3)]),0);near=np.abs(c-bg).max(2)<th;near[:,:2]=near[:,-3:]=1;l,n=nd.label(near);out=np.isin(l,list(set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0}));k=~out
    for _ in range(peel):e=k&~nd.binary_erosion(k,np.ones((3,3)),border_value=0);k&=~(e&(c.max(2)>lim)&(np.abs(c-bg).max(2)<165))
    k=nd.binary_opening(k,np.ones((2,2)));l,n=nd.label(k,np.ones((3,3)));z=np.bincount(l.ravel());z[0]=0;k=np.isin(l,np.nonzero(z>60)[0])&(l>0);return Image.fromarray(np.dstack([c,k*255]).astype(np.uint8))
def tidy(im,k=1.3): return edge(size(im,k))
def show(id,im): im=trim(edge(im));S['u_'+id]=(im,im.width/2,im.height/2,.2)
SOFT=dict(th=62,peel=4,lim=150)
for id,i,ex,ey,z in(('blaze',1,93,108,1.3),('horn',2,89,109,1.55),('crest',3,107,121,1.5),('ronin',4,84,116,1.35),('lich',5,91,115,1.5),('crown',6,96,121,1.42),('drake',7,86,114,1.5)):
    im=item('helm',i);EX['h_'+id]=ex*1.3+1;S['h_'+id]=(tidy(im),ex*1.3+1-30.5/z*1.3,ey*1.3+1+52/z*1.3,.2*z/1.3)
for id,i,t,h in(('club',1,40,137),('rune',2,40,133),('twin',3,41,132),('violet',4,46,137),('inferno',5,47,140),('frost',6,47,144)):
    im=item('weapon',i,**(SOFT if id=='frost' else {}));weapon(id,trim(size(im,1.3)),t,(h-im.getbbox()[1])*1.3)
im=item('weapon',7,**SOFT);show('weapon_volt',im);a=np.array(im);a[:,68:]=0;f=trim(Image.fromarray(a));f=tidy(f);S['w_volt']=(f,f.width/2,f.height*.42,.145)
for id,i,s in(('cross',1,.225),('round',2,.215),('roar',3,.225),('angel',4,.25)): im=item('shield',i);shield(id,trim(size(im,1.3)),s/1.3)
for i,id in enumerate(('leather','steel','blue','crimson','shadow','gold','ranger','holy')):show('armor_'+id,item('armor',i,**(SOFT if id=='holy' else {})))
for i,id in enumerate(('none','fur','azure','hood','ghost','star','scale','wing')):show('cape_'+id,item('cape',i,**(dict(th=24,peel=1,lim=235) if id=='wing' else {})))
rag=item('cape',0)
for id,c in(('red',['#14040a','#5a0c18','#b81e2a','#f04a3e','#ff9a7a','#ffe0c0']),('navy',['#060a1c','#122a5a','#2450a0','#4a80d8','#9ac0f8','#f0f8ff']),('green',['#06120a','#143c20','#2a7038','#54a84c','#a8dc80','#f0ffd8']),('royal',['#0e061c','#3a1660','#6a30a8','#a05ae0','#d8a8ff','#fbeeff']),('night',['#07060e','#1c1a30','#38345a','#5e5886','#a09cc4','#e8e6f8']),('white',['#1a1620','#6a6470','#b0a89c','#e0d8c4','#faf6e8','#ffffff'])):
    a=np.array(rag)[...,:3].astype(int);show('cape_'+id,ramp(rag,c,(a[...,0]>a[...,1]*1.6),.62))
# 천사 날개 망토의 날개. 목 자리가 (0, 0)이고 기사 뒤에 그린다
W=item('shield',4);l=trim(tidy(keep(W,[(0,0),(31,0),(31,60),(38,140),(0,140)]),1.8));cv=Image.new('RGBA',(300,220));put(cv,l.rotate(18,Image.NEAREST,expand=True),40,20);put(cv,l.transpose(Image.FLIP_LEFT_RIGHT).rotate(-18,Image.NEAREST,expand=True),165,20);S['m_wing']=(edge(cv),150,140,.145)
# ===== 크기 맞추기: 꾸미기 장비가 공격 효과를 가리지 않게 기사의 기본 장비(투구 32x31, 칼 24, 방패 21칸)와 비슷한 크기로 줄인다 =====
# 그림 한 점이 기사 그림 한 점과 똑같이 .2칸이 되도록 미리 줄여 둔다. 화면에서 줄이면 선이 끊겨 깨져 보인다
Q=.2;BASE=(np.array(kni('c00h'))[...,3]>0).sum()*Q*Q # 기본 투구가 덮는 넓이
def fine(im,k): # k=그림 한 점이 차지할 칸 수
    a=trim(im);return edge(size(a,(a.width*k/Q-2)/a.width,(a.height*k/Q-2)/a.height))
SH={};KIND={'h_':'helm_','w_':'weapon_','s_':'shield_'}
for n,(im,px,py,s) in list(S.items()):
    if n[:2] in KIND and n!='w_volt':q=trim(im);q=size(q,min(1,140/max(q.size)));S['u_'+KIND[n[:2]]+n[2:]]=(q,0,0,Q) # 물건 칸에 놓을 선명한 정면 그림
    x0,y0,x1,y1=im.getbbox();w,h=x1-x0,y1-y0
    if n[:2]=='h_':a=(np.array(im)[...,3]>0).sum();k=min(s,(BASE*1.04/a)**.5,40/max(w,h));px,py=EX[n]-6.1/k,y1-1.4/k # 턱 끝을 기본 투구의 턱에 맞춘다
    elif n=='w_volt':k=.103
    elif n[:2]=='w_':k=min(s*.86,26.7/(py-y0),19/w)
    elif n[:2]=='s_':SH[n[2:]]=im;continue
    elif n[:2]=='m_':k=s
    else:continue
    f=fine(im,k);S[n]=(f,(px-x0)*k/Q,(py-y0)*k/Q,Q)
# ===== 방패: 기본 방패처럼 비스듬히 옆에서 본 모습으로 눕힌다. s_는 앞, t_는 들고 있는 쪽에서 본 뒷모습 =====
def slant(im,H,rim,th,body=(0,1)): # rim=옆면 색, th=두께(점), body=두께가 있는 가로 범위(날개 제외)
    im=trim(im);W=max(8,round(im.width/im.height*H*.72));b=size(im,H/im.height).resize((round(im.width/im.height*H),H),0);a=np.array(b).astype(float);t=(np.arange(W*3)+.5)/(W*3);u=t-.055*np.sin(np.pi*t);X=u*(b.width-1);x0=np.floor(X).astype(int);x1=np.minimum(x0+1,b.width-1);f=(X-x0)[None,:,None];p=a.copy();p[...,:3]*=p[...,3:]/255;q=p[:,x0]*(1-f)+p[:,x1]*f;q=q.reshape(H,W,3,4).mean(2);A=np.maximum(q[...,3:],1);sh=1.06-.2*np.abs(np.linspace(-.25,1,W))[None,:,None];face=np.dstack([np.clip(q[...,:3]/A*255*sh,0,255),np.where(q[...,3]>127,255,0)]).astype(np.uint8)
    m=face[...,3]>0;o=np.zeros((H+4,W+th+4,4),np.uint8);C=np.array([[int(h[i:i+2],16) for i in(1,3,5)] for h in rim],float);r=m.copy();c0,c1=int(W*body[0]),int(W*body[1]);r[:,:c0]=0;r[:,c1:]=0
    for d in range(th,0,-1): # 왼쪽으로 밀어 그린 옆면. 위는 밝고 아래는 어둡다
        yy=np.nonzero(r)
        L=np.clip(.86-.62*yy[0]/H-(.16 if d==th else 0)-(.3 if d==1 else 0),0,1)*(len(C)-1);k=np.minimum(L.astype(int),len(C)-2);o[yy[0]+2,yy[1]+2+th-d,:3]=C[k]+(C[k+1]-C[k])*(L-k)[:,None];o[yy[0]+2,yy[1]+2+th-d,3]=255
    e=m&~nd.binary_erosion(m,np.ones((3,3)));face[e,:3]=face[e,:3]*.45;o[2:H+2,2+th:2+th+W][m]=face[m];return edge(Image.fromarray(o))
def fist(): # 방패 손잡이를 쥔 손. 기사가 맞는 장면의 방패 뒷면에서 가져온다
    a=np.array(turn(kni('b14s'),25));h,w=a.shape[:2];c=a[int(h*.3):int(h*.7),int(w*.2):int(w*.66)].astype(int);k=c[...,3]>0;w2=nd.gaussian_filter(k.astype(float),1.2);f=np.dstack([nd.gaussian_filter(c[...,i]*k*1.,1.2)/np.maximum(w2,1e-3) for i in range(3)]);c[~k,:3]=f[~k];Y,X=np.mgrid[:c.shape[0],:c.shape[1]];m=((X-c.shape[1]/2)/(c.shape[1]*.46))**2+((Y-c.shape[0]/2)/(c.shape[0]*.44))**2<1;return Image.fromarray(np.dstack([c[...,:3],m*255]).astype(np.uint8))
FIST=fist()
def rear(im,H,rim,th,body=(0,1)): # 뒷면: 어두운 나무판과 쇠테, 가죽끈, 손
    im=trim(im);b=size(im,H/im.height);a=np.array(b);m=a[...,3]>0;w=b.width;inn=m.copy();inn[:,:int(w*body[0])]=0;inn[:,int(w*body[1]):]=0;d=nd.distance_transform_edt(np.pad(inn,1))[1:-1,1:-1];Y,X=np.mgrid[:b.height,:w];wd=np.array([[74,40,30],[86,48,34],[66,35,28]])[(X//13)%3]*(1.08-.3*Y/H)[...,None];C=np.array([[int(h[i:i+2],16) for i in(1,3,5)] for h in rim],float)
    a[inn,:3]=wd[inn];g=inn&(X%13==0);a[g,:3]=(40,20,18);q=inn&(d<8);a[q,:3]=np.where((d<4)[...,None],C[2],C[1])[q];q=inn&(d>=8)&(d<9.5);a[q]=INK
    for y0 in(.33,.62):q=inn&(np.abs(Y-H*y0)<3.2)&(d>8);a[q,:3]=(120,72,40);q=inn&((np.abs(np.abs(Y-H*y0)-3.8))<.9)&(d>8);a[q]=INK
    if body!=(0,1):q=m&~inn;a[q,:3]=a[q,:3]*.72
    b=Image.fromarray(a);cx=w*sum(body)/2;put(b,FIST,cx-FIST.width/2,H*.47-FIST.height/2);b=b.transpose(Image.FLIP_LEFT_RIGHT);return slant(b,H,rim,th,body).transpose(Image.FLIP_LEFT_RIGHT)
SV=['#0c0e16','#39465a','#76879c','#b2c2d4','#f0f6ff'];GV=['#1a0c06','#6e3c10','#c08022','#f2c04a','#fff2b4'];DV=['#08060c','#2a2636','#4c465c','#7c7690','#b8b2c8'];IV=['#0c1c3c','#2c62a4','#58a6de','#a4e2fa','#ffffff']
for id,h,rim,th,body in(('steel',106,SV,8,(0,1)),('cross',108,SV,8,(0,1)),('spike',92,DV,0,(0,1)),('round',104,DV,8,(.13,.87)),('ice',92,IV,7,(0,1)),('lion',106,GV,8,(0,1)),('roar',108,GV,8,(0,1)),('skull',106,SV,8,(0,1)),('gold',88,GV,8,(.27,.73)),('angel',98,GV,8,(.24,.76)),('demon',106,DV,8,(0,1))):
    for p,f in(('s_',slant),('t_',rear)):
        if id=='spike' and p=='t_':f=slant
        q=f(SH[id],h,rim,th,body);S[p+id]=(q,q.width/2,q.height/2,Q)
# ===== 한 장으로 모으기 =====
W=2040;X=Y=1;H=0;J={};O=np.zeros((4096,W,4),np.uint8)
for n in sorted(S,key=lambda n:-S[n][0].getbbox()[3]+S[n][0].getbbox()[1]):
    im,px,py,s=S[n];x0,y0,x1,y1=im.getbbox();a=np.array(im)[y0:y1,x0:x1];a[a[...,3]==0]=0;h,w=a.shape[:2]
    if X+w+1>W:X=1;Y+=H+2;H=0
    O[Y:Y+h,X:X+w]=a;J[n]=[X,Y,w,h,round(float(px-x0),1),round(float(py-y0),1),round(float(s),4)];X+=w+2;H=max(H,h)
O=O[:Y+H+1];O[...,:3]=O[...,:3]&0xFC|O[...,:3]>>6; # 눈에 안 보이는 차이를 버려 파일을 줄인다
Image.fromarray(O).save(OUT+'/soft/gear.webp',lossless=True,quality=100,method=6);json.dump(J,open(OUT+'/soft/gear.json','w'),separators=(',',':'));print(O.shape,J)
