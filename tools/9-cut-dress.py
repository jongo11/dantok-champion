# 종성님이 준 꾸미기 시안(art/dress-*.webp)에서 나무판, 탭, 물건 칸 틀을 잘라 art/ui.webp 아래에 덧붙인다
# 실행: python3 tools/9-cut-dress.py art   (4-cut-ui.py 다음에 실행한다)
import sys,json,numpy as np
from PIL import Image
OUT=sys.argv[1];J=json.load(open(OUT+'/ui.json'));B=np.asarray(Image.open(OUT+'/ui.webp').convert('RGBA'));P={}
H,S,C=[np.asarray(Image.open(f'{OUT}/dress-{n}.webp').convert('RGB')).astype(float) for n in('helm','shield','cape')]
new=['head','band','body','tab','tabon','tile','tileon','slot','name2','back'];y0=min([J[n][1] for n in new if n in J]+[B.shape[0]]);B=B[:y0] # 다시 실행해도 겹치지 않게 한다
def cham(h,w,c): y,x=np.mgrid[:h,:w];return (x+y>=c)&(w-1-x+y>=c)&(x+h-1-y>=c)&(w-1-x+h-1-y>=c)
def put(n,rgb,cut,s): h,w=rgb.shape[:2];P[n]=(np.dstack([np.clip(rgb,0,255),cham(h,w,cut)*255.]).round().astype(np.uint8),s)
def both(m): return np.concatenate([m,m[:,::-1]],1) # 양끝이 이어지게 뒤집어 붙인다
# 윗판: 제목과 단추가 없는 나뭇결로 가운데를 만들고, 왼쪽 쇠장식을 뒤집어 오른쪽에 쓴다
m=H[0:135,424:548];L=H[0:135,0:50].copy();w=m[24:110,:26];L[24:110,25:50]=w[:,:25][:,::-1];put('head',np.concatenate([L,both(m),L[:,::-1]],1),0,[50,50,52,50])
m=H[551:668,730:754];put('band',both(m),0,[4,4,14,10])
# 물건을 담는 판: 회색 쇠장식 모서리
L=H[667:719,0:50].copy();ink=np.median(H[700:930,196:204].reshape(-1,3),0);L[24:,26:]=ink;L[19:,30:]=ink;top=H[667:719,196:204].copy();top[24:]=ink;side=H[930:940,0:50].copy();side[:,24:]=ink
r=np.concatenate([L,np.repeat(top.mean(1,keepdims=True),8,1)],1);d=np.concatenate([np.repeat(side.mean(0,keepdims=True),8,0),np.full((8,8,3),ink)],1);q=np.concatenate([r,d]);q=np.concatenate([q,q[:,:50][:,::-1]],1);put('body',np.concatenate([q,q[:52][::-1]]),0,[50,50,52,52])
def tab(n,x,l,mid): I=H[577:654,x:x+131];a=I[:,:l];put(n,np.concatenate([a,np.repeat(I[:,mid:mid+3].mean(1,keepdims=True),4,1),I[:,131-l:]],1),6,[l,l,34,34])
tab('tab',171,33,31);tab('tabon',28,34,32)
def tile(n,S,x,y): # 왼쪽 위 모서리 하나로 네 모서리를 만든다
    a=S[y:y+27,x:x+27];t=np.repeat(S[y:y+27,x+40:x+110].mean(1,keepdims=True),6,1);t[16:]=t[15:16];e=np.repeat(S[y+30:y+60,x:x+27].mean(0,keepdims=True),6,0);e[:,16:]=e[:,15:16];a=a.copy();a[16:,16:]=np.where(np.abs(a[16:,16:]-t[15,0]).max(2,keepdims=True)<40,t[15,0],a[16:,16:]);q=np.concatenate([np.concatenate([a,t],1),np.concatenate([e,np.repeat(np.repeat(t[15:16,:1],6,0),6,1)],1)]);q=np.concatenate([q,q[:,:27][:,::-1]],1);put(n,np.concatenate([q,q[:27][::-1]]),5,[27,27,27,27])
tile('tile',H,208,694);tile('tileon',H,386,694)
I=S[948:1187,384:550];a=I[:62,:62];t=I[:62,62:100].mean(1,keepdims=True).repeat(6,1);q=np.concatenate([a,t],1);e=np.concatenate([I[62:100,:62].mean(0,keepdims=True).repeat(6,0),np.full((6,6,3),I[90:140,60:110].mean((0,1)))],1);q=np.concatenate([q,e]);q=np.concatenate([q,q[:,:62][:,::-1]],1);put('slot',np.concatenate([q,q[:62][::-1]]),8,[62,62,62,62])
L=S[1216:1316,26:106];put('name2',np.concatenate([L,both(S[1216:1316,120:290]),L[:,::-1]],1),6,[80,80,46,46])
put('back',H[25:107,26:133],7,None)
W=B.shape[1];X=1;Y=y0;h0=0;O=np.zeros((1200,W,4),np.uint8);O2=np.concatenate([B,O])
for n in sorted(P,key=lambda n:-P[n][0].shape[0]):
    a,s=P[n];h,w=a.shape[:2]
    if X+w+1>W:X=1;Y+=h0+2;h0=0
    O2[Y:Y+h,X:X+w]=a;J[n]=[X,Y,w,h]+(s or []);X+=w+2;h0=max(h0,h)
O2=O2[:Y+h0+1];O2[...,:3]=O2[...,:3]&0xFC|O2[...,:3]>>6 # 눈에 안 보이는 차이를 버려 파일을 줄인다
Image.fromarray(O2).save(OUT+'/ui.webp',lossless=True,quality=100,method=6);json.dump(J,open(OUT+'/ui.json','w'),separators=(',',':'));print(O2.shape)
