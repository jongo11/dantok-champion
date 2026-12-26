import subprocess,base64,glob,sys,os
here=os.path.dirname(os.path.abspath(__file__));os.chdir(here)
js='\n'.join(open(f,encoding='utf8').read() for f in sorted(glob.glob('src/[0-9]*.js')))
js=js.replace('%UI_PNG%','data:image/webp;base64,'+base64.b64encode(open('art/ui.webp','rb').read()).decode()).replace('/*%UI_JSON%*/{}',open('art/ui.json').read())
js=js.replace('%PERK_PNG%','data:image/webp;base64,'+base64.b64encode(open('art/perk.webp','rb').read()).decode()).replace('/*%PERK_JSON%*/{}',open('art/perk.json').read())
js=js.replace('%FOES_PNG%','data:image/webp;base64,'+base64.b64encode(open('art/foes.webp','rb').read()).decode()).replace('/*%FOES_JSON%*/{}',open('art/foes.json').read())
js=js.replace('%SLASH_PNG%','data:image/webp;base64,'+base64.b64encode(open('art/slash.webp','rb').read()).decode())
js=js.replace('%KNIGHT_PNG%','data:image/webp;base64,'+base64.b64encode(open('art/knight.webp','rb').read()).decode()).replace('/*%KNIGHT_JSON%*/{}',open('art/knight.json').read())
js=js.replace('%COMBO_PNG%','data:image/webp;base64,'+base64.b64encode(open('art/combo.webp','rb').read()).decode()).replace('%COMBO_SLASH%','data:image/webp;base64,'+base64.b64encode(open('art/combo-slash.webp','rb').read()).decode()).replace('/*%COMBO_JSON%*/{}',open('art/combo.json').read())
js=js.replace('%GEAR_PNG%','data:image/webp;base64,'+base64.b64encode(open('art/gear.webp','rb').read()).decode()).replace('/*%GEAR_JSON%*/{}',open('art/gear.json').read())
js=js.replace('%HERO_PNG%','data:image/webp;base64,'+base64.b64encode(open('art/hero.webp','rb').read()).decode()).replace('/*%HERO_JSON%*/{}',open('art/hero.json').read())
js=js.replace('%BODY_PNG%','data:image/webp;base64,'+base64.b64encode(open('art/body.webp','rb').read()).decode()).replace('/*%BODY_JSON%*/{}',open('art/body.json').read())
js=js.replace('%FLAME_PNG%','data:image/webp;base64,'+base64.b64encode(open('art/flame.webp','rb').read()).decode()).replace('%FLAME_FX%','data:image/webp;base64,'+base64.b64encode(open('art/flame-fx.webp','rb').read()).decode()).replace('/*%FLAME_JSON%*/{}',open('art/flame.json').read())
js=js.replace('%STAGE5_PNG%','data:image/webp;base64,'+base64.b64encode(open('art/stage5.webp','rb').read()).decode()).replace('/*%STAGE5_JSON%*/{}',open('art/stage5.json').read())
ks=[]  # 닉네임까지 같은 글꼴로 보이도록 자주 쓰는 한글 2350자를 넣는다
for a in range(0xB0,0xC9):
    for b in range(0xA1,0xFF):
        ks.append(bytes([a,b]).decode('euc-kr'))
open('/tmp/ch.txt','w').write(''.join(sorted(set(js)|set(map(chr,range(32,127)))|set(ks))))
subprocess.run(['pyftsubset','font/Pretendard-ExtraBold.ttf','--text-file=/tmp/ch.txt','--flavor=woff2','--layout-features=','--output-file=/tmp/pre.woff2'],check=True)
f=base64.b64encode(open('/tmp/pre.woff2','rb').read()).decode()
U='https://jongo11.github.io/dantok-champion/'
html=f'''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>막고 때려!</title>
<meta name="description" content="적의 공격을 막고, 틈을 노려 때리세요. 친구들과 겨루는 타이밍 격투 게임">
<meta property="og:type" content="website"><meta property="og:title" content="막고 때려!"><meta property="og:description" content="적의 공격을 막고, 틈을 노려 때리세요. 이번 주 1등은 누구?"><meta property="og:image" content="{U}og.jpg"><meta property="og:url" content="{U}">
<meta name="claude:search" content="막고 때려! 투구를 쓴 캐릭터가 적의 공격 순간에 맞춰 막고 때리는 도트 격투 게임. 세로 휴대폰 화면, 카카오 로그인, 주간 랭킹, 캐릭터 꾸미기.">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><meta name="theme-color" content="#14100e">
<style>@font-face{{font-family:Pre;font-weight:800;src:url(data:font/woff2;base64,{f})}}html,body{{margin:0;height:100%;background:#14100e;overflow:hidden;overscroll-behavior:none}}canvas{{display:block;width:100vw;height:100vh;height:100dvh;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}}</style></head>
<body><canvas id="c" role="img" aria-label="막고 때려! 게임 화면"></canvas>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js"></script><script>
(async()=>{{
{js}
}})();
</script></body></html>'''
open(sys.argv[1] if len(sys.argv)>1 else 'index.html','w',encoding='utf8').write(html);print(len(html.encode())//1024,'KB')
