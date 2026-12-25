# 기사 몸과 망토를 부위별로 나눈 지도를 만든다(art/body.webp). 꾸미기 갑옷과 망토는 이 지도 위에 새로 칠한다
# 실행: python3 tools/12-map-body.py art
# 원본 조각에는 투구, 칼, 방패를 떼어 낸 자국과 녹 얼룩이 남아 있어서, 자국은 메우고 얼룩은 지워 깨끗한 면으로 만든다
# 빨강=부위*24 (1 윤곽 2 쇠 3 가죽 4 천 5 그대로 둠 6 쇠판 아래 테 7 천 끝단 8 버클), 초록=밝기, 파랑=망토에서 아래 끝까지의 거리*4
import sys,json,numpy as np,scipy.ndimage as nd
from PIL import Image
OUT=sys.argv[1];R=[];O8=np.ones((3,3))
def disk(r): y,x=np.mgrid[-r:r+1,-r:r+1];return x*x+y*y<=r*r+1
def big(m,n): l,k=nd.label(m,O8);z=np.bincount(l.ravel());z[0]=0;return (z>=n)[l]
def norm(v,w,s): a=nd.gaussian_filter(v*w,s);b=nd.gaussian_filter(w.astype(float),s);return a/np.maximum(b,1e-4)
def frame(J,im,n):
    r=J['r'];P={k:r[n+k] for k in 'bchws' if n+k in r};x0=min(p[4] for p in P.values())-6;y0=min(p[5] for p in P.values())-6;x1=max(p[4]+p[2]*(p[6] if len(p)>6 else 1) for p in P.values())+6;y1=max(p[5]+p[3] for p in P.values())+6;w,h=int(x1-x0),int(y1-y0);L={}
    for k,p in P.items():
        a=np.zeros((h,w,4),np.uint8);X,Y=int(round(p[4]-x0)),int(round(p[5]-y0));a[Y:Y+p[3],X:X+p[2]]=im[p[1]:p[1]+p[3],p[0]:p[0]+p[2]];L[k]=a
    b,c=L['b'],L.get('c',np.zeros((h,w,4),np.uint8));col=np.where(b[...,3:]>0,b,c)[...,:3].astype(float);on=(b[...,3]>0)|(c[...,3]>0);g=np.zeros((h,w),bool)
    for k in 'hws':
        if k in L:g|=L[k][...,3]>0
    M=col.max(2);m=col.min(2);sat=(M-m)/np.maximum(M,1);r_,g_,b_=col[...,0],col[...,1],col[...,2]
    fx=on&(((g_>r_+45)&(b_>r_+30)&(M>110))|((m>205)&(sat<.16)));fx=big(nd.binary_closing(fx,disk(2))&on,260)&~(g&False)
    if fx.any():cy=on&(g_>r_+45);l,k=nd.label(fx,O8);keep=[i for i in range(1,k+1) if (cy&(l==i)).sum()>120];fx=nd.binary_dilation(np.isin(l,keep),iterations=2)&on&(M>70) if keep else fx&False
    body=on&~fx;hole=nd.binary_closing(np.pad(body,8),disk(4))[8:-8,8:-8]&~fx;hole=nd.binary_fill_holes(hole);body=hole&~(g&~on&~nd.binary_dilation(on,iterations=2))
    core=nd.binary_opening(body,disk(5));core=big(core,90);l,k=nd.label(core,O8) # 얇게 남은 투구와 방패의 윤곽을 버린다
    body=body&nd.binary_dilation(core,disk(3));hs=np.zeros((h,w),bool)
    for k in 'hs':
        if k in L:hs|=L[k][...,3]>0
    body&=~(nd.binary_dilation(hs,iterations=3)&~nd.binary_dilation(nd.binary_opening(np.pad(body,12,mode='edge'),disk(9))[12:-12,12:-12],disk(2)));l,k=nd.label(body,O8);z=np.bincount(l.ravel());z[0]=0;body=(z>max(500,z.max()*.12))[l]
    ink=body&(M<48);ink=body&(nd.gaussian_filter(ink.astype(float),.8)>.42)
    red=on&(r_>g_*1.62)&(r_>b_*1.45)&(M>52);brown=on&~red&(r_>b_*1.32)&(M>52);met=on&~red&~brown&(M>=48)
    near=nd.binary_dilation(g,iterations=3);clean=~near # 장비가 덮던 자리의 색은 믿지 않는다
    # 녹: 쇠에 둘러싸인 작은 갈색 얼룩
    l,k=nd.label(brown,O8)
    if k:
        z=np.bincount(l.ravel(),minlength=k+1);rim=nd.binary_dilation(brown,iterations=2)&~brown
        for i,s in enumerate(nd.find_objects(l),1):
            s=tuple(slice(max(0,q.start-3),q.stop+3) for q in s);a=l[s]==i;ring=nd.binary_dilation(a,iterations=2)&~a;t=(met[s]&ring).sum();u=((ink[s]|red[s])&ring).sum()
            if z[i]<420 and t>u*1.1:brown[s]&=~a;met[s]|=a;clean[s]&=~a
    v=[nd.gaussian_filter((q&(clean|(~near))).astype(float),1.9)+1e-3*nd.gaussian_filter((q&(clean|~near)).astype(float),12) for q in(met,brown,red)];lab=np.argmax(v,0)+2
    for i in(2,3,4): # 자잘한 조각은 둘레의 부위에 합친다
        a=(lab==i)&body;s=a&~big(a,70)
        if s.any():
            w2=[np.where(j==i,0,nd.gaussian_filter(((lab==j)&body&~s).astype(float),4)) for j in(2,3,4)];q=np.argmax(w2,0)+2;lab[s]=q[s]
    ink2=ink&~near;ink2=big(ink2,14)
    lum=M/255;good=body&~ink&clean&(M>=48);Ls=np.where(good,lum,norm(lum,good,3.5));Ls=norm(Ls,body&~ink2,1.1) # 녹과 자국의 밝기는 둘레에서 가져온다
    for i,(lo,hi) in {2:(5,97),3:(5,97),4:(5,98)}.items():
        a=body&(lab==i)&~ink2
        if a.sum()>40:p,q=np.percentile(Ls[a],[lo,hi]);Ls[a]=np.clip(.16+(Ls[a]-p)/max(.12,q-p)*.76,0,1)
    ws=L['w'][...,3]>0 if 'w' in L else hs&False;Ls*=1-.5*nd.gaussian_filter((ws&body).astype(float),3) # 칼이 덮던 자리는 그늘로 둔다
    sil=body&~nd.binary_erosion(body,disk(2));ink2|=sil;out=np.where(body,lab,0)
    d=nd.distance_transform_edt(~ink2);sh=lambda a,n:np.concatenate([a[n:],np.zeros((n,w),a.dtype)]) # 아래에 있는 윤곽까지의 거리로 쇠판의 아래 테를 만든다
    up=np.zeros((h,w),bool)
    for q in range(1,6):up|=sh(ink2,q)
    me=body&(lab==2)&~ink2;t=me&up&~nd.binary_dilation(ink2&~sh(ink2,4)&False,iterations=1);t=nd.binary_opening(t,np.ones((2,4)));t=big(t,26);out[t]=6
    cl=body&(lab==4);cl2=big(cl,700);dist=np.zeros((h,w));run=np.zeros(w)
    for q in range(h-1,-1,-1):run=np.where(body[q],run+1,0);dist[q]=run
    dist[~cl2]=63
    bot=np.zeros((h,w),bool)
    for q in range(1,9):bot|=sh(~body,q)
    hem=cl2&bot&~ink2;hem=big(nd.binary_opening(hem,np.ones((2,3))),20);out[hem]=7;out[ink2]=1;out[fx]=5
    y,x=np.nonzero(out);X0,Y0,X1,Y1=x.min(),y.min(),x.max()+1,y.max()+1;a=np.zeros((h,w,4),np.uint8);a[...,0]=out*24;a[...,1]=np.round(Ls*15)*17;a[...,2]=np.clip(dist,0,63)*4;a[...,3]=(out>0)*255;fxc=np.dstack([col,on*255.]).astype(np.uint8);a[fx]=fxc[fx];a[a[...,3]==0]=0
    return a[Y0:Y1,X0:X1],int(X0+x0),int(Y0+y0),fx[Y0:Y1,X0:X1]
