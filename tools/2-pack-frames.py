# 배경을 지운 프레임을 한 장의 그림으로 모은다
import numpy as np,json,sys,glob,os;from PIL import Image
G,OUT=sys.argv[1:3];F={}
for p in sorted(glob.glob(G+'/*.png')):
    a=np.asarray(Image.open(p)).copy();a[a[...,3]<128]=0;a[...,3]=np.where(a[...,3]>0,255,0);F[os.path.basename(p)[:-4]]=a
R={};x=y=rh=0;WD=1536;S=Image.new('RGBA',(WD,4096))
for n,a in sorted(F.items(),key=lambda t:-np.ptp(np.where(t[1][...,3])[0])):
    ys,xs=np.where(a[...,3]);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;w,h=x1-x0,y1-y0
    if x+w>WD:x=0;y+=rh;rh=0
    S.paste(Image.fromarray(a[y0:y1,x0:x1]),(x,y));R[n]=[int(v) for v in(x,y,w,h,x0,y0)];x+=w;rh=max(rh,h)
S=S.crop((0,0,WD,y+rh));al=np.asarray(S)[...,3]>0;P=S.convert('RGB').quantize(255,method=Image.Quantize.MEDIANCUT,dither=0);p=np.asarray(P).copy();p[~al]=255;Q=Image.fromarray(p,'P');Q.putpalette(P.getpalette()[:765]+[0,0,0]);Q.info['transparency']=255;Q.convert('RGBA').save(OUT+'/knight.webp',lossless=True,quality=100,method=6)
json.dump(R,open(OUT+'/knight.json','w'),separators=(',',':'));print(len(R),S.size)
