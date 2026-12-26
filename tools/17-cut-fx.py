# 픽셀바나나로 그린 이펙트 13장(art/fx-new/*.png)을 장면마다 잘라 art/fx.webp, fx.json으로 모은다. 실행: python3 tools/17-cut-fx.py
# 그림 한 장을 칼끝을 따라 드러내고(p), 가장자리부터 부서뜨려(d) 움직이는 장면을 만든다. 장면 이름은 src/2b-knight.js의 ANI와 5a-blast.js가 쓰는 이름이다
# json: [x, y, 너비, 높이, 놓을 x, y, 점 크기, 기사 앞에 그릴 부분이 시작되는 줄]. 자리는 기사 그림과 같은 좌표(발 가운데 318, 303)
import json,numpy as np,scipy.ndimage as nd
from PIL import Image
rng=np.random.RandomState(7)
def art(n):a=np.asarray(Image.open(f'art/fx-new/{n}.png').convert('RGBA')).copy();y,x=np.nonzero(a[...,3]);return a[y.min():y.max()+1,x.min():x.max()+1]
lum=lambda c:np.asarray(c)[...,:3]@np.array([.3,.59,.11])
def ramp(a,cols): # 밝기 순서대로 다른 색표에 옮긴다
    o=a.copy();m=a[...,3]>0;L=lum(a[...,:3].astype(float));v=np.array([[int(h[i:i+2],16) for i in(0,2,4)] for h in cols.split()]);lo,hi=np.percentile(L[m],[2,97]);o[m,:3]=v[np.clip((L[m]-lo)/(hi-lo)*len(v),0,len(v)-1).astype(int)];return o
def fine(a): # 점이 굵은 그림은 비스듬한 모서리를 채우며 두 배로 촘촘하게(Scale2x)
    p=np.pad(a,((1,1),(1,1),(0,0))).astype(int);k=p[...,0]<<24|p[...,1]<<16|p[...,2]<<8|p[...,3];e,u,d,l,r=k[1:-1,1:-1],k[:-2,1:-1],k[2:,1:-1],k[1:-1,:-2],k[1:-1,2:];o=np.repeat(np.repeat(e,2,0),2,1);t=(u!=d)&(l!=r)
    for i,j,v,h in((0,0,u,l),(0,1,u,r),(1,0,d,l),(1,1,d,r)):o[i::2,j::2]=np.where(t&(v==h),v,e)
    return np.stack([o>>24&255,o>>16&255,o>>8&255,o&255],-1).astype(np.uint8)
def curl(a): # 바닥 쪽이 자로 자른 듯 반듯한 그림의 두 끝을 들어 올려 초승달처럼 휜다
    h,w=a.shape[:2];u=(np.arange(w)-w*.62)/w;t=np.round(h*.62*np.maximum(0,-u)**1.7+h*.5*np.maximum(0,u)**1.7).astype(int);o=np.zeros((h+t.max()+1,w,4),np.uint8);H=len(o)
    for i in range(w):o[H-h-t[i]:H-t[i],i]=a[:,i]
    return o
STORM='1c0a3a 4a12a0 7a22e0 2f7dff 22c8ff 8ff4ff ffffff';FIRE='5a0c0c a81c14 e03a18 ff6a1c ffa42c ffe070 fff8d0';WHITE='7a3a10 c8781c f0b040 ffd878 fff2c0 ffffff ffffff'
A={k:art(n) for k,n in dict(cut='01-slash',heavy='02-heavy',blue='03-blue-slash',bheavy='04-blue-heavy',low='05-low-sweep',ring='06-ring-slash',storm='07-storm',fring='08-fire-ring',fground='09-fire-ground',fwave='10-fire-wave',claw='11-white-claw',blast='12-white-blast',parry='13-parry').items()}
A['gparry']=A['parry'];A['low']=curl(fine(A['low']));A['ring']=ramp(A['ring'],STORM);A['claw']=fine(A['claw']);A['scut']=ramp(A['cut'],STORM)[::-1];A['sdown']=ramp(A['cut'],STORM);A['fcut']=ramp(A['cut'],FIRE)[::-1];A['flow']=ramp(A['low'],FIRE);A['claw']=ramp(A['claw'],WHITE);A['blast']=ramp(A['blast'],WHITE)
# 그림마다 놓을 자리 [왼쪽 x, 아래 y, 너비], how=드러나는 방향, gr=바닥 조각이 시작되는 높이(그림의 비율)
B={'cut':(184,326,352,'arc'),'heavy':(120,344,470,'arc',.80),'blue':(160,334,408,'arc'),'bheavy':(140,346,452,'arc',.70),'low':(176,340,400,'x'),'ring':(112,338,498,'arc'),'storm':(185,350,480,'up',.80),'scut':(140,342,430,'rarc'),'sdown':(120,336,440,'arc'),
 'fring':(98,338,480,'ring'),'fground':(86,350,560,'up',.70),'fwave':(90,352,556,'arc',.72),'flow':(150,342,430,'x'),'fcut':(140,340,430,'rarc'),'claw':(400,290,208,'x'),'blast':(400,330,290,'x'),'parry':(355,300,190,'out'),'gparry':(345,340,190,'out')}
