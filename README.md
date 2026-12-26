# 막고 때려!

단톡방 친구들과 랭킹을 겨루는 타이밍 격투 게임. 적이 공격하는 순간에 막고, 비틀거릴 때 때린다.

- 주소: https://jongo11.github.io/dantok-champion/ (`main`의 `index.html`이 그대로 배포됨)
- 화면은 WebGL 캔버스 하나에 직접 그린다. 주인공은 `art/`의 그림을 쓰고, 나머지 그림과 소리는 `src/`의 코드로 만든다.
- 고칠 때는 `src/`를 고친 뒤 `python3 build.py`를 실행한다. (`pip install fonttools brotli` 필요)

| 파일 | 내용 |
| --- | --- |
| `src/1-gl.js` | 그리기 도구, 충격파와 색 번짐 |
| `src/2-art.js` | 적과 장비 그림 |
| `src/2a-map.js` | 맵 네 곳. 먼 하늘과 가까운 성벽·바닥 두 겹 |
| `src/2b-knight.js` | 주인공 기사. `art/hero.webp`의 동작 24가지를 이어서 움직임 |
| `src/3-sound.js` | 효과음과 배경음악 |
| `src/4-save.js` | 장비 목록과 가격, 저장, 카카오 로그인, 랭킹 |
| `src/5a-blast.js` | 5단계 공격과 막기의 화면을 채우는 이펙트(GIF 장면을 키워 씀) |
| `src/5-fight.js` | 전투 규칙, 적의 공격, 타격감 |
| `src/6-ui.js` | 첫 화면, 꾸미기, 랭킹, 결과 화면 |
| `src/7-main.js` | 시작과 반복 |

서버는 Supabase의 `profiles` 표를 쓰고, 이 게임의 기록은 `avatar.mg`에 들어간다. 표를 만드는 문장은 `profiles-setup.sql`에 있다. 주간 랭킹은 한국 시간 월요일 0시에 새로 시작한다.

글꼴: Pretendard (SIL Open Font License, `font/`에 라이선스 파일이 있음)

화면의 틀, 단추, 아이콘, 제목 글자와 첫 화면의 닌자는 시안 `art/ui-title.png`, `art/ui-fight.png`에서 잘라 `art/ui.webp`에 모은 것이다. 시안을 바꾸면 `python3 tools/4-cut-ui.py art/ui-title.png art/ui-fight.png art`를 실행한다.

적 25종은 픽셀바나나(Gemini)로 그린 `art/foes-new/`에서 `tools/14-cut-new-foes.py`가 몸, 무기, 손으로 나눠 잘라 `art/foes.webp`에 모은다. 원본이나 자르는 자리를 고치면 `python3 tools/14-cut-new-foes.py`와 `python3 tools/13-gold-goblin.py art`를 실행한 뒤 `python3 build.py`를 실행한다.

보스 보상 능력의 아이콘은 `tools/11-draw-perks.py`가 게임 속 칼, 방패, 하트, 코인, 고블린 그림에 화살표와 숫자를 더해 그려 `art/perk.webp`에 모은다. 고치면 `python3 tools/11-draw-perks.py art`를 실행한 뒤 `python3 build.py`를 실행한다.

꾸미기 장비는 `tools/7-draw-gear.py`가 그려 `art/gear.webp`에 모은다. 투구는 기사 GIF의 투구에 색을 입히고 뿔이나 왕관을 덧붙인 것이다. 고치면 `python3 tools/7-draw-gear.py art`를 실행한 뒤 `python3 build.py`를 실행한다.

PC에서는 마우스 왼쪽 버튼으로 때리고 오른쪽 버튼으로 막는다.

주인공 그림은 픽셀바나나(Gemini)로 그린 `art/knight-new/poses/`의 동작 24장이다. 그림이나 자리표를 고치면 `python3 tools/16-cut-hero.py`와 `python3 build.py`를 실행한다. 예전 기사 GIF에서는 이제 칼자국만 쓴다. 칼자국 GIF를 바꿀 때는 아래 순서로 실행한다. 프레임 번호와 투구, 칼, 방패 위치는 두 스크립트 안의 표에 있으므로 새 GIF에 맞게 고쳐야 한다. (`pip install pillow numpy scipy` 필요)

```
mkdir -p /tmp/frames
python3 tools/1-cut-background.py art/knight-moves.gif art/knight-hurt.gif art/knight-idle.gif art/knight-walk.gif /tmp/frames
python3 tools/3-cut-heavy.py art/knight-heavy.gif /tmp/frames
python3 tools/2-split-parts.py /tmp/frames art
python3 tools/6-cut-combo.py art/knight-combo1.gif art/knight-combo2.gif art/knight-combo3-1.gif art/knight-combo3-2.gif art/knight-combo3-3.gif /tmp/frames  # 2단계 평타, 3단계 1타·2타·파이널
python3 tools/8-cut-flame.py art/knight-combo4-1.gif art/knight-combo4-2.gif art/knight-combo4-3.gif art /tmp/frames  # 4단계에서 쓰는 불꽃 쌍검 1타·2타(네 번 맞음)·파이널(다섯 번)
python3 tools/10-cut-stage5.py art/knight-combo5.gif art/knight-guard5.gif art /tmp/frames  # 5단계에서 쓰는 불꽃 주먹 기사의 공격과 막기
python3 tools/2-split-parts.py /tmp/frames art combo
python3 build.py
```
