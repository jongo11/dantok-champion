# 기사(knight, combo, flame), 5단계 기사(stage5), 꾸미기 장비(gear)의 부드러운 그림을 몬스터와 같은 도트로 다시 찍는다. 실행: python3 tools/15-dot-knight.py
# 몬스터처럼 색은 30가지쯤만 쓰고, 색을 덩어리로 칠하고, 점 크기는 .25칸(원래 그림의 1.25점)이다. 다듬기 전 그림과 자리표는 art/soft/에 있고 앞 번호 도구들은 그쪽을 읽고 쓴다
import json,numpy as np,scipy.ndimage as nd
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageFilter
Z=1.25;INK=(18,14,20);FIRE=np.array([(150,178,204),(206,224,238)],float);LW=np.array([.3,.59,.11]);DW=np.array([.55,.75,.45]);FS=('knight','combo','flame','stage5')
def pre(c,sat=1.3):
    """밝고 어두운 차이와 색을 또렷하게 한다"""
    f=c.astype(float);L=f@LW;t=np.clip((L-7)/218,0,1);t=t*t*(3-2*t)*.25+t**.72*.75;o=f*(t*242/np.maximum(L,1))[...,None];g=(o@LW)[...,None];return np.clip(g+(o-g)*sat,0,255)
def flat(c,al,it=3,r=2,sg=20):
    """비슷한 색끼리만 섞어 번진 곳을 평평한 덩어리로 만든다"""
    c=c.astype(float);w0=al.astype(float)
    for _ in range(it):
        S=np.zeros_like(c);W=np.zeros(al.shape)
        for dy in range(-r,r+1):
            for dx in range(-r,r+1):
                q=np.roll(c,(dy,dx),(0,1));w=np.roll(w0,(dy,dx),(0,1))*np.exp(-((q-c)**2).sum(-1)/(2*sg*sg));S+=q*w[...,None];W+=w
        c=np.where((W>0)[...,None],S/np.maximum(W,1e-6)[...,None],c)
    return c
def small(a,ox,oy,z=Z):
    """원래 그림의 z점을 한 점으로 줄인다. 조각끼리 맞도록 칸은 장면의 자리에서 센다. [그림, 알파, 새 x, 새 y, 칸을 덮은 만큼을 세는 함수]"""
    al=a[...,3]>127;h,w=al.shape
    if not al.any():al=al.copy();al[0,0]=True
    i=nd.distance_transform_edt(~al,return_distances=False,return_indices=True);c=flat(a[...,:3][i[0],i[1]],al)
    X=int(np.floor(ox/z));Y=int(np.floor(oy/z));W=int(np.ceil((ox+w)/z))-X;H=int(np.ceil((oy+h)/z))-Y;p=4;b=(X*z-ox+p,Y*z-oy+p,X*z-ox+p+W*z,Y*z-oy+p+H*z)
    c=np.pad(c,((p,p),(p,p),(0,0)),mode='edge');rs=lambda m:np.asarray(Image.fromarray(m.astype(np.float32)).resize((W,H),Image.BOX,box=b));cov=lambda m:rs(np.pad(m.astype(float),p))
    return np.dstack([rs(c[...,k]) for k in range(3)]),cov(al)>=.5,X*z,Y*z,cov
def whole(L):
    """한 장면의 조각(망토, 몸, 투구, 방패, 무기)을 합쳐서 줄인다. 따로 줄이면 조각 사이 틈이 까만 얼룩이 된다"""
    x=min(l[2] for l in L);y=min(l[3] for l in L);w=max(l[2]+l[1].shape[1] for l in L)-x;h=max(l[3]+l[1].shape[0] for l in L)-y;U=np.zeros((h,w,4),np.uint8);top=np.full((h,w),-1);M=[]
    for i,(n,a,ox,oy) in enumerate(L):
        m=np.zeros((h,w),bool);s=slice(oy-y,oy-y+a.shape[0]),slice(ox-x,ox-x+a.shape[1]);m[s]=a[...,3]>127;U[s][m[s]]=a[m[s]];top[m]=i;M.append(m)
    c,V,X,Y,cov=small(U,x,y);T=np.stack([cov(top==i) for i in range(len(L))]).argmax(0);own=[]
    for i,(n,a,ox,oy) in enumerate(L):own.append((n,V&(T==i),V&(T!=i)&(cov(M[i])>=.5),*(small(a,ox,oy)[:4] if len(L)>1 else(None,)*4)))
    return c,V,X,Y,own
