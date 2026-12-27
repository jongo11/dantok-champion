# 픽셀바나나로 새로 그린 화면 조각(art/ui-new/raw, 흑철과 용암)을 잘라 art/ui.webp, ui.json으로 모은다. 실행: python3 tools/22-cut-ui.py
# 틀은 네 모서리만 그림 그대로 쓰고, 늘어나는 가운데는 깨끗한 한 줄의 색으로 채운다. 동전, 메달처럼 그대로 쓰는 그림은 art/ui-old.webp에서 가져온다
import json,os,importlib.util,numpy as np,scipy.ndimage as nd
from PIL import Image
_s=importlib.util.spec_from_file_location('gear','tools/21-cut-gear.py');G=importlib.util.module_from_spec(_s);_s.loader.exec_module(G)
R={n:G.key(np.asarray(Image.open(f'art/ui-new/raw/ui-{n}.png').convert('RGB'))) for n in('frames','buttons','cards','icons','logo','gauges') if os.path.exists(f'art/ui-new/raw/ui-{n}.png')};P={}
def fade(a,m,n):
    """조각 a의 안쪽 끝 n점을 가운데 색 m으로 부드럽게 잇는다"""
    n=min(n,a.shape[1]);k=np.linspace(0,1,n)[None,:,None];a=a.copy();a[:,-n:]=a[:,-n:]*(1-k)+m*k;return a
def nine(n,s,box,l,r,t,b,cx,cy,f=1,flip=0,save=1):
    """box를 모서리(l, r, t, b)와 가운데(cx, cy 둘레 6점의 평균)로 나눠 다시 붙인다. flip이면 오른쪽은 왼쪽을 뒤집어 쓴다"""
    a=R[s].astype(float) if isinstance(s,str) else s.astype(float);x0,y0,x1,y1=box;o=a[y0:y1,x0:x1];m=a[y0:y1,cx-3:cx+3].mean(1,keepdims=True);L=fade(o[:,:l],m,12);Q=L[:,::-1] if flip else fade(o[:,o.shape[1]-r:][:,::-1],m,12)[:,::-1];w=np.concatenate([L,np.repeat(m,8,1),Q],1);r=Q.shape[1]
    T=w.transpose(1,0,2);m=T[:,cy-y0-3:cy-y0+3].mean(1,keepdims=True);A=fade(T[:,:t],m,12);B=fade(T[:,T.shape[1]-b:][:,::-1],m,12)[:,::-1];w=np.concatenate([A,np.repeat(m,8,1),B],1).transpose(1,0,2);w[...,3]=np.where(w[...,3]>127,255,0)
    im=Image.fromarray(w.clip(0,255).astype(np.uint8))
    if f!=1:im=im.resize((round(im.width*f),round(im.height*f)),1)
    e=(np.asarray(im),[round(v*f) for v in(l,r,t,b)])
    if save:P[n]=e
    return w
