# 보스 보상으로 고르는 능력의 아이콘을 그려 art/perk.webp 한 장으로 모은다. 실행: python3 tools/11-draw-perks.py art [확인용 그림]
# 게임에 이미 있는 그림(칼, 방패, 하트, 코인, 고블린)에 화살표, 숫자, 별을 더해 그림만 보고도 무슨 능력인지 알 수 있게 한다
import sys,json,os,numpy as np,scipy.ndimage as nd
from PIL import Image,ImageDraw,ImageFont
import dotart
from dotart import *
dotart.CEL=1
OUT=sys.argv[1];N=120;FT=os.path.join(OUT,'..','font','Pretendard-ExtraBold.ttf')
def lib(f):return json.load(open(f'{OUT}/{f}.json')),Image.open(f'{OUT}/{f}.webp').convert('RGBA')
UI,GE,FO=lib('ui'),lib('soft/gear'),lib('foes-old')
def cut(L,n,poly=None):
    x,y,w,h=L[0][n][:4];c=L[1].crop((x,y,x+w,y+h))
    if poly:m=Image.new('L',c.size);ImageDraw.Draw(m).polygon(poly,fill=255);a=np.asarray(c).copy();a[...,3]=np.minimum(a[...,3],np.asarray(m));c=Image.fromarray(a);c=c.crop(c.getbbox())
    return c
GOB=lambda:cut(FO,'b_goblin',[(0,0),(210,0),(210,90),(176,92),(162,118),(130,127),(95,121),(74,110),(60,100),(0,92)])
def hard(im):a=np.asarray(im).copy();a[...,3]=np.where(a[...,3]>120,255,0);return Image.fromarray(a)
def outline(im,n=2,c=INK):
    a=np.pad(np.asarray(im),((n,n),(n,n),(0,0)));m=a[...,3]>120;e=nd.binary_dilation(m,iterations=n)&~m;a[e]=(*c,255);return Image.fromarray(a)
def tint(im,f):a=np.asarray(im).astype(float).copy();a[...,:3]=f(a[...,:3]);return Image.fromarray(a.clip(0,255).astype(np.uint8))
gray=lambda im:tint(im,lambda c:c@np.array([.3,.6,.1])[:,None]*np.array([[.62,.64,.74]])+18)
class Icon:
    def __init__(s):s.im=Image.new('RGBA',(N,N))
    def put(s,im,cx,cy,z=1,rot=0,ol=2):
        im=im.resize((max(1,round(im.width*z)),max(1,round(im.height*z))),Image.LANCZOS)
        if rot:im=im.rotate(rot,Image.BICUBIC,expand=True)
        im=hard(im);im=outline(im,ol) if ol else im;t=Image.new('RGBA',(N,N));t.paste(im,(round(cx-im.width/2),round(cy-im.height/2)));s.im.alpha_composite(t);return s
    def art(s,f): # 60칸 도화지에 두 픽셀짜리 점으로 그린다
        a=Art(0,0,60,60,1/Q);f(a);s.im.alpha_composite(Image.fromarray(np.kron(a.get(),np.ones((2,2,1),np.uint8))));return s
    def word(s,t,cx,cy,c='#ffffff',z=36):
        f=ImageFont.truetype(FT,z);l,u,r,b=f.getbbox(t);m=Image.new('L',(r-l+4,b-u+4));ImageDraw.Draw(m).text((2-l,2-u),t,font=f,fill=255);a=np.zeros((*np.asarray(m).shape,4),np.uint8);k=np.asarray(m)>110;a[k]=(*map(int,hexc(c)),255);im=outline(Image.fromarray(a),4);t2=Image.new('RGBA',(N,N))
        x=min(max(0,round(cx-im.width/2)),N-im.width);y=min(max(0,round(cy-im.height/2)),N-im.height);t2.paste(im,(x,y));s.im.alpha_composite(t2);return s