def sharp(c):
    return np.asarray(Image.fromarray(np.clip(c,0,255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.2,120,2)))
def palette(P,k):
    """진한 색과 어두운 색을 더 챙겨 k색을 고른다"""
    s=P.max(1)-P.min(1);dk=P[(P.max(1)<120)&(s>16)];P=np.concatenate([P]+[dk]*4+[P[s>90]]*3+[P[s>150]]*4);im=Image.fromarray(P[None].astype(np.uint8)).quantize(k,Image.MEDIANCUT,kmeans=3,dither=0)
    q=np.asarray(im.getpalette()[:len(im.getcolors())*3],float).reshape(-1,3);q[q.sum(1).argmin()]=INK;return q
def tidy(m,V,pal,mn=4):
    """작은 얼룩을 둘레에서 가장 많이 닿는 색으로 메운다. 눈빛처럼 둘레와 아주 다른 밝은 점은 남긴다"""
    N=np.ones((3,3));L=pal@LW
    for t in(2,mn):
        for k in range(len(pal)):
            l,n=nd.label((m==k)&V,N)
            if not n:continue
            sz=np.bincount(l.ravel())
            for j,s in enumerate(nd.find_objects(l),1):
                if sz[j]>=t:continue
                s=tuple(slice(max(0,q.start-1),q.stop+1) for q in s);r=l[s]==j;e=nd.binary_dilation(r,N)&~r&V[s]
                if not e.any():continue
                b=np.bincount(m[s][e]).argmax()
                if L[k]-L[b]>95 and sz[j]>1 or L[b]-L[k]>70 and sz[j]>2:continue
                m[s][r]=b
    return m
def near(c,pal,V,it=4,lam=130):
    """가장 가까운 색을 고르되, 둘레 점들과 되도록 같은 색을 쓰게 해서 얼룩을 없앤다"""
    D=(((pre(sharp(c))[...,None,:]-pal)*DW)**2).sum(-1);m=D.argmin(-1);K=np.array([[.7,1,.7],[1,0,1],[.7,1,.7]])
    for _ in range(it):
        N=np.stack([nd.convolve(((m==k)&V).astype(float),K,mode='constant') for k in range(len(pal))],-1);m=(D-lam*N).argmin(-1)
    return m
def dot(z):
    (c,V,X,Y,own),pal,edge=z;m=tidy(near(c,pal,V),V,pal);R=[]
    if edge:e=V&~nd.binary_erosion(np.pad(V,1))[1:-1,1:-1];m=np.where(e&(pal[m]@LW<95),pal.sum(1).argmin(),m)
    else: # 5단계의 흰 불꽃은 가장자리에 옅은 하늘빛 두 겹을 둘러 도트 불꽃으로 보이게 한다
        q=nd.distance_transform_cdt(np.pad(nd.binary_fill_holes(V),1),'chessboard')[1:-1,1:-1];l=pal[m]@LW;w=V&(l>185)&(np.ptp(pal[m],-1)<60);m=np.where(w&(q==1),len(pal)-2,np.where(w&(q<=3),len(pal)-1,m))
    for n,a,u,c2,_,x2,y2 in own:
        k=m.copy()
        if u.any(): # 다른 조각에 가려진 자리는 제 색으로 칠한다
            q=near(c2,pal,np.ones(c2.shape[:2],bool));i,j=np.nonzero(u);k[i,j]=q[np.clip(i+round((Y-y2)/Z),0,q.shape[0]-1),np.clip(j+round((X-x2)/Z),0,q.shape[1]-1)]
        v=a|u
        if not v.any():v[0,0]=True
        i,j=np.nonzero(v);s=slice(i.min(),i.max()+1),slice(j.min(),j.max()+1);o=np.dstack([pal[k[s]].astype(np.uint8),v[s]*np.uint8(255)]);o[~v[s]]=0;R.append((n,o,X+s[1].start*Z,Y+s[0].start*Z))
    return R
