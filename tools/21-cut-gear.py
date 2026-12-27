# 픽셀바나나로 새로 그린 꾸미기 장비(art/gear-new/raw)를 다듬어 art/gear.webp, gear.json(투구, 무기, 방패, 망토, 단추 그림)과
# gear/wear.webp, art/wear.json(갑옷을 동작마다 입힌 몸)으로 만든다. 실행: python3 tools/21-cut-gear.py
import json,os,glob,importlib.util,numpy as np,scipy.ndimage as nd
from PIL import Image,ImageDraw
_s=importlib.util.spec_from_file_location('hero','tools/16-cut-hero.py');H=importlib.util.module_from_spec(_s);_s.loader.exec_module(H)
RAW='art/gear-new/raw/';O8=np.ones((3,3))
def key(im):
    """단색 바탕을 빼고 가장자리에 묻은 바탕색을 지운다"""
    c=im.astype(int);r,g,b=c[...,0],c[...,1],c[...,2];mg=np.median(c[:8].reshape(-1,3),0)[0]>128;k=np.minimum(r,b)-g if mg else g-np.maximum(r,b)
    s=k>110;s=nd.binary_propagation(s,mask=k>50)|(k>150);o=c.copy();e=nd.binary_dilation(s,iterations=3)&~s;q=np.maximum(k,0)
    if mg:
        for z in(0,2):o[...,z]=np.where(e,c[...,z]-q,c[...,z])
    else:o[...,1]=np.where(e,g-q,g)
    return np.dstack([o.clip(0,255),np.where(s,0,255)]).astype(np.uint8)
def dots(a,x0,y0,w,h,z,cols=0):
    """a의 (x0,y0)부터 z점마다 한 점으로 모아 w x h 도트로 만든다"""
    o=np.zeros((h,w,4),np.uint8);H0,W0=a.shape[:2]
    for j in range(h):
        for i in range(w):
            u0,u1,v0,v1=x0+i*z,x0+(i+1)*z,y0+j*z,y0+(j+1)*z;U0,U1,V0,V1=max(0,round(u0)),min(W0,round(u1)),max(0,round(v0)),min(H0,round(v1))
            if U1<=U0 or V1<=V0:continue
            b=a[V0:V1,U0:U1].reshape(-1,4);m=b[:,3]>0
            if m.mean()<.5:continue
            q=a[max(0,round((v0+v1)/2-1)):round((v0+v1)/2+1),max(0,round((u0+u1)/2-1)):round((u0+u1)/2+1)].reshape(-1,4);q=q[q[:,3]>0];q=q if len(q) else b[m];o[j,i,:3]=np.median(q[:,:3],0);o[j,i,3]=255
    return pal(o,cols) if cols else o
def pal(o,n):
    m=o[...,3]>0;im=Image.fromarray(o[m][:,:3].reshape(1,-1,3)).quantize(n,method=0,kmeans=3,dither=0).convert('RGB');o=o.copy();o[m,:3]=np.asarray(im).reshape(-1,3);return o
ARM={'steel':(1,0),'blue':(1,1),'crimson':(2,0),'shadow':(2,1),'gold':(3,0),'ranger':(3,1),'holy':(4,0),'leather':(4,1)}
def armor(n):
    f,c=ARM[n];a=key(np.asarray(Image.open(RAW+f'armor-{f}.png').convert('RGB')));x=582 if c else 10
    a=a.copy();a[:,576:]=0 if not c else a[:,576:];
    if c:a[:,:576]=0
    a[700:,940:]=0 # 별 표식
    return dots(a,x-29*4,198-110*4,256,256,4,110)
# ===== 갑옷을 동작마다 입히기 =====
poly=H.poly
NA=[(48,138),(64,146),(80,150),(88,150),(86,165),(78,182),(80,196),(48,196)] # 가까운 팔
PADP={'steel':[(56,110),(97,110),(100,130),(92,148),(70,149),(56,140)],'blue':[(56,118),(74,112),(90,118),(100,128),(101,143),(92,147),(74,146),(56,143)],'crimson':[(46,108),(97,108),(99,124),(88,136),(78,157),(46,150)],'shadow':[(54,108),(97,108),(99,136),(92,142),(80,146),(56,146)],
 'gold':[(56,108),(98,108),(100,136),(88,150),(64,150),(56,140)],'ranger':[(52,108),(100,108),(101,130),(88,148),(56,152)],'holy':[(56,100),(98,108),(101,140),(92,148),(72,150),(56,142)],'leather':[(56,108),(98,108),(99,138),(88,150),(64,150),(56,140)]}