S={};F={}
for f in('knight','combo','flame'):
    J=json.load(open(f'{OUT}/soft/{f}.json'));im=np.asarray(Image.open(f'{OUT}/soft/{f}.webp').convert('RGBA'))
    for n in sorted({k[:-1] for k in J['r'] if k[-1]=='b'}):
        a,x,y,fx=frame(J,im,n)
        if fx.any(): # 칼바람처럼 그대로 둘 그림은 따로 담는다
            q=np.zeros_like(a);q[fx]=a[fx];F[n]=(q,x,y);a[fx]=0
        S[n]=(a,x,y)
def pack(S,name):
    W=2040;X=Y=1;H=0;J={};O=np.zeros((6000,W,4),np.uint8)
    for n in sorted(S,key=lambda n:-S[n][0].shape[0]):
        a,x,y=S[n];h,w=a.shape[:2]
        if X+w+1>W:X=1;Y+=H+1;H=0
        O[Y:Y+h,X:X+w]=a;J[n]=[X,Y,w,h,x,y];X+=w+1;H=max(H,h)
    O=O[:Y+H+1];return O,J
for n,(q,x,y) in F.items():S[n+'x']=(q,x,y)
for n,(a,x,y) in list(S.items()):
    v,u=np.nonzero(a[...,3]);S[n]=(a[v.min():v.max()+1,u.min():u.max()+1],int(x+u.min()),int(y+v.min()))
O,J=pack(S,'body');Image.fromarray(O).save(OUT+'/body.webp',lossless=True,quality=100,method=5);json.dump(J,open(OUT+'/body.json','w'),separators=(',',':'));print(O.shape,len(J),list(F))