RED,ORG,GLD,CRM,CY,ST,GRN='#e23a2e','#ff8a1c','#ffc62e','#fff2b8','#5fdcff','#b9c6da','#5fd04a'
def up(a,x,y,k=1,c=GRN):a.poly([(x,y),(x+9*k,y+10*k),(x+4*k,y+10*k),(x+4*k,y+20*k),(x-4*k,y+20*k),(x-4*k,y+10*k),(x-9*k,y+10*k)],c)
def star(a,x,y,r,c=GLD,n=5,q=.45,rot=-90):a.poly([(x+np.cos(np.radians(rot+i*180/n))*(r if i%2==0 else r*q),y+np.sin(np.radians(rot+i*180/n))*(r if i%2==0 else r*q)) for i in range(2*n)],c)
def moon(a,cx,cy,r,w,a0,a1,c,**o):
    t=np.radians(np.linspace(a0,a1,22));h=w*np.sin(np.linspace(0,np.pi,22));a.poly([(cx+np.cos(v)*r,cy+np.sin(v)*r) for v in t]+[(cx+np.cos(v)*(r-e),cy+np.sin(v)*(r-e)) for v,e in zip(t[::-1],h[::-1])],c,**o)
def flame(a,x,y,k,cs=(RED,ORG,GLD,CRM)):
    P=[(0,-22),(5,-13),(9,-17),(12,-6),(16,-9),(15,6),(10,14),(0,17),(-10,14),(-15,6),(-15,-7),(-10,-2),(-8,-13),(-4,-10)]
    for c,z in zip(cs,(1,.74,.5,.27)):a.poly([(x+u*k*z,y+(v-14)*k*z+14*k) for u,v in P],c,R=20,line=1 if z==1 else 0)
def burst(a,x,y,r,c1=ORG,c2=CRM):star(a,x,y,r,c1,9,.55);star(a,x,y,r*.62,c2,9,.55)
def dizzy(I,cx,cy,z): # 눈이 X가 된 고블린과 머리 위를 도는 별
    I.put(GOB(),cx,cy,z);w,h=210*z,127*z
    def f(a):
        for ex,ey in((112,70),(155,70)):
            u,v=(cx-w/2+ex*z)/2,(cy-h/2+ey*z)/2;a.ell(u,v,4.6,4.6,CRM,R=20);a.line([(u-2.6,v-2.6),(u+2.6,v+2.6)],1.5);a.line([(u-2.6,v+2.6),(u+2.6,v-2.6)],1.5)
    return I.art(f)
def ring(a,x,y,rx,ry,c,w=2.2):
    t=np.linspace(0,2*np.pi,40);a.line([(x+rx*np.cos(v),y+ry*np.sin(v)) for v in t],w+2.2);a.line([(x+rx*np.cos(v),y+ry*np.sin(v)) for v in t],w,c)
def plus(a,x,y,r,c='#ffffff',w=.36):q=r*w;a.poly([(x-q,y-r),(x+q,y-r),(x+q,y-q),(x+r,y-q),(x+r,y+q),(x+q,y+q),(x+q,y+r),(x-q,y+r),(x-q,y+q),(x-r,y+q),(x-r,y-q),(x-q,y-q)],c)
sword,shield,heart,coin,cup=(lambda n:lambda:cut(UI,n))('sword'),(lambda n:lambda:cut(UI,n))('shield'),(lambda n:lambda:cut(UI,n))('heart1'),(lambda n:lambda:cut(UI,n))('coin2'),(lambda n:lambda:cut(UI,n))('cup')
D={}
def icon(n):
    def w(f):I=Icon();f(I);D[n]=I.im;return f
    return w
@icon('atk') # 칼과 위로 솟는 화살표: 공격력이 오른다
def _(I):I.art(lambda a:burst(a,41,17,17)).put(sword(),54,60,.98).art(lambda a:up(a,47,33,1.15,RED))
@icon('multi') # 칼 한 자루에 칼자국 셋: 한 대 더 때린다
def _(I):
    I.art(lambda a:[moon(a,8+i*8,40-i*3,34,9,-78,18,c) for i,c in enumerate(('#7fa8d8','#b8dcff','#ffffff'))]).put(sword(),42,76,.72).word('+1',92,98,GLD)