TORP=[(86,100),(170,100),(166,146),(147,152),(146,178),(153,197),(134,197),(131,214),(103,214),(103,199),(74,199),(76,186),(86,165),(86,150)]
# 동작마다 T 몸통 [회전, 옮길 x, y, 크기, 좌우], P 가까운 어깨, legs 다리를 새 그림으로, arm 가까운 팔을 새 그림으로, over 몸통보다 앞에 오는 원래 그림의 팔
RIG={'stand':dict(all=1),'walk-a':dict(walk=((4,-2,-1),(-16,4,-1))),'walk-b':dict(walk=((-5,3,-2),(5,-3,0))),
 'raise':dict(P=(5,5,1),legs=1,far=1),'upcut':dict(P=(-20,5,0),legs=1,far=1,over=[(92,138),(120,140),(150,133),(164,145),(158,163),(125,163),(95,160)]),'overhead':dict(P=(5,3,-1),legs=1,far=1),'thrust':dict(legs=1),'guard':dict(legs=1,far=1,over=[(96,118),(128,112),(150,125),(150,160),(100,166)]),'dual-land':dict(legs=1),
 'slash':dict(T=(5,-6,2),P=(-20,14,11),over=[(100,150),(125,150),(154,170),(152,188),(128,186),(106,172)]),'slam':dict(clear=[[(146,100),(210,100),(210,200),(160,200),(150,170)]],T=(6,1,6),P=(-20,13,9),over=[(86,158),(105,162),(132,182),(128,202),(106,200),(86,180)]),
 'sweepback':dict(T=(5,15,16,1/1.155),P=(0,22,20,1/1.155)),'hurt':dict(T=(-30,26,-15),P=(0,12,2)),'jump-up':dict(clear=[[(160,90),(215,90),(215,132),(166,132)],[(166,158),(215,158),(215,215),(160,215)]],P=(8,6,0)),'jump-down':dict(clear=[[(156,90),(215,90),(215,136),(160,136)],[(160,164),(215,164),(215,215),(156,215)],[(10,196),(66,196),(60,204),(40,245),(10,245)]]),'dual-leap':dict(),
 'dual-air':dict(T=(0,-2,0,1,-1),P=(0,-2,0,1,-1)),'dual-side':dict(T=(0,-5,1,1,-1),P=(0,-6,1,1,-1)),'dual-crouch':dict(T=(15,38,12),P=(20,48,2)),'spin-back':dict(back=1,T=(0,-6,3,1,-1),P=(-5,-14,6,1,-1))}
def move(a,m,c,t):
    """m으로 가린 조각을 c를 중심으로 돌리고 옮긴다. 도트가 번지지 않게 가장 가까운 점을 쓴다"""
    ang,dx,dy,sc,fl=(*t,1,1)[:5] if len(t)==3 else (*t,1)[:5];y,x=np.mgrid[:256,:256];cx,cy=c;X0=(cx if fl>0 else 240-cx)+dx;r=np.radians(ang);u=(x-X0);v=(y-cy-dy);U=(u*np.cos(r)+v*np.sin(r))/sc*fl+cx;V=(-u*np.sin(r)+v*np.cos(r))/sc+cy
    q=np.round(U).astype(int);p=np.round(V).astype(int);ok=(q>=0)&(q<256)&(p>=0)&(p<256);q=q.clip(0,255);p=p.clip(0,255);o=a[p,q].copy();o[~(ok&m[p,q]&(a[p,q,3]>0))]=0;return o
def over(o,p):m=p[...,3]>0;o[m]=p[m];return o
def ramps(a):
    """새 갑옷에서 팔 보호대(쇠)와 주먹(가죽)의 색을 어두운 것부터 뽑는다"""
    al=a[...,3]>0;f=lambda m:[np.median(c,0) if len(c) else np.zeros(3) for c in np.array_split((lambda p:p[p.sum(1).argsort()])(a[m&al][:,:3].astype(float)),7)]
    y,x=np.mgrid[:256,:256];return f((x>54)&(x<76)&(y>150)&(y<180)),f((x>54)&(x<78)&(y>181)&(y<194)),f((y>205)&(x<100))