def frame(k,p=(0,1),d=0,g=1,mx=0,my=0,part=None):
    a=A[k].copy();h,w=a.shape[:2];y,x=np.mgrid[:h,:w].astype(float);how=B[k][3];u=(x-w/2)/w*2;v=(y-h/2)/h*2;al=a[...,3]>0
    n=nd.gaussian_filter(rng.rand(h,w),1.1);n=(n-n.min())/(n.max()-n.min())
    q=((np.arctan2(v,u)+np.pi)%(2*np.pi))/(2*np.pi)
    if how=='rarc':q=1-q
    if how=='x':q=x/w*.8+(1-y/h)*.2 if k!='blast' else np.hypot(x/w,v*.45)
    if how=='up':q=1-y/h+.22*(1-np.abs(u))
    if how=='out':q=np.hypot(u,v)/1.35
    if how=='ring':q=q*0+.5
    keep=(q>=p[0]+(n-.5)*.22*(p[0]>0))&(q<=p[1]+(n-.5)*(.12 if how in('arc','rarc') else .3))|((p[0]<=0)&(q<=p[1]))
    if p[1]>=1:keep|=q>=1
    gm=np.zeros_like(al)
    if len(B[k])>4:gm=y/h>B[k][4];keep=np.where(gm,(np.abs(u)+(n-.5)*.7+np.maximum(0,.9-y/h)*.8<g*1.1)&(g>0)|(g>=1),keep)
    m=al&keep
    if (how in('arc','rarc') or k in('low','flow')) and p[1]<1: # 휘두르는 중인 칼자국의 앞쪽 끝은 뾰족하게 모인다
        e=nd.distance_transform_edt(np.pad(al&~gm,1))[1:-1,1:-1];b=np.clip((q*90).astype(int),0,89);z=np.zeros(90);np.maximum.at(z,b[al],e[al]);z=nd.maximum_filter1d(z,5);t=np.clip((q-p[1]+.2)/.2,0,1);m&=gm|(e>=t**1.3*z[b])
    if d>0: # 가장자리부터 얇아지며 흐름을 따라 조각난다
        e=nd.distance_transform_edt(np.pad(al,1))[1:-1,1:-1];r=np.hypot(u*w/h,v);s=(np.sin(r*46+n*5)+1)/2;lim=np.where(gm,d*7,d*e.max()*1.05);m&=(e>lim*(.35+.65*s))|((n>1-.42*(1-d))&(e>1.2)&(d<.93));l,c=nd.label(m,np.ones((3,3)));z=np.bincount(l.ravel());m&=z[l]>2
    if d>.4 and gm.any():m&=~gm|(y/h-B[k][4]>((d-.4)*1.3+(n-.5)*.7)*(1-B[k][4])) # 바닥 조각은 위부터 들쭉날쭉하게 가라앉는다
    if part=='up':m&=(y<h*.52)|(x>w*.6)
    if part=='dn':m&=(y>h*.48)|(x>w*.6)
    a[~m]=0
    if mx:a=a[:,::-1]
    if my:a=a[::-1]
    return a
S={}
def put(names,k,specs):
    for n,s in zip(names.split(),specs):S[n]=(k,s)
