# 카툰 도트를 그리는 붓. 5-draw-foes.py와 7-draw-gear.py가 함께 쓴다
# 부품은 오른쪽을 보고 그리고, 빛은 오른쪽 위에서 온다
import numpy as np,scipy.ndimage as nd
from PIL import Image,ImageDraw
Q=2.6;SS=4;INK=(20,17,27);LT=np.array([.46,-.68,.57]);LT/=np.linalg.norm(LT)
hexc=lambda h:np.array(h,float) if not isinstance(h,str) else np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def ramp(h):
    c=hexc(h);m=lambda a,k:c+(np.array(a,float)-c)*k
    return np.array([m((30,14,52),.62),m((44,20,66),.36),c,m((255,238,190),.24),m((255,250,226),.55)])
def spline(p,n=10):
    p=np.array(p,float);N=len(p);o=[]
    for i in range(N):
        a,b,c,d=p[i-1],p[i],p[(i+1)%N],p[(i+2)%N]
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
CEL=0 # 1이면 둥근 입체 대신 바탕색, 그림자 한 단계, 짧은 빛만 쓰는 평평한 만화 칠로 그린다
def shift(m,dx,dy):
    o=np.zeros_like(m);h,w=m.shape;o[max(0,dy):h+min(0,dy),max(0,dx):w+min(0,dx)]=m[max(0,-dy):h+min(0,-dy),max(0,-dx):w+min(0,-dx)];return o