def thick(c):
    a=c[...,3]>0;return H.big(nd.binary_dilation(nd.binary_opening(a,O8),O8,iterations=2)&a,60)
OLD={'slash':(95,148,18,21),'slam':(94,146,19,21),'hurt':(94,138,17,20),'sweepback':(109,156,17,14),'spin-back':(152,141,20,17),'dual-air':(156,135,17,17),'dual-side':(156,135,17,17),'raise':(87,131,15,17),'overhead':(87,129,14,18),'jump-up':(87,131,15,18)}
def tones(o,m,R):
    """원래 몸을 새 갑옷의 색으로 칠하고 천을 뺀다. 돌려주는 것: 몸, 떼어 낸 천"""
    lab=np.round(m[...,0]/24).astype(int);v=m[...,1]/255;c=o.copy();cloth=np.isin(lab,(4,7));solid=np.isin(lab,(2,3,6));ink=lab==1;solid=H.big(solid,14);cloth|=(m[...,3]>0)&~solid&~(ink&nd.binary_dilation(solid,O8,iterations=2)&~(nd.binary_dilation(cloth,O8)&~nd.binary_dilation(solid,O8)))
    hilt=(o[...,0]>150)&(o[...,2]<115)&(o[...,0].astype(int)-o[...,2]>70)&(o[...,1]>95)
    for l,r,boot in((2,R[0],0),(6,R[0],0),(3,R[1],0),(3,R[2],1)):
        q=(lab==l)&~hilt
        if l==3 and boot:q&=np.mgrid[:256,:256][0]>=190;r=R[2]
        if not q.any():continue
        lo,hi=np.percentile(v[q],(4,97));k=np.clip((v[q]-lo)/max(hi-lo,.1),0,.999)*(len(r)-1);i=k.astype(int);A=np.array(r);c[q,:3]=A[i]+(A[np.minimum(i+1,len(r)-1)]-A[i])*(np.round((k-i)*2)/2)[:,None]
    t=o.copy();t[~cloth]=0;c[cloth]=0;c[~(thick(c)|(hilt&(c[...,3]>0)))]=0;return c,t
def base(n):
    im=np.asarray(Image.open(glob.glob(f'art/knight-new/poses/*-{n}.png')[0]).convert('RGBA')).copy();im[im[...,3]<128]=0;t=H.T[n];im=H.tidy(im,t);P=H.cut(im,t);o,add=H.fill(im,P);return o,H.regions(o,add),P
def dress(n,A,a,B):
    r=RIG[n];o,m,_=B;W=ramps(a);b,cl=tones(o,m,W);pad=poly(PADP[A]);na=poly(NA)&~pad;y=np.mgrid[:256,:256][0]
    for z in r.get('clear',[]):b[poly(z)]=0
    if r.get('all'):return a.copy(),cl
    if 'walk' in r:
        out=np.zeros_like(a);ll=poly([(60,176),(84,180),(106,196),(108,232),(56,232)])&~na;lr=poly([(128,184),(146,178),(180,190),(180,232),(124,232),(124,204)]);skirt=poly([(103,170),(134,170),(131,214),(103,214)]);ll&=~skirt;lr&=~skirt
        over(out,move(a,lr,(144,184),r['walk'][1]));over(out,move(a,ll,(94,184),r['walk'][0]));rest=a.copy();rest[(ll&(y>196))|(lr&(y>196))]=0;return over(out,rest),cl
    tor=poly(TORP)&~pad;P=r.get('P',(0,0,0));T=r.get('T',(0,0,0));pc,tc=(80,132),(118,165);cx,cy,rx,ry=OLD.get(n,(84,131,19,20));yy,xx=np.mgrid[:256,:256];oldp=((xx-cx)/rx)**2+((yy-cy)/ry)**2<1;b0=b.copy();b[oldp]=0;b[~(thick(b)|(b[...,0]>150)&(b[...,2]<115))]=0;out=b
    if r.get('far'):x=np.mgrid[:256,:256][1];q=a.copy();q[~((x>142)&(y<190))]=0;b[(x>146)&(y>95)]=0;over(out,q)
    if r.get('back'):q=move(a,tor,tc,T);q[...,:3]=(q[...,:3]*.75).astype(np.uint8);q=over(q,out);out[:]=q;return over(out,move(a,pad,pc,P)),cl
    if r.get('legs'):
        q=a.copy();q[~((y>176)&~na)]=0;b[y>186]=0;over(out,q)
    over(out,move(a,tor,tc,T))
    if 'over' in r:q=b0.copy();q[~poly(r['over'])]=0;over(out,q)
    return over(out,move(a,pad,pc,P)),cl
