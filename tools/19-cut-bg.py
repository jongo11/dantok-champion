# 픽셀바나나로 그린 배경(art/bg-new)을 art/bg.webp 한 장으로 모은다. 실행: python3 tools/19-cut-bg.py
# near-0~8: 가까운 겹 576x760(하늘은 투명), far-0~8: 먼 겹 576x400(4번은 첫 화면이라 0번을 함께 쓴다). 아직 새로 그리지 않은 먼 겹은 guide의 예전 그림을 쓴다
import os,json,numpy as np,scipy.ndimage as nd
from PIL import Image
D='art/bg-new/';SHADE={2:.8,7:.88,8:.78} # 바닥이 밝아 캐릭터가 묻히는 배경은 바닥을 어둡게 한다
def near(i):
    a=np.asarray(Image.open(f'{D}near-{i}.png').convert('RGBA')).copy();a[a[...,3]<128]=0;a[...,3][a[...,3]>0]=255
    if i==2: # 좌우 이음새에서 끊긴 바닥의 눈더미를 반대쪽에 거울처럼 이어 준다
        r=np.roll(a,288,1);f=r[318:466];s=(f[...,:3].min(-1)>185)
        for side in(0,1):
            m=np.zeros_like(s);h=slice(288,360) if side else slice(216,288);m[:,h]=s[:,h];l,_=nd.label(m);c=288 if side else 287;k=np.isin(l,np.setdiff1d(l[:,c],[0]))&~s[:,[287 if side else 288]].repeat(576,1)
            for y,x in zip(*np.nonzero(k)):
                q=575-x
                if not s[y,q]:f[y,q]=f[y,x]
        a=np.roll(r,-288,1)
    if i==6: # 광산 선로를 끝까지 잇고, 이음새에서 잘린 들보는 끝을 막는다
        y0,y1=329,349;g=a[y0:y1,300:576,:3].astype(float).mean(-1);g=g-g.mean(1,keepdims=True);n=g.shape[1];v={p:(g[:,p:]*g[:,:-p]).mean() for p in range(6,60)};P=max((p for p in v if 6<=p<30),key=v.get);m=276//P*P;print('선로 간격',P)
        x=np.arange(0,300);a[y0:y1,x]=a[y0:y1,576-m+(x%m)]
        e=a[190:240,570:576];w=(e[...,0].astype(int)>e[...,2].astype(int)+12);a[190:240,574:576][w[:,4:]]=[26,18,24,255]
    if i in SHADE:
        k=np.ones(760);k[318:]=SHADE[i];k[312:318]=np.linspace(1,SHADE[i],6);a[...,:3]=(a[...,:3]*k[:,None,None]).round()
    return Image.fromarray(a)
def far(i):
    p=f'{D}far-{i}.png'
    if not os.path.exists(p):p=[D+'guide/'+n for n in os.listdir(D+'guide') if n.startswith(f'far-{i}-')][0];print('예전 그림',p)
    return Image.open(p).convert('RGBA').resize((576,400),0)
O=Image.new('RGBA',(3*578,3*762+3*402));J={}
for i in range(9):
    x,y=i%3*578+1,i//3*762+1;O.paste(near(i),(x,y));J[f'bg{i}']=[x,y,576,760]
for n,i in enumerate(k for k in range(9) if k!=4):
    x,y=n%3*578+1,3*762+n//3*402+1;O.paste(far(i),(x,y));J[f'f{i}']=[x,y,576,400]
J['sky']=['#%02x%02x%02x'%tuple(np.median(np.asarray(far(0 if i==4 else i))[:2,:,:3].reshape(-1,3),0).astype(int)) for i in range(9)]
O.save('art/bg.webp',lossless=True,quality=100,method=6);json.dump(J,open('art/bg.json','w'),separators=(',',':'));print(O.size,os.path.getsize('art/bg.webp')//1024,'KB')
