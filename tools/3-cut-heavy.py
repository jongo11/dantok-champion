# 강한 공격 GIF: 기사(e##.png)와 칼자국·흙먼지(e##f.png)를 나눠 배경을 지운다
from PIL import Image,ImageDraw;import numpy as np,sys,json
from scipy import ndimage as nd
im=Image.open(sys.argv[1]);OUT=sys.argv[2];DX,DY=17,7 # 다른 GIF와 발 위치를 맞추는 이동
# 프레임: 투구 [회전, x, y], 칼 [날밑 x, y, 끝 x, y], 방패 [x, y, 반지름 x, y] (GIF 좌표)
E={8:[[0,-36,7],[220,133,220,52],[363,201,33,42]],10:[[0,-37,4],[202,130,156,65],[365,198,33,42]],12:[[0,-25,7],[208,139,128,134],[377,200,33,42]],
13:[[12,16,20],[404,166,466,122],[398,218,28,45]],14:[[12,22,26],[353,243,438,257],[397,215,15,34]],15:[[13,24,33],[363,248,445,262],[403,222,15,35]],16:[[13,24,29],[363,250,440,263],[402,217,14,35]],18:[[13,24,29],[361,250,438,263],[402,217,14,35]],
20:[[13,24,29],[362,250,440,263],[402,217,14,35]],21:[[13,24,29],[365,251,440,265],[402,217,14,35]],22:[[13,23,29],[357,252,440,271],[402,218,14,35]],23:[[12,16,22],[346,253,413,276],[399,221,15,37]],25:[[8,3,17],[313,253,378,276],[387,223,26,43]]};USE=list(E)
HP=[(224,40),(315,40),(390,100),(389,170),(370,179),(356,199),(346,202),(300,187),(290,181),(281,181),(252,174),(250,115),(224,115)]
def helm(d,dx,dy):
    c,s=np.cos(np.radians(d)),np.sin(np.radians(d));m=Image.new('L',(640,360));ImageDraw.Draw(m).polygon([((x-310)*c-(y-120)*s+310+dx,(x-310)*s+(y-120)*c+120+dy) for x,y in HP],fill=1);return np.asarray(m)>0
y,x=np.mgrid[:360,:640];disk=lambda r:(lambda a,b:a*a+b*b<=r*r)(*np.mgrid[-r:r+1,-r:r+1])
im.seek(0);bg=np.median(np.asarray(im.convert('RGB')).astype(int)[10:60,10:120].reshape(-1,3),0)
save=lambda a,A,n:Image.fromarray(np.roll(np.dstack([a.clip(0,255),A]).astype('uint8'),(DY,DX),(0,1))).save(f'{OUT}/{n}.png')
for f in USE:
    im.seek(f);a=np.asarray(im.convert('RGB')).astype(int);r,g,b=(a[...,i] for i in range(3));mx,mn=a.max(2),a.min(2);sat=mx-mn
    H,W,Q=E[f];mh=helm(*H);inn=nd.binary_erosion(mh,iterations=4)&(y>60+H[2]+30)
    cyan=(b>r+38)&(g>r+38)&~inn
    hot=((mx>215)&(sat<75)|(r>165)&(g>130)&(b<g-22)&(r-g<75))&((x>408)|(y<72)&(f>=13)|(y>272)) if f>=13 else (r>150)&(g>110)&(b<g-40)&(y<75)
    if f==13:hot|=((x>330)&(y<62+(x-330)*.95))&(mx>95)|((x>404)&(y<178))
    dust=(r-g<27)&(r>=g)&(g>=b-2)&(r-b>14)&(mx>60)&((y>262)|(x<232)&(y>195)|(x>412)&(y>200))&(f>=14)&~((f>=21)&(x>238)&(x<374)&(y>262))
    if f>=16:hot|=(r>b+75)&(g>b+45)&(mx>150)&(y>215)&((x<300)|(y>262))
    gx,gy,tx,ty=W;L=np.hypot(tx-gx,ty-gy);ux,uy=(tx-gx)/L,(ty-gy)/L;u=(x-gx)*ux+(y-gy)*uy;v=-(x-gx)*uy+(y-gy)*ux;blade=(u>-3)&(u<L+4)&(abs(v)<12)&(f!=13)|(abs(u)<6)&(abs(v)<21);sh=((x-Q[0])/Q[2])**2+((y-Q[1])/Q[3])**2<1
    teal=(g-r>5)&(g-r>=b-g)&(mx<(110 if f<13 else 190))&~inn;fx=(cyan|hot|dust|teal)&~(blade&(mx-mn<70)&(mx>90))
    hull=mh|blade|sh|((x>163)&(x<(352 if f<13 else 398))&(y>(112 if f<13 else 140))&(y<296)) # 기사가 있는 자리
    if f>=14:hull&=(x<Q[0]+Q[2]+1)|blade
    con=nd.binary_opening(((mx>=62)|(sat>=26)&(r>b))&~fx&hull,iterations=1)|(inn&(mx>62))
    k=hull&~fx&(nd.distance_transform_edt(~con)<=3.4)
    k=nd.binary_closing(np.pad(k,9),iterations=2)[9:-9,9:-9];yy,xx=np.mgrid[-9:10,-9:10];arm=nd.binary_closing(np.pad(k,12),xx*xx+yy*yy<=81)[12:-12,12:-12]&(mx<62)&~teal&(y>150)&(x>(225 if f<13 else 262))&(x<(345 if f<13 else 400))&(y<272)&hull
    k=nd.binary_fill_holes(k|arm);l,n=nd.label(k,np.ones((3,3)));k=l==1+np.argmax(nd.sum(k,l,range(1,n+1)))
    k=nd.gaussian_filter(k.astype(float),.9)>.5;c=a.copy();ed=k&~nd.binary_erosion(k);c[ed&(mx<75)&(sat<22)]=(10,7,10);save(c,k*255,f'e{f:02d}')
    # 칼자국: 어두운 배경 위의 빛을 투명도로 되돌린다
    d=((a-bg)/(255.-bg)).max(2);A=np.clip((d-.05)*2.1,0,1);A=np.where(A<.06,0,np.maximum(A,d));A[k]=0;A[(x>555)&(y>280)&(x<605)&(y<325)]=0
    l,n=nd.label(A>.15,np.ones((3,3)));sz=nd.sum(A>.15,l,range(n+1));A[(sz<6)[l]&(l>0)]=0
    q=np.where(A[...,None]>0,(a-bg*(1-A[...,None]))/np.maximum(A[...,None],.01),0);save(q,A*255,f'e{f:02d}f')
mv=lambda H,W,Q,f:[[H[0],H[1]+DX,H[2]+DY],[W[0]+DX,W[1]+DY,W[2]+DX,W[3]+DY],[Q[0]+DX,Q[1]+DY,Q[2],Q[3],0,int(14<=f<=23)]]
json.dump({f'e{f:02d}':mv(*E[f],f) for f in USE},open(OUT+'/e.json','w'))