@icon('multi3') # 빛나는 칼에서 날아가는 바람 칼날
def _(I):I.art(lambda a:[moon(a,20,27,36,13,-58,58,'#2a8fe0'),moon(a,20,27,34,8,-48,48,CY),moon(a,14,27,29,8,-46,46,CY)]).put(cut(GE,'w_beam'),33,58,.76,-18).word('+1',92,98,GLD)
@icon('crit') # 과녁 한가운데에 꽂힌 칼과 두 배
def _(I):
    I.art(lambda a:[a.ell(27,30,25,25,RED,R=20),a.ell(27,30,18.5,18.5,CRM,R=20,line=0),a.ell(27,30,12,12,RED,R=20,line=0),a.ell(27,30,5.5,5.5,GLD,R=20)]);im=sword().rotate(180);I.put(im,79,36,.72).word('×2',86,97,GLD,42)
@icon('fast') # 달군 칼을 망치로 두드려 빨리 강해진다
def _(I):
    I.art(lambda a:[flame(a,20,30,1.25),a.poly([(4,43),(50,43),(50,49),(36,52),(38,58),(12,58),(15,52),(4,48)],'#7484a0')]).put(cut(GE,'w_hammer'),76,42,.66,-38).art(lambda a:[star(a,27,39,8,CRM,4,.35),up(a,51,34,.95)])
@icon('heart') # 쇠테를 두른 하트와 한 칸 더
def _(I):I.put(heart(),56,54,2.2,ol=0).art(lambda a:[a.poly([(3,24),(53,24),(51,31),(6,31)],ST),a.poly([(24,9),(32,9),(32,49),(28,53),(24,49)],ST),*[a.ell(u,v,1.8,1.8,GLD,R=20) for u,v in((9,27.5),(18,27.5),(38,27.5),(47,27.5),(28,14),(28,42))],a.ell(28,27.5,5,5,GLD)]).word('+1',92,98,'#ffffff')
@icon('thorn') # 가시 방패에 부딪힌 적이 도로 다친다
def _(I):I.put(GOB(),82,36,.36).put(cut(GE,'s_spike'),42,72,1.08).art(lambda a:[burst(a,41,31,10,RED,GLD)])
@icon('daze') # 방패가 울리고 별이 튄다
def _(I):I.art(lambda a:[moon(a,25,32,27,4,-62,62,GLD),moon(a,25,32,33.5,4.5,-52,52,ORG)]).put(shield(),50,66,.86).art(lambda a:[star(a,10,10,8.5),star(a,29,7,6.5,CRM),star(a,47,10,8.5)]).art(lambda a:up(a,49,36,1))
@icon('stun') # 머리 위로 별이 도는 적과 모래시계
def _(I):
    I.art(lambda a:ring(a,29,12,22,6.5,CRM,1.6));dizzy(I,64,62,.5).art(lambda a:[star(a,9,13,7.5),star(a,30,7.5,7.5),star(a,50,13,7.5),*[a.poly([(u-36,v) for u,v in p],c,line=l,R=20) for p,c,l in(([(39,37),(57,37),(57,41),(50,48),(57,55),(57,59),(39,59),(39,55),(46,48),(39,41)],'#e8f4ff',1),([(43,41.5),(53,41.5),(48,46.5)],ORG,0),([(48,49),(54,55.5),(42,55.5)],ORG,0),([(37,34.5),(59,34.5),(59,38),(37,38)],'#a8642a',1),([(37,56),(59,56),(59,59.2),(37,59.2)],'#a8642a',1))]])
@icon('keep') # 반은 꺼지고 반은 살아 있는 불꽃
def _(I):
    J=Icon().art(lambda a:flame(a,30,30,1.62)).im;g=gray(J);m=Image.new('L',(N,N));ImageDraw.Draw(m).polygon([(0,0),(66,0),(52,34),(68,56),(50,84),(60,120),(0,120)],fill=255);I.im=Image.composite(g,J,m);I.im.putalpha(J.getchannel('A'));I.art(lambda a:[a.line([(33,4),(26,17),(34,28),(25,42),(30,56)],2.6,INK,clip=0)]);I.im.putalpha(Image.fromarray(np.minimum(np.asarray(I.im.getchannel('A')),np.asarray(J.getchannel('A')))));I.word('½',94,94,'#ffffff',46)
