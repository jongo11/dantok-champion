# 막고 때려!

단톡방 친구들과 랭킹을 겨루는 타이밍 격투 게임. 적이 공격하는 순간에 막고, 비틀거릴 때 때린다.

- 주소: https://jongo11.github.io/dantok-champion/ (`main`의 `index.html`이 그대로 배포됨)
- 화면은 WebGL 캔버스 하나에 직접 그린다. 주인공은 `art/`의 그림을 쓰고, 나머지 그림과 소리는 `src/`의 코드로 만든다.
- 고칠 때는 `src/`를 고친 뒤 `python3 build.py`를 실행한다. (`pip install fonttools brotli` 필요)

| 파일 | 내용 |
| --- | --- |
| `src/1-gl.js` | 그리기 도구, 충격파와 색 번짐 |
| `src/2-art.js` | 적과 작은 아이콘 그림 |
| `src/2a-map.js` | 맵 네 곳. 먼 하늘과 가까운 성벽·바닥 두 겹 |
| `src/2b-knight.js` | 주인공 기사. `art/knight.webp` 프레임을 이어서 움직임 |
| `src/3-sound.js` | 효과음과 배경음악 |
| `src/4-save.js` | 저장, 카카오 로그인, 랭킹 |
| `src/5-fight.js` | 전투 규칙, 적의 공격, 타격감 |
| `src/6-ui.js` | 첫 화면, 랭킹, 결과 화면 |
| `src/7-main.js` | 시작과 반복 |

서버는 Supabase의 `profiles` 표를 쓰고, 이 게임의 기록은 `avatar.mg`에 들어간다. 꾸미기를 없애기 전의 코인과 장비 기록은 지우지 않고 그대로 둔다. 표를 만드는 문장은 `profiles-setup.sql`에 있다. 주간 랭킹은 한국 시간 월요일 0시에 새로 시작한다.

글꼴: Pretendard와 Hahmlet (둘 다 SIL Open Font License, `font/`에 라이선스 파일이 있음)

PC에서는 F로 막고 J로 때린다. 기사 GIF를 바꿀 때는 아래 순서로 실행한다. 쓸 프레임 번호는 첫 스크립트의 `USE`에 있으므로 새 GIF에 맞게 고쳐야 한다. (`pip install pillow numpy scipy` 필요)

```
mkdir -p /tmp/frames
python3 tools/1-cut-background.py art/knight-moves.gif art/knight-hurt.gif art/knight-idle.gif art/knight-walk.gif /tmp/frames
python3 tools/2-pack-frames.py /tmp/frames art
python3 build.py
```