# ===== 망토, 투구, 방패, 무기 =====
STAR={'cape':('cape-3',904,904),'helm':('helm-4',904,904),'shield':('shield-4',993,808),'weapon':('weapon-1',1032,744)}
def load(f):
    """시트를 읽어 오른쪽 아래 별 표식의 하얀빛을 덜어 내고 바탕을 뺀다"""
    a=np.asarray(Image.open(RAW+f+'.png').convert('RGB')).astype(float);n,x,y=STAR[f.split('-')[0]];s=np.asarray(Image.open(RAW+n+'.png').convert('RGB')).astype(float);v=slice(y-34,y+35),slice(x-34,x+35);b=s[v];al=(b[...,0] if s[4,4,1]>128 else b[...,1])/255
    al=np.where(al<.06,0,al.clip(0,.8))[...,None];a[v]=((a[v]-al*255)/(1-al)).clip(0,255);return key(a.astype(np.uint8))
def cell(a,x0,y0,x1,y1):
    """칸 안의 그림만 남긴다. 옆 칸에서 넘어온 조각은 버린다. 돌려주는 것: 그림, 왼쪽 위 자리"""
    x0,y0,x1,y1=[max(0,round(v)) for v in(x0,y0,x1,y1)];c=a[y0:y1,x0:x1].copy();c[~H.big(c[...,3]>0,40)]=0;y,x=np.nonzero(c[...,3]);u,v=x.min(),y.min();return c[v:y.max()+1,u:x.max()+1],x0+u,y0+v
def shrink(c,z,cols):h,w=c.shape[:2];return dots(c,0,0,int(np.ceil(w/z)),int(np.ceil(h/z)),z,cols)
CAPE={'cape-1':['red','navy','fur'],'cape-2b':['green','azure','hood'],'cape-3':['royal','night','ghost'],'cape-4':['white','star','scale'],'cape-5':['wing']}
HELMS={'helm-1':['pot','viking','horn','plume'],'helm-2':['crest','samurai','ronin','skull'],'helm-3':['lich','blaze','king','dragon'],'helm-4':['crown','drake']}
SHIELD={'shield-1':['steel','cross','spike'],'shield-2':['round','ice','lion'],'shield-3':['roar','skull','gold'],'shield-4':['angel','demon']}
WEAPON={'weapon-1':dict(club=162,bat=158,hammer=156,rune=156,axe=152),'weapon-2':dict(twin=152,katana=156,violet=170,flame=160,inferno=166),'weapon-3':dict(beam=162,frost=162,volt=74)}
def icon(G,n,c):h,w=c.shape[:2];z=max(h/140,w/140);q=shrink(c,z,64);G['u_'+n]=(q,q.shape[1]/2,q.shape[0]/2,.2)
def parts():
    """G=꾸미기 조각(gear.webp), C=망토 조각(wear.webp). 조각마다 [그림, 기준점 x, y, 점 크기]"""
    G={};C={}
    for f,L in CAPE.items():
        a=load(f)
        for i,n in enumerate(L):
            x=i*341.3
            for k,(y0,y1),z in(('c',(0,375),2.5),('f',(375,700),2.2),('n',(700,1024),3.5)):
                c,u,v=cell(a,x,y0,x+342,y1);q=shrink(c,z,48);h,w=q.shape[:2];C[k+'_'+n]=(q,w*(.5 if k=='n' else .86 if k=='c' else .92),h*(.16 if k=='n' else .1 if k=='c' else .2),.24)
                if k=='c':icon(G,'cape_'+n,c)
    for f,L in HELMS.items():
        a=load(f)
        for i,n in enumerate(L):
            X,Y=i%2*512,i//2*512;c,u,v=cell(a,X,Y,X+512,Y+512);z=3.657;q=shrink(c,z,64);G['h_'+n]=(q,(X+296.9-u)/z,(Y+479.8-v)/z,.24);icon(G,'helm_'+n,c)
    for f,L in SHIELD.items():
        a=load(f)
        for i,n in enumerate(L):
            for k,cy,y0,y1 in(('s',250.5,0,462),('t',720,462,928)):cx=(200+i*376)*.9661;c,u,v=cell(a,cx-182,y0,cx+182,y1);q=shrink(c,4.83,56);G[k+'_'+n]=(q,(cx-u)/4.83,(cy*.9661-v)/4.83,.24);k=='s' and icon(G,'shield_'+n,c)
    for f,L in WEAPON.items():
        a=load(f);m=nd.binary_dilation((a[...,3]>0).any(0),iterations=5);l,k=nd.label(m);S=[s for (s,) in nd.find_objects(l) if s.stop-s.start>50];assert len(S)==len(L),(f,len(S))
        for s,(n,T) in zip(S,L.items()):
            c,u,v=cell(a,s.start,0,s.stop,864);z=c.shape[0]/(T/1.2);q=shrink(c,z,56);h=q.shape[0];y=h*.55 if n=='volt' else h-24.5/1.2;r=np.nonzero(q[round(y)-3:round(y)+4,:,3])[1];G['w_'+n]=(q,(r.min()+r.max()+1)/2,y,.24);icon(G,'weapon_'+n,c)
    for n,p in(('w_sword',(28.5,133.5)),('u_weapon_sword',(24,70)),('u_cape_none',(61,71))):G[n]=(np.asarray(Image.open(f'art/gear-new/{n}.png')),*p,.2)
    return G,C