@icon('vamp') # 칼끝에서 떨어진 피가 하트를 채운다
def _(I):I.put(sword(),60,33,.62,-135).art(lambda a:[a.blob([(13,7),(19,18),(18,25),(13,28),(8,25),(7,18)],'#d01e34'),a.blob([(47,7),(53,18),(52,25),(47,28),(42,25),(41,18)],'#d01e34')]).put(heart(),60,84,1.42,ol=0).art(lambda a:plus(a,30,40.5,7.5))
@icon('exec') # 체력이 바닥난 적에게 떨어지는 도끼
def _(I):I.put(GOB(),44,67,.42).put(cut(GE,'w_axe'),82,33,.66,128).art(lambda a:[a.poly([(3,49),(57,49),(57,58),(3,58)],'#d6deea',R=20),a.poly([(5.5,51.5),(54.5,51.5),(54.5,55.5),(5.5,55.5)],'#2a1c22',line=0,R=20),a.poly([(5.5,51.5),(12,51.5),(12,55.5),(5.5,55.5)],RED,line=0,R=20)])
@icon('life') # 불꽃 날개를 펴고 다시 살아나는 하트
def _(I):
    def wing(a,s):
        for c,z in((RED,1),(ORG,.76),(GLD,.5)):a.poly([(30+s*u*z,34+(v-34)*z) for u,v in((4,44),(6,28),(14,13),(27,3),(25,13),(29,15),(25,23),(28,27),(22,32),(24,37),(16,41),(14,46))],c,R=20,line=1 if z==1 else 0)
    I.art(lambda a:[wing(a,1),wing(a,-1),flame(a,30,13,.62)]).put(heart(),60,66,1.3,ol=0).art(lambda a:up(a,30,41,.88))
@icon('score') # 트로피와 별, 오르는 점수
def _(I):I.art(lambda a:[star(a,9,14,8),star(a,50,12,8.5),star(a,30,7,6.5,CRM)]).put(cup(),52,66,1.78,ol=0).art(lambda a:up(a,48,35,1.05))
def pile(I,L):
    for x,y,z in L:I.put(coin(),x,y,z,ol=0)
    return I
@icon('coin') # 황금 장갑이 쥔 코인
def _(I):
    I.put(coin(),60,36,.82,ol=0).art(lambda a:[a.poly([(16,47),(44,47),(46,59),(14,59)],'#c8801a'),a.blob([(10,31),(15,29),(20,35),(30,37),(41,35),(46,27),(51,29),(50,38),(45,47),(38,50),(21,50),(13,44)],GLD),*[a.blob([(u-3,v),(u,v-5),(u+3,v),(u+3,v+9),(u-3,v+9)],GLD) for u,v in((19,32),(26,34),(33,34),(40,32))],star(a,9,11,7,CRM,4,.3),star(a,51,8,5.5,CRM,4,.3)]).art(lambda a:up(a,50,37,1))
