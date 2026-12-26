# 5단계 공격의 오로라 빛을 만들어 fx/aurora.webp로 모은다. 실행: python3 tools/20-make-aurora.py
# 얇은 천에 빛알을 뿌려 접힌 천이 겹치는 자리를 밝게 쌓는 방식이라, 하얀 오로라 사진처럼 날 선 주름과 물결무늬가 생긴다. 게임은 검은 바탕을 빛으로 더해 그린다
import os,json,numpy as np,scipy.ndimage as nd
from PIL import Image
R=np.random.default_rng(5);F=5;W=448;HS=(704,448,384) # 커튼, 자락, 물결의 높이. 장면은 다섯 장씩
N=1_300_000
def wav(seed,ws,amps): # 부드러운 물결 함수
    g=np.random.default_rng(seed);ph=g.uniform(0,6.28,len(ws))
    return lambda u,t=0:sum(a*np.sin(w*u+p+t*(1+i*.4)) for i,(w,a,p) in enumerate(zip(ws,amps,ph)))
def ink(xs,ys,ws,h,gain):
    S=2;a=np.histogram2d(ys*S,xs*S,bins=(h*S,W*S),range=((0,h*S),(0,W*S)),weights=ws)[0];a=nd.gaussian_filter(a,.9);a=a+.35*nd.gaussian_filter(a,7);a=a.reshape(h,S,W,S).mean((1,3));a=a/np.percentile(a[a>0],99.3)*gain;return 1-np.exp(-a)
def tint(l): # 어두운 곳은 푸르게, 밝은 곳은 하얗게
    l=np.clip(l,0,1);y=np.arange(l.shape[0])[:,None];x=np.arange(W)[None];e=np.minimum(np.minimum(x,W-1-x)/26,1);l=l*e
    return np.stack([l**1.45*250,l**1.18*252,l**.92*255],-1).clip(0,255).astype(np.uint8)
def curtain(k,h):
    X=[];Y=[];G=[]
    for sd,cx,by,wd,am,n in((3,0,.80,.34,1,1.),(8,-.62,.62,.34,.7,.6),(14,.60,.50,.34,.65,.6),(21,.05,.80,.62,.5,.6)):
        m=int(N*n);u=R.uniform(-1,1,m);v=R.random(m)**1.25;f=wav(sd,(5,9,17,31),(.42,.3,.16,.07));j=wav(sd+50,(3,8,19),(.07,.05,.025));s=wav(sd+90,(43,97,160),(.5,.4,.3))
        w=wd*(.45+.75*k);x=cx*(.5+.5*k)+w*(.5*u+f(u,k*1.5+v*.55))*(1+1.15*v**1.3)+.22*v*np.sin(2.6*v+sd+k)+.05*np.sin(7*v+u*3+sd+k*2);y=by+j(u,k)-.26*u*u-v*1.25
        X.append(W*(.5+x*.5));Y.append(y*h);G.append(am*(1-u*u)**.6*(np.exp(-2.3*v)+.16)*(1+.75*s(u)).clip(.05))
    return ink(*map(np.concatenate,(X,Y,G)),h,2.5)
def swoosh(k,h): # 원의 중심은 왼쪽 가운데. 위에서 아래로 휘두른 자락
    X=[];Y=[];G=[];e=.55+.45*k**.6
    for sd,rr,am in((4,1,1),(9,.8,.6),(17,.62,.4)):
        m=N//1;u=R.random(m);v=R.random(m)**1.5;f=wav(sd,(6,13,27),(.05,.03,.014));s=wav(sd+30,(37,83,140),(.5,.4,.3))
        q=-1.72+2.75*e*u+f(u*2,k+v*2)*1.8-v*(.55+.2*np.sin(u*7+sd));r=rr*(1+1.2*f(u*1.3,k*2+v))-v*(.16+.42*np.sin(u*3.14)**.7)*(.8+.5*k)
        X.append(W*(.1+.8*r*np.cos(q)));Y.append(h*(.53+.47*r*np.sin(q)));G.append(am*np.sin(u*3.14)**.55*np.exp(-2.6*v)*(1+.7*s(u+v*.05)).clip(.05))
    return ink(*map(np.concatenate,(X,Y,G)),h,2.3)
def ripple(k,h): # 아래 가운데에서 부챗살로 퍼지는 조개껍데기 물결
    X=[];Y=[];G=[]
    for sd,am in((2,1),(11,.7)):
        m=int(N*1.5);s=R.random(m)**.7;t=R.uniform(-1,1,m);f=wav(sd,(4,9),(.5,.3))
        n=7;z=s*n+.5*f(t*2.2,k);c=z-np.floor(z);L=(np.floor(z)+1)/n # 겹겹의 조개: 바깥 테두리로 빛이 몰린다
        p=1-(1-c)**2.6;arc=.10*np.sin(t*(11+sd)+np.floor(z)*2.1+k*1.5)*(.4+L);r=((np.floor(z)+p)/n+arc*p)*(.40+.46*k**.7);a=t*1.42+.12*np.sin(z*3+sd+k)+.06*np.sin(t*23+p*3)
        X.append(W*(.5+.5*r*np.sin(a)*1.02));Y.append(h*(.97-.95*r*np.cos(a)));G.append(am*(1-t*t)**.5*(1-.75*s)*(1+.5*np.sin(t*70+sd)))
    return ink(*map(np.concatenate,(X,Y,G)),h,2.6)
if __name__=='__main__':
    os.makedirs('fx',exist_ok=True);O=Image.new('RGB',(W*F,sum(HS)));y=0
    for fn,h in zip((curtain,swoosh,ripple),HS):
        for i in range(F):O.paste(Image.fromarray(tint(fn(i/(F-1),h))),(i*W,y))
        y+=h
    O.save('fx/aurora.webp',quality=80,method=5);print(O.size,os.path.getsize('fx/aurora.webp')//1024,'KB')