class Art:
    def __init__(s,x0,y0,x1,y1,k=1):
        s.x0,s.y0,s.q=x0,y0,Q*k;s.w,s.h=int(np.ceil((x1-x0)*s.q)),int(np.ceil((y1-y0)*s.q));s.f=lambda x,y:(x,y);s.ry=1;s.c=np.zeros((s.h,s.w,3));s.a=np.zeros((s.h,s.w),bool);s.m=s.a.copy()
    def px(s,p): return [((x-s.x0)*s.q*SS,(y-s.y0)*s.q*SS) for x,y in (s.f(*v) for v in p)]
    def mask(s,p):
        im=Image.new('L',(s.w*SS,s.h*SS));ImageDraw.Draw(im).polygon(s.px(p),fill=1);return np.asarray(im)>0
    def down(s,m): return m.reshape(s.h,SS,s.w,SS).mean((1,3))>=.5
    def paint(s,M,col,R=4,line=1,metal=0,amb=0,clip=0):
        """M=촘촘한 모양. 가장자리에서 안쪽으로 부풀려 둥근 입체로 보고 다섯 단계로 칠한다"""
        if clip:M=M&np.kron(s.m,np.ones((SS,SS),bool))
        m=s.down(M)
        if not m.any():return s
        if CEL:return s.cel(m,col,R,line,metal,amb)
        r=R*s.q*SS;d=np.minimum(nd.distance_transform_edt(np.pad(M,2))[2:-2,2:-2],r);z=np.sqrt(np.maximum(0,1-(1-d/r)**2))*r;z=nd.gaussian_filter(z,SS*1.1);gy,gx=np.gradient(z)
        L=(-gx*LT[0]-gy*LT[1]+LT[2])/np.sqrt(gx*gx+gy*gy+1);yy=np.nonzero(M.any(1))[0];v=(np.arange(M.shape[0])-yy[0])/max(1,yy[-1]-yy[0]);L=L-(v[:,None]-.45)*.2+amb
        L=L.reshape(s.h,SS,s.w,SS).mean((1,3));t=np.array([.02,.36,.80,.955]) if not metal else np.array([.15,.42,.72,.86]);i=np.digitize(L,t);C=ramp(col)[i]
        if line:e=nd.binary_dilation(m)&~m;s.c[e]=INK;s.a|=e
        s.c[m]=C[m];s.a|=m;s.m=m;return s
    def cel(s,m,col,R,line,metal,amb):
        c=hexc(col);mx=lambda a,k:c+(np.array(a,float)-c)*k;sh,lo,hi=mx((38,16,58),.40),mx((26,12,46),.62),mx((255,246,214),.46 if metal else .30)
        if line:e=nd.binary_dilation(m)&~m;s.c[e]=INK;s.a|=e
        s.c[m]=c if amb>-.2 else lo
        if R<9 and amb>-.2:
            w=2*nd.distance_transform_edt(np.pad(m,1)).max();n=int(np.clip(round(w*(.17 if metal else .15)),1,5));k=max(1,round(n*.75))
            s.c[m&~shift(m,k,-n)]=sh # 왼쪽 아래 가장자리만 또렷하게 어둡다
            if w>6:
                i=nd.binary_erosion(m);g=i&~shift(i,-max(1,n//2),max(1,n//2));Y,X=np.nonzero(m);yy,xx=np.mgrid[:s.h,:s.w];u=(xx-X.min())/max(1,np.ptp(X))-(yy-Y.min())/max(1,np.ptp(Y));s.c[g&(u>(-.1 if metal else .3))]=hi
        s.a|=m;s.m=m;return s
    def blob(s,p,col,**o): return s.paint(s.mask(spline(p)),col,**o)
    def poly(s,p,col,**o): return s.paint(s.mask(p),col,**o)
    def ell(s,cx,cy,rx,ry,col,rot=0,**o):
        ry/=s.ry;t=np.linspace(0,2*np.pi,48,endpoint=False);c,n=np.cos(np.radians(rot)),np.sin(np.radians(rot));return s.poly([(cx+rx*np.cos(a)*c-ry*np.sin(a)*n,cy+rx*np.cos(a)*n+ry*np.sin(a)*c) for a in t],col,**o)
    def limb(s,L,col,**o):
        """L=[(x,y,굵기)…]를 잇는 둥근 팔다리"""
        M=np.zeros((s.h*SS,s.w*SS),bool);Y,X=np.mgrid[:s.h*SS,:s.w*SS]
        for (a,b,r),(c,d,e) in zip(L,L[1:]):
            (ax,ay),(bx,by)=s.px([(a,b),(c,d)]);l=(bx-ax)**2+(by-ay)**2 or 1;t=np.clip(((X-ax)*(bx-ax)+(Y-ay)*(by-ay))/l,0,1);M|=np.hypot(X-ax-(bx-ax)*t,Y-ay-(by-ay)*t)<(r+(e-r)*t)*s.q*SS
        return s.paint(M,col,**o)
    def flat(s,p,col,clip=0,sm=0):
        m=s.down(s.mask(spline(p) if sm else p))
        if clip:m&=s.m
        s.c[m]=hexc(col) if isinstance(col,str) else col;s.a|=m;return s
    def line(s,p,w=.45,col=INK,clip=0):
        im=Image.new('L',(s.w*SS,s.h*SS));ImageDraw.Draw(im).line(s.px(p),fill=1,width=max(SS if CEL else 1,int(w*s.q*SS)),joint='curve');m=np.asarray(im).reshape(s.h,SS,s.w,SS).mean((1,3))>=.42
        if clip:m&=s.m
        s.c[m]=hexc(col) if isinstance(col,str) else col;s.a|=m;return s
    def spots(s,col,seed,th=.63,g=1.6,k=.55):
        """마지막 모양 위에 얼룩(녹, 흉터, 돌결)을 낸다"""
        n=nd.gaussian_filter(np.random.default_rng(seed).random((s.h,s.w)),g*s.q/2.6);n=(n-n.min())/(n.max()-n.min());m=s.m&(n>th)&nd.binary_erosion(s.m);s.c[m]=s.c[m]*(1-k)+hexc(col)*k;return s
    def get(s):
        if CEL:e=nd.binary_dilation(np.pad(s.a,1))[1:-1,1:-1]&~s.a;s.c[e]=INK;s.a|=e # 바깥 윤곽은 한 겹 더 굵게
        return np.dstack([np.clip(s.c,0,255),s.a*255]).round().astype(np.uint8)
