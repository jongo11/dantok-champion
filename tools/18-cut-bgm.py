# 종성님이 만든 음원 한 곡을 메인, 일반전, 보스전, 피버타임으로 나눠 bgm/*.mp3와 art/bgm.json(반복 자리)을 만든다
# 실행: python3 tools/18-cut-bgm.py "Defending the Keep.mp3"   (ffmpeg 필요)
# 곡은 4/4박자, 1분에 약 140~142박이다. 마디 첫 박의 시각(초)은 음원을 분석해 찾은 값이다
import subprocess,sys,json,os,tempfile,numpy as np,scipy.signal as S,scipy.io.wavfile as W
SR=48000;BAR=dict(zip((0,7,23,24,48,65,81,79,87,91,95),(0.4276, 12.4736, 39.8728, 41.5843, 82.5901, 111.4708, 138.5745, 135.1937, 148.7169, 155.464, 162.2084)))
# 이어 붙일 마디 [시작, 끝), 반복이 돌아올 자리(조각 번호, 0이면 처음), 다듬기
PLAN={'menu':([(0,7),(7,23)],1,dict(lufs=-21,af='treble=g=-5:f=3500,bass=g=1.5:f=110')),   # 잔잔한 앞부분. 고음을 눌러 차분하게
      'fight':([(24,48)],0,dict(lufs=-19.5,af='anull')),
      'boss':([(65,81)],0,dict(lufs=-18,af='bass=g=4:f=90,treble=g=1:f=5000')),              # 저음을 키워 무겁게
      'fever':([(91,95),(79,87)],1,dict(lufs=-17.5,af='treble=g=2:f=5000',rate=2**(1/12)))}  # 절정부터 시작. 반음 높고 6% 빠르게
XF=int(.09*SR);TAIL=int(.4*SR)
def ff(*a):subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
def main(src):
    d=tempfile.mkdtemp();ff('-i',src,'-map','0:a','-ac','2','-ar',str(SR),'-c:a','pcm_s16le',d+'/a.wav');x=W.read(d+'/a.wav')[1].astype(np.float32)/32768;m=x.mean(1)
    env=lambda c,n=2400:np.abs(S.sosfiltfilt(S.butter(2,[60,8000],'band',fs=SR,output='sos'),m[c-n:c+n]))
    def near(a,b): # b의 박자를 a의 박자에 몇 표본까지 맞춘다(25ms 안)
        A=S.resample_poly(env(a),1,24);B=S.resample_poly(env(b),1,24);r=[(np.corrcoef(A[60:140],B[60+k:140+k])[0,1],k) for k in range(-50,51)];return max(r)[1]*24
    J={};os.makedirs('bgm',exist_ok=True);fi=np.sin(np.linspace(0,np.pi/2,XF))[:,None];fo=fi[::-1]
    for n,(P,L,o) in PLAN.items():
        s=[int(BAR[a]*SR) for a,_ in P];e=[int(BAR[b]*SR) for _,b in P];nxt=[*range(1,len(P)),L]
        for i,j in enumerate(nxt): # 끝나는 자리를 다음 조각의 첫 박에 맞춘다
            if e[i]!=s[j]:e[i]+=near(s[j],e[i])
        segs=[]
        for i,j in enumerate(nxt):
            q=x[s[i]:e[i]].copy()
            if e[i]!=s[j]:q[-XF:]=q[-XF:]*fo+x[s[j]-XF:s[j]]*fi # 첫 박 바로 앞에서 겹쳐 넘긴다
            segs.append(q)
        at=sum(len(q) for q in segs[:L]);y=np.concatenate(segs);end=len(y);y=np.concatenate([y,x[s[L]:s[L]+TAIL]]);y[:int(.006*SR)]*=np.linspace(0,1,int(.006*SR))[:,None]
        W.write(d+'/s.wav',SR,y.astype(np.float32));k=o.get('rate',1);r=round(SR*k);af=o['af']+(f',asetrate={r},aresample={SR}' if k!=1 else '')
        k=r/SR;t=subprocess.run(['ffmpeg','-hide_banner','-i',d+'/s.wav','-af',af+',ebur128','-f','null','-'],capture_output=True,text=True).stderr;lu=float(t.rsplit('I:',1)[1].split()[0]);g=o['lufs']-lu
        ff('-i',d+'/s.wav','-af',f'{af},volume={g:.2f}dB,alimiter=limit=.89:level=0','-map_metadata','-1','-c:a','libmp3lame','-b:a','112k','-ar',str(SR),f'bgm/{n}.mp3')
        J[n]=[round(at/SR/k,5),round(end/SR/k,5)];print(n,J[n],'이음새',[(s[j]/SR,e[i]/SR) for i,j in enumerate(nxt)],f'{lu:.1f} LUFS → {o["lufs"]}',os.path.getsize(f'bgm/{n}.mp3')//1024,'KB')
    json.dump(J,open('art/bgm.json','w'),separators=(',',':'))
main(sys.argv[1])