def pack(G,W,f):
    x=y=1;hh=0;O=np.zeros((6000,W,4),np.uint8);R={}
    for n,(a,*p) in sorted(G.items(),key=lambda q:(-q[1][0].shape[0],q[0])):
        h,w=a.shape[:2]
        if x+w+1>W:x=1;y+=hh+1;hh=0
        O[y:y+h,x:x+w]=a;R[n]=[x,y,w,h,*[round(float(v),2) for v in p]];x+=w+1;hh=max(hh,h)
    O=O[:y+hh+1];Image.fromarray(O).save(f,lossless=True,quality=100,method=5,exact=True);print(f,O.shape,os.path.getsize(f)//1024,'KB');return R
def neckat(n):
    """동작마다 목(118,124)이 오는 자리 [x, y, 회전, 좌우]"""
    T=(*RIG[n].get('T',(0,0,0)),1,1)[:5];a,dx,dy,sc,fl=T if len(RIG[n].get('T',(0,0,0)))<=3 else (*RIG[n]['T'],1)[:5];r=np.radians(a);u,v=0,(124-165)*sc;return (118 if fl>0 else 122)+dx+u*np.cos(r)-v*np.sin(r),165+dy+u*np.sin(r)+v*np.cos(r),a,0 if fl>0 else 1
def main():
    os.makedirs('gear',exist_ok=True);G,C=parts();N={};A={n:armor(n) for n in ARM}
    for n in RIG:
        t=H.T[n];z,cx,fy=t.get('z',H.Z),t.get('cx',119),t.get('fy',226);B=base(n);X,Y,a,f=neckat(n);N[n]=[H.X0(X,z,cx),H.Y0(Y,z,fy),a,f]
        for k in ARM:
            o,cl=dress(n,k,A[k],B);o[~H.big(o[...,3]>0,14)]=0;q,ox,oy=H.trim(o);C[k+':'+n]=(q,H.X0(ox,z,cx),H.Y0(oy,z,fy),z)
        cl[~H.big(cl[...,3]>0,60)]=0;q,ox,oy=H.trim(cl);C['none:'+n]=(q,H.X0(ox,z,cx),H.Y0(oy,z,fy),z)
        q=cl.copy();m=np.zeros((256,256,4),np.uint8);m[...,3]=np.where(H.poly([(96,112),(170,112),(170,138),(96,138)]),255,0);T=RIG[n].get('T',(0,0,0));w=move(m,m[...,3]>0,(118,165),T)[...,3]>0;q[~w]=0
        if q[...,3].any():q,ox,oy=H.trim(q);C['scarf:'+n]=(q,H.X0(ox,z,cx),H.Y0(oy,z,fy),z)
    for k in ARM:icon(G,'armor_'+k,(lambda q:np.repeat(np.repeat(q,3,0),3,1))(H.trim(A[k])[0]))
    json.dump(pack(G,2048,'art/gear.webp'),open('art/gear.json','w'),separators=(',',':'));json.dump({'r':pack(C,2048,'gear/wear.webp'),'n':N},open('art/wear.json','w'),separators=(',',':'))
if __name__=='__main__':main()