# 영구 능력
@icon('atk2') # 힘을 준 팔
def _(I):I.art(lambda a:[burst(a,40,14,14),a.blob([(4,48),(8,34),(15,29),(24,29),(29,33),(32,24),(29,16),(31,8),(39,5),(47,8),(48,16),(45,21),(46,33),(41,46),(30,54),(14,56)],'#e8a06a'),a.poly([(30,17),(46,17),(46,23),(31,23)],RED),a.line([(12,40),(20,34),(28,38)],1.4,'#9a5230'),a.line([(35,8),(35,13)],1.2,'#9a5230'),a.line([(40,7),(40,13)],1.2,'#9a5230'),up(a,51,36,.9)])
@icon('hp2') # 하트를 품은 갑옷
def _(I):I.put(cut(GE,'b_steel'),58,58,1.3,ol=0).put(heart(),58,52,.98).word('+1',94,99,'#ffffff')
@icon('crit2') # 번뜩이는 매의 눈
def _(I):
    I.art(lambda a:[a.poly([(2,31),(12,20),(27,14),(43,18),(57,31),(43,43),(27,47),(12,41)],CRM,R=20),a.ell(29,31,13,13,ORG,R=20),a.ell(29,31,9,9,GLD,line=0,R=20),a.poly([(29,20),(32.5,31),(29,42),(25.5,31)],INK,line=0,R=20),a.poly([(0,20),(14,6),(33,3),(56,12),(58,20),(40,13),(26,12),(12,18)],'#a8322a'),star(a,40,22,7.5,'#ffffff',4,.28)]).word('×2',92,99,GLD,34)
@icon('daze2') # 방패를 받치는 단단한 손목 보호대
def _(I):I.put(shield(),76,44,.68).art(lambda a:[a.poly([(3,42),(20,29),(33,45),(17,59),(6,59)],'#7f90ae'),a.poly([(16,27),(23,22),(39,41),(32,47)],GLD),a.blob([(24,25),(30,17),(39,18),(46,27),(45,35),(38,40),(33,38)],'#a8642a'),a.line([(33,20),(38,27)],1.2),a.line([(38,19.5),(43,26)],1.2),star(a,9,13,8.5),star(a,23,8,6,CRM)]).art(lambda a:up(a,50,37,1))
@icon('coin2') # 코인이 불어나는 장사꾼의 저울
def _(I):
    I.art(lambda a:[a.poly([(27.5,8),(32.5,8),(32.5,52),(27.5,52)],'#c8801a'),a.poly([(16,52),(44,52),(47,58),(13,58)],'#c8801a'),a.poly([(6,22),(54,8),(55,12.5),(7,26.5)],GLD),a.ell(30,16.5,4.5,4.5,RED),*[a.line(p,1.3,INK) for p in([(8,25),(2,42)],[(8,25),(17,42)],[(52,11),(44,29)],[(52,11),(59,29)])]]);pile(I,[(12,74,.36),(28,74,.36),(20,64,.36),(104,46,.36)]).art(lambda a:[a.poly([(0,40),(19,40),(15,47),(4,47)],ST),a.poly([(42,28),(60,28),(57,34),(45,34)],ST),up(a,51,38,.95)])
@icon('bag') # 금화가 넘치는 주머니
def _(I):pile(I,[(42,30,.42),(72,28,.42),(57,20,.42)]).art(lambda a:[a.blob([(18,18),(40,18),(38,23),(50,36),(52,49),(43,57),(15,57),(6,49),(8,36),(20,23)],'#a8642a'),a.poly([(17,20),(41,20),(40,25),(18,25)],GLD)]).put(coin(),58,82,.5,ol=0);pile(I,[(18,106,.34),(102,104,.34)])
E=[];P=Image.new('RGBA',(5*N+6*2,-(-len(D)//5)*(N+2)+2));J={}
for i,(n,im) in enumerate(D.items()):x,y=2+i%5*(N+2),2+i//5*(N+2);P.paste(im,(x,y));J[n]=[x,y]
P.save(OUT+'/perk.webp',lossless=True,method=6);json.dump({'z':N,'p':J},open(OUT+'/perk.json','w'),separators=(',',':'));print(P.size,os.path.getsize(OUT+'/perk.webp'),len(D))
if len(sys.argv)>2:
    o=Image.new('RGB',(7*210,3*290),(74,52,38));d=ImageDraw.Draw(o)
    for i,(n,im) in enumerate(D.items()):
        x,y=i%7*210,i//7*290;t=im.resize((200,200),0);o.paste(t,(x+5,y+14),t);t=im.resize((64,64),Image.LANCZOS);o.paste(t,(x+20,y+220),t);t=im.resize((26,26),Image.LANCZOS);o.paste(t,(x+120,y+240),t);d.text((x+4,y+2),n)
    o.save(sys.argv[2])
