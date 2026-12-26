# 종성님이 만든 다섯 곡을 장면별 배경음 bgm/*.mp3로 자르고, 반복 자리를 art/bgm.json에 적는다
# 실행: python3 tools/18-cut-bgm.py <곡이 있는 폴더>   (ffmpeg 필요)
# 반복 자리는 두 곳의 소리(음색, 박자, 화음)가 가장 비슷하고 박자 수가 딱 떨어지는 곳을 음원을 분석해 찾은 값이다
import subprocess,sys,json,os,tempfile,numpy as np,scipy.signal as S,scipy.io.wavfile as W
SR=48000
# 장면: 곡, 시작, 되돌아갈 자리, 끝나는 자리(초), 크기(LUFS), 다듬기
PLAN={'menu': ('Blade of Dawn.mp3',        0,      10.5,   54.5,   -21,  'anull'),            # 가장 차분하고 어두운 곡
      'fight':('Defending the Keep.mp3',   41.5843,41.5843,82.5901,-19.5,'anull'),            # 홀수 스테이지
      'fight2':('Pixel Quest Loop (1).mp3',0,      20.2,   54.44,  -19.5,'anull'),            # 짝수 스테이지
      'boss': ('Heros Quest.mp3',          45.35,  45.35,  80.19,  -18,  'bass=g=3:f=90'),    # 가장 힘찬 곡의 센 부분
      'fever':('Pixel Quest Loop.mp3',     0,      11.6,   50.0,   -17.5,'anull')}            # 가장 빠르고 촘촘한 곡
XF=int(.12*SR);TAIL=int(.4*SR)
def ff(*a):subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
def main(src):
    J={};os.makedirs('bgm',exist_ok=True);d=tempfile.mkdtemp();fi=np.sin(np.linspace(0,np.pi/2,XF))[:,None];fo=fi[::-1]
    for n,(f,a,l,e,lufs,af) in PLAN.items():
        ff('-i',f'{src}/{f}','-map','0:a','-ac','2','-ar',str(SR),'-c:a','pcm_s16le',d+'/a.wav');x=W.read(d+'/a.wav')[1].astype(np.float32)/32768;m=x.mean(1);a,l,e=(int(v*SR) for v in(a,l,e))
        # 두 자리의 박자를 60ms 안에서 정확히 맞춘다(앞뒤 2초에서 소리가 새로 나는 순간들을 견준다. 한 칸 4ms)
        def on(c):
            q=m[max(0,c-96000):c+96000];Z=np.abs(S.stft(q,SR,nperseg=1024,noverlap=1024-192,boundary=None)[2]);Z=np.log1p(200*Z[1:200]);D=np.maximum(0,np.diff(Z,axis=1));D=S.lfilter(np.ones(5)/5,1,D,axis=1);return D-D.mean(1,keepdims=True)
        c=max(l,96000);A,B=on(c),on(c+e-l);N=min(A.shape[1],B.shape[1]);A,B=A[:,15:N-15],B[:,:N];cc=lambda k:float((A*B[:,15+k:N-15+k]).sum()/np.sqrt((A**2).sum()*(B[:,15+k:N-15+k]**2).sum()));r=max((cc(k),k) for k in range(-15,16));base=np.median([cc(k) for k in range(-15,16)]);e+=r[1]*192
        y=x[a:e].copy()
        if l>=XF:y[-XF:]=y[-XF:]*fo+x[l-XF:l]*fi # 되돌아갈 자리 바로 앞 소리로 겹쳐 넘긴다
        end=len(y);y=np.concatenate([y,x[l:l+TAIL]]);h=int(.006*SR);y[:h]*=np.linspace(0,1,h)[:,None];W.write(d+'/s.wav',SR,y)
        t=subprocess.run(['ffmpeg','-hide_banner','-i',d+'/s.wav','-af',af+',ebur128','-f','null','-'],capture_output=True,text=True).stderr;g=lufs-float(t.rsplit('I:',1)[1].split()[0])
        ff('-i',d+'/s.wav','-af',f'{af},volume={g:.2f}dB,alimiter=limit=.89:level=0','-map_metadata','-1','-c:a','libmp3lame','-b:a','112k','-ar',str(SR),f'bgm/{n}.mp3')
        J[n]=[round((l-a)/SR,5),round(end/SR,5)];print(n,J[n],'박자 맞춤 %.2f(보통 %.2f) %dms'%(r[0],base,r[1]*4),'%.1fdB'%g,os.path.getsize(f'bgm/{n}.mp3')//1024,'KB')
    json.dump(J,open('art/bgm.json','w'),separators=(',',':'))
main(sys.argv[1])