F=lambda a=0,b=1,d=0,**e:dict(p=(a,b),d=d,**e)
put('a17 a18 a19 a20 a21','cut',[F(0,.42),F(.02),F(.12,d=.14),F(.36,d=.4),F(.52,d=.68)])
put('e13 e14 e15 e16 e18 e20 e21 e22 e23','heavy',[F(0,.46,g=0),F(g=.7),F(),F(.14,d=.14),F(.3,d=.32),F(.42,d=.5),F(.5,d=.64),F(.55,d=.78),F(.6,d=.9)])
put('f09 f10 f12 f14 f16 f18 f20','blue',[F(0,.45),F(),F(.1,d=.1),F(.22,d=.26),F(.36,d=.46),F(.48,d=.66),F(.55,d=.86)])
put('g08 g10 g12 g14 g17 g19 g21','bheavy',[F(g=.7),F(),F(.1,d=.12),F(.2,d=.28),F(.34,d=.46),F(.45,d=.66),F(.55,d=.86)])
put('h07 h08 h09','low',[F(0,.42),F(0,.75),F()]);put('h10 h12 h15 h18','scut',[F(),F(.1,d=.12),F(.28,d=.36),F(.45,d=.64)])
put('i11 i12 i13 i14 i16 i18 i20 i21','ring',[F(0,.3),F(0,.46),F(),F(.08,d=.1),F(.2,d=.28),F(.34,d=.48),F(.45,d=.68),F(.5,d=.86)])
put('j07 j09','low',[F(0,.4),F()]);put('j11','low',[F(.35,d=.45)]);put('j13','sdown',[F(0,.42)]);put('j15','sdown',[F()])
put('j16 j17 j18 j19 j20 j21 j22','storm',[F(0,1,g=.5),F(),F(d=.08),F(d=.24),F(d=.42),F(d=.6),F(d=.8)])
put('k05','flow',[F()]);put('k06','fcut',[F()]);put('k08 k09 k11 k12','fring',[F(mx=1),F(),F(my=1,d=.08),F(mx=1,my=1,d=.2)]);put('k14 k15 k16 k18 k20 k22','fground',[F(0,.45),F(0,.8),F(),F(d=.16),F(d=.42),F(d=.7)])
put('l06 l07','flow',[F(0,.6),F()]);put('l09 l10 l12 l14','fring',[F(my=1),F(mx=1),F(d=.1),F(mx=1,my=1,d=.24)]);put('l15 l16 l18 l20 l22','fground',[F(0,.5),F(),F(d=.16),F(d=.42),F(d=.7)])
put('m09 m10 m11 m12 m14 m15 m16 m18 m20','fwave',[F(0,.55,g=0),F(),F(.12,d=.06),F(.2,d=.16),F(.3,d=.28),F(.38,d=.42),F(.44,d=.56),F(.5,d=.72),F(.55,d=.88)])
# 터지는 빛은 가운데부터 비면서 바깥으로 흩어진다
P=[F(0,.3),F(0,.62),F(),F(.06),F(.2,d=.03),F(.32,d=.06),F(.42,d=.1),F(.52,d=.15),F(.6,d=.2),F(.66,d=.28),F(.7,d=.36)]
put('a23 a24 a25 a26','parry',[P[1],P[2],P[4],P[7]])
def front(k,y1,z,h,ys): # 기사 앞에 그릴 부분이 시작되는 줄. 고리는 아래 절반, 바닥 이펙트는 발치만 앞에 오고 칼자국은 모두 기사 뒤로 간다
    n=int(ys.max()-ys.min()+1);f=dict(fring=y1-h*z*.5,storm=306,fground=306,parry=-999,gparry=-999).get(k)
    return n if f is None else int(np.clip((f-(y1-(h-ys.min())*z))/z,0,n))
def main():
    G={}
    for n,(k,s) in S.items():
        a=frame(k,**s);x0,y1,w,*_=B[k];z=w/a.shape[1];ys,xs=np.nonzero(a[...,3])
        if len(xs)<8:print('빈 장면',n);continue
        G[n]=(a[ys.min():ys.max()+1,xs.min():xs.max()+1],round(x0+xs.min()*z,1),round(y1-(a.shape[0]-ys.min())*z,1),round(z,3),front(k,y1,z,a.shape[0],ys))
    W=2048;x=y=1;H=0;O=np.zeros((6000,W,4),np.uint8);J={}
    for n,(a,ox,oy,z,s) in sorted(G.items(),key=lambda q:-q[1][0].shape[0]):
        h,w=a.shape[:2]
        if x+w+1>W:x=1;y+=H+1;H=0
        O[y:y+h,x:x+w]=a;J[n]=[x,y,w,h,ox,oy,z,s];x+=w+1;H=max(H,h)
    O=O[:y+H+1];Image.fromarray(O).save('art/fx.webp',lossless=True,quality=100,method=5);json.dump(J,open('art/fx.json','w'),separators=(',',':'));print(O.shape,len(J))
if __name__=='__main__':main()