def pack(T,W):
    X=Y=1;H=0;O=np.zeros((9000,W,4),np.uint8);P={}
    for n in sorted(T,key=lambda n:-T[n].shape[0]):
        a=T[n];h,w=a.shape[:2]
        if X+w+1>W:X=1;Y+=H+1;H=0
        O[Y:Y+h,X:X+w]=a;P[n]=[X,Y,w,h];X+=w+1;H=max(H,h)
    return O[:Y+H+1],P
def main():
    S={f:(json.load(open(f'art/soft/{f}.json')),np.asarray(Image.open(f'art/soft/{f}.webp').convert('RGBA'))) for f in(*FS,'gear')};px=lambda f,q:S[f][1][q[1]:q[1]+q[3],q[0]:q[0]+q[2]]
    G={}
    for f in FS:
        for n in sorted(S[f][0]['r'],key=lambda n:'cbhsw'.find(n[3:])):q=S[f][0]['r'][n];G.setdefault((f,n if n[:3]=='n58' else n[:3]),[]).append(((f,n),px(f,q),q[4],q[5]))
    for n,q in S['gear'][0].items():G['gear',n]=[(('gear',n),px('gear',q),0,0)]
    with ProcessPoolExecutor(4) as X:
        T=dict(zip(G,X.map(whole,G.values(),chunksize=2)));smp=lambda L,s:np.concatenate([pre(sharp(T[k][0])[nd.binary_erosion(T[k][1])])[::s] for k in L])
        P=palette(smp([k for k in T if k[0] in FS[:3]],23),32);s5=smp([k for k in T if k[0]=='stage5'],23);l=s5@LW;P5=np.concatenate([palette(s5[l<150],22),palette(s5[l>=150],12)[1:],FIRE]);pl=lambda k:P if k[0] in FS[:3] else P5 if k[0]=='stage5' else palette(smp([k],1),24)
        D={r[0]:r[1:] for R in X.map(dot,[(v,pl(k),k[0]!='stage5') for k,v in T.items()],chunksize=2) for r in R}
    for f in(*FS,'gear'):
        E,A=S[f];t={k[1]:v[0] for k,v in D.items() if k[0]==f}
        if f=='stage5': # 불꽃 효과는 크기는 두고 색 수만 줄인다
            for n,q in E['x'].items():
                a=px(f,q).copy();al=a[...,3]>8;v=np.minimum(255,(a[...,3].astype(int)+16)//32*32);a[...,:3]=np.asarray(Image.fromarray(a[...,:3]).quantize(48,Image.MEDIANCUT,dither=0).convert('RGB'));a[...,3]=v;a[~al|(v==0)]=0;t['x/'+n]=a
        O,R=pack(t,2040 if f in('stage5','gear') else 1536)
        if f=='gear':
            for n,q in R.items():o=E[n];k=D[f,n];E[n]=[*q,round((o[4]-k[1])/Z,2),round((o[5]-k[2])/Z,2),round(o[6]*Z,4)]
        else:
            for n,q in R.items():
                if n[:2]=='x/':E['x'][n[2:]]=[*q,*E['x'][n[2:]][4:]]
                else:E['r'][n]=[*q,D[f,n][1],D[f,n][2],Z]
        Image.fromarray(O).save(f'art/{f}.webp',lossless=True,quality=100,method=4);json.dump(E,open(f'art/{f}.json','w'),separators=(',',':'));print(f,O.shape)
if __name__=='__main__':main()
