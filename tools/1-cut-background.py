# 기사 GIF 네 개에서 쓸 프레임을 골라 배경과 바닥 그림자를 지운다
from PIL import Image,ImageDraw;import numpy as np,sys
from scipy import ndimage as nd
SRC={'a':sys.argv[1],'b':sys.argv[2],'c':sys.argv[3],'d':sys.argv[4]};OUT=sys.argv[5]
USE={'c':list(range(15)),'d':list(range(10,25)),'a':[16,17,18,19,20,21,22,23,24,25,26,27],'b':[6,8,9,11,12,13,14,15,16,18]}
for k,p in SRC.items():
    im=Image.open(p);bg=None
    for f in range(im.n_frames):
        im.seek(f);a=np.asarray(im.convert('RGB')).astype(int)
        if bg is None:bg=np.median(a[10:60,10:120].reshape(-1,3),0)
        if f not in USE[k]:continue
        mx,mn=a.max(2),a.min(2);sat=mx-mn
        # 배경과 바닥 그림자는 푸른 기가 도는 어두운색이다. 붉은 기가 도는 어두운 신발과 가죽은 남긴다
        ok=(mx>=16)&(mx<=bg.max()+11)&(sat<15)&(a[...,2]>=a[...,0]-1)
        if k=='b' and f<8:ok=(mx>=17)&(sat<12)&(mx<46)
        core=nd.binary_erosion(ok,nd.generate_binary_structure(2,1),border_value=1)
        lab,_=nd.label(core);sea=lab==lab[5,5]
        sea=nd.binary_dilation(sea,nd.generate_binary_structure(2,2))&ok
        near=nd.median_filter((np.abs(a-bg).max(2)<=5).astype('uint8'),3)>0
        l2,n=nd.label(near&~sea);sz=nd.sum(near,l2,range(n+1))
        hole=np.isin(l2,[i for i in range(1,n+1) if sz[i]>30]);hole=nd.binary_dilation(hole)&ok
        al=~(sea|hole);al[:, 560:]=0;l3,n=nd.label(al,np.ones((3,3)));sz=nd.sum(al,l3,range(n+1));br=nd.maximum(mx,l3,range(n+1))
        al&=np.isin(l3,[i for i in range(1,n+1) if sz[i]>14 and br[i]>120])
        # 불꽃 둘레의 어두운 번짐은 옅게 지운다
        y,x=np.mgrid[:a.shape[0],:a.shape[1]];A=al*255.;r,g,b=a[...,0],a[...,1],a[...,2];l4,n=nd.label(al,np.ones((3,3)));big=l4==1+np.argmax(nd.sum(al,l4,range(1,n+1)))
        if k=='b':
            gl=(r>b+18)&(r>g*1.35)&((x>330) if f<8 else ~big);A=np.where(gl&(mx<165),0,A);A=np.where((~big)&(mx<(120 if f<8 else 205)),0,A)
            if f<8:A=np.where((x>345)&(mx<110),0,A)
        if k=='a' and f in(23,24,25,26):
            sh=((x-429)/36)**2+((y-220)/52)**2<1;A=np.where((x>400)&~sh&(mx<120),0,A)
        A[A<40]=0
        # 몸의 가장자리를 매끈하게 다듬고, 새로 채운 칸은 테두리 색으로 칠한다
        if not(k=='b' and f<8):
            m=big&(A>0);cy=(b>r+40)&(g>r+40)&(mx>70);cy|=(mx>205)&(sat<70)&nd.binary_dilation(cy,iterations=7)&(k=='a')&(17<=f<=21);cy&=(k=='a')&(17<=f<=26);con=nd.binary_opening(m&((mx>=62)|(sat>=26))&~cy,iterations=1);m2=m&(nd.distance_transform_edt(~con)<=3.6);m=m2|(nd.binary_fill_holes(m2)&m)|(cy&m);sm=nd.gaussian_filter(nd.binary_closing(np.pad(m,8),iterations=2)[8:-8,8:-8].astype(float),1.1)>.5
            fill=np.zeros_like(sm)
            if k=='d': # 팔과 허벅지의 검은 천은 배경과 색이 같아 구멍이 난다. 어깨와 장갑 사이를 잇고 안쪽 구멍을 원래 색으로 메운다
                yy,xx=np.mgrid[-10:11,-10:11];arm=nd.binary_closing(sm,xx*xx+yy*yy<=100)&(x>250)&(x<292)&(y>199)&(y<222);fill=nd.binary_fill_holes(sm|arm)&~sm;sm=sm|fill
            hole2=sm&~big&~fill;A=np.where(big,0,A);A=np.where(sm,255,A);edge=sm&~nd.binary_erosion(sm);a=a.copy();a[hole2|(edge&(mx<75)&(sat<22))]=(10,7,10)
        Image.fromarray(np.dstack([a,A]).astype('uint8')).save(f'{OUT}/{k}{f:02d}.png')
