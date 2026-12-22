# 기사 GIF 두 개에서 쓸 프레임을 골라 배경과 바닥 그림자를 지운다
from PIL import Image,ImageDraw;import numpy as np,sys
from scipy import ndimage as nd
SRC={'a':sys.argv[1],'b':sys.argv[2]};OUT=sys.argv[3]
USE={'a':[0,2,4,6,8,9,10,11,12,16,17,18,19,20,21,22,23,24,25,26,27],'b':[6,8,9,11,12,13,14,15,16,18]}
for k,p in SRC.items():
    im=Image.open(p);bg=None
    for f in range(im.n_frames):
        im.seek(f);a=np.asarray(im.convert('RGB')).astype(int)
        if bg is None:bg=np.median(a[10:60,10:120].reshape(-1,3),0)
        if f not in USE[k]:continue
        mx,mn=a.max(2),a.min(2);sat=mx-mn
        tight=k=='b' and f<8
        ok=(mx>=17)&(((sat<12)&(mx<46)) if tight else ((sat<15)&(mx<56)|(sat<46)&(mx<70)))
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
            gl=(r>b+18)&(r>g*1.35)&((x>330) if f<8 else ~big);A=np.where(gl&(mx<165),0,A);A=np.where((~big)&(mx<120),0,A)
            if f<8:A=np.where((x>345)&(mx<110),0,A)
        if k=='a' and f in(23,24,25,26):
            sh=((x-429)/36)**2+((y-220)/52)**2<1;A=np.where((x>400)&~sh&(mx<120),0,A)
        A[A<40]=0
        Image.fromarray(np.dstack([a,A]).astype('uint8')).save(f'{OUT}/{k}{f:02d}.png')