# 제목 칸이 있는 판: 제목 칸의 높이를 줄여 다시 짠다
F=R['frames'].astype(float);mid=F[:,297:303].mean(1,keepdims=True);side=F.copy();side[66:200,66:568]=mid[66:200];tall=np.concatenate([side[34:67],np.repeat(side[96:98],18,0),side[168:174],side[186:194],side[194:580]],0);h=33+36+14+4
nine('panel',tall,(24,0,610,tall.shape[0]),165,165,h,150,300,260)
nine('paper','frames',(650,34,1216,326),125,126,64,64,950,180)
nine('head','frames',(650,358,1216,570),135,165,88,88,900,464)
nine('body','frames',(846,618,1216,800),60,60,60,60,1000,705)
nine('band','frames',(980,618,1040,800),6,6,34,34,1010,709)
nine('name2','frames',(24,606,824,812),190,190,95,82,450,724)
nine('guard','buttons',(33,34,404,199),78,78,72,72,190,116);nine('attack','buttons',(439,34,809,199),85,115,80,80,620,116);nine('gold','buttons',(844,34,1215,199),110,110,80,80,1030,116)
nine('red','buttons',(34,243,403,389),62,62,62,62,220,316);nine('blue','buttons',(440,243,807,389),62,62,62,62,600,316);nine('gray','buttons',(847,243,1213,389),62,62,62,62,1030,316);nine('kakao','buttons',(34,440,403,592),62,62,64,64,220,516)
nine('tab','buttons',(866,667,1193,762),44,44,43,43,1000,714);nine('tabon','buttons',(847,461,1213,598),58,58,58,58,1030,530)
nine('tile','cards',(30,30,282,427),62,62,62,46,155,200,.82);nine('tileon','cards',(305,30,557,427),62,62,62,62,430,220,.82);nine('slot','cards',(585,31,830,424),62,62,62,62,700,240,.82)
for n,x,y in(('fr1',867,30),('fr2',1055,30),('fr3',867,226),('fr',1055,226)):nine(n,'cards',(x,y,x+167,y+168),48,48,48,48,x+112,y+110,.5)
nine('wood','cards',(29,459,572,606),62,62,68,68,300,532);nine('score','cards',(599,459,1219,606),62,62,42,68,900,506);P['coinbar']=P['name']=P['score']
nine('tag','cards',(29,639,572,803),64,64,74,74,300,721);nine('scroll','cards',(599,639,1220,803),130,130,76,54,900,744,flip=1)
def pic(n,s,box,h,d=0):
    """그림 하나를 높이 h로 줄인다. d가 있으면 d칸 높이의 도트로 바꾼다"""
    c,_,_=G.cell(R[s],*box);
    if d:q=G.shrink(c,c.shape[0]/d,32);k=max(1,round(h/q.shape[0]));c=np.repeat(np.repeat(q,k,0),k,1)
    im=Image.fromarray(c);P[n]=(np.asarray(im if d else im.resize((round(im.width*h/im.height),h),1)),[])
pic('back','buttons',(120,620,320,810),84);pic('pause','buttons',(530,620,720,810),100)
C=lambda i,j:(i*249.6,j*277.3,(i+1)*249.6,(j+1)*277.3)
pic('shield','icons',C(0,0),121,60);pic('sword','icons',C(1,0),116,58);pic('gear','icons',C(3,1),49,48);pic('heart1','icons',C(3,0),44);pic('heart0','icons',C(4,0),44)
def whole(n,s,box,f):
    """조각을 자르지 않고 f배로 줄인다. 가장자리는 도트처럼 또렷하게 자른다"""
    x0,y0,x1,y1=box;im=Image.fromarray(R[s][y0:y1,x0:x1]);a=np.asarray(im.convert('RGBa').resize((round(im.width*f),round(im.height*f)),1).convert('RGBA')).copy();a[...,3]=np.where(a[...,3]>110,255,0);P[n]=(a,[])
whole('logo','logo',(30,248,1218,616),.52)
whole('sword1','gauges',(28,34,232,800),.456);whole('tube','gauges',(264,34,452,800),.44)
nine('hpbar','gauges',(503,600,1218,782),72,72,72,72,900,692,.3)
for n,k in(('guard',.74),('gear',1.45)):a,s=P[n];a=a.copy();a[...,:3]=(a[...,:3]*k).clip(0,255).astype(np.uint8);P[n]=(a,s) # 막기는 어두운 쇠로, 톱니는 밝게
def main():
    J=json.load(open('art/ui-old.json'));old=np.asarray(Image.open('art/ui-old.webp').convert('RGBA'))
    for n,(x,y,w,h,*s) in J.items():
        if n not in P:P[n]=(old[y:y+h,x:x+w],s)
    W=1024;x=y=1;H=0;O=np.zeros((4000,W,4),np.uint8);J={};seen={}
    for n,(a,s) in sorted(P.items(),key=lambda q:-q[1][0].shape[0]):
        h,w=a.shape[:2]
        if id(a) in seen:J[n]=[*seen[id(a)],*s];continue
        if x+w+1>W:x=1;y+=H+1;H=0
        O[y:y+h,x:x+w]=a;J[n]=[x,y,w,h,*s];seen[id(a)]=J[n][:4];x+=w+1;H=max(H,h)
    O=O[:y+H+1];Image.fromarray(O).save('art/ui.webp',lossless=True,quality=100,method=5);json.dump(J,open('art/ui.json','w'),separators=(',',':'));print(O.shape,os.path.getsize('art/ui.webp')//1024,'KB')
if __name__=='__main__':main()
