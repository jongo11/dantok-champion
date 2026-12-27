# UI 조각 그리기 안내 (분위기 A 흑철과 용암)

종성님이 `style.png`(견본 A)를 골랐다. 이제 게임에 넣을 조각을 시트 여섯 장으로 그린다. 매번 새 대화에서 `style.png`를 붙이고, 배치 그림(`lay-*.png`)이 있으면 함께 붙인다. 가로 3:2.

공통 요청문(영어, 매번 넣는다):
"Game UI sprite sheet in exactly the same art style as the first attached image: blackened forged iron with rivets and small spikes, cracks glowing with orange lava, blood-red and charcoal palette. Crisp cartoon pixel art, thick dark outline, flat cel shading. Flat solid background #FF00FF everywhere outside the pieces, no shadow, no glow spilling onto the background, pieces never touch each other. Absolutely no text, letters or numbers. Everything is empty and ready for text to be placed on top. For frames, panels and buttons: decoration (spikes, rivets, lava cracks) only at the four corners and thin edges, the middle must be a plain flat dark area with straight uniform edges so it can be stretched. All pieces viewed straight from the front, perfectly rectangular."

1. `ui-frames.png` (+ lay-frames.png): put one piece in each grey box, same position and size.
   왼쪽 위 큰 판: ranking panel, a darker title plate on the top 20% separated by an iron bar, plain charcoal inside / 오른쪽 위: plain popup panel, charcoal inside, no title / 오른쪽 가운데: list panel with heavy steel corner brackets / 왼쪽 아래 긴 판: wide name bar with lava cracks at left and right ends / 오른쪽 아래: top header bar of the screen
2. `ui-buttons.png` (+ lay-buttons.png), 3칸 x 4줄, 칸마다 넓은 단추 하나, 빈 단추(그림, 글자 없음):
   1줄: big steel-grey block button with heavy steel frame / big blood-red attack button with lava cracks at the corners / main button: glowing molten orange-red metal, brightest one
   2줄: small dark red button / small steel-blue iron button / small charcoal button
   3줄: flat pure yellow #FEE500 face in a dark iron frame with no cracks / inactive tab: dark iron / active tab: bright red with orange rim
   4줄: square button (centered in the box) with a white left arrow on dark red / square button with a white pause symbol on dark iron / small dark name plate
3. `ui-cards.png` (+ lay-cards.png):
   윗줄 세로 카드 셋: item card dark iron with a dark red price strip at the bottom / the same card selected, warm lit copper inside with a glowing orange rim / empty dark recessed slot / 작은 네모 넷: square portrait frame with gold rim, silver rim, bronze rim, plain iron rim (all with dark empty inside)
   가운뎃줄: iron frame for hearts, dark inside / coin box, dark inside / 아랫줄: small label plate, dark red inside with iron rim / torn iron-and-red ribbon banner, dark inside
4. `ui-icons.png` (배치 그림 없음): 5 columns x 3 rows of separate icons, each centered in its cell with wide empty space around it.
   1줄: steel shield with a white cross / sword wreathed in lava fire pointing up-right / big gold coin / red pixel heart / the same heart empty and dark
   2줄: gold medal, silver medal, bronze medal (plain faces with no numbers) / steel gear / gold trophy
   3줄: white speaker with sound waves / white exit-door arrow / small gold coin / orange flame / horned demon skull
5. `ui-logo.png`: style.png와 함께. 공통 요청문에서 글자 금지 문장을 빼고: "Only the game title logo from the first image, very large, centered: the Korean text 막고 때려! in thick cracked molten lava letters with a dark iron outline, exactly these letters, one line. Nothing else, flat #00FF00 background." 바탕은 #00FF00. 글자가 정확히 "막고 때려!"인지 꼭 확인한다.
6. `ui-gauges.png` (+ lay-gauges.png): 
   왼쪽 세로 1: empty vertical sword-shaped gauge, blade pointing up, blade inside is an empty dark channel, iron rim, small guard and grip at the bottom / 세로 2: empty vertical spiked iron tube gauge, inside is an empty dark channel with straight sides / 동그라미: round iron ring with eight spear-point spikes and glowing lava runes, the hole in the middle is plain #FF00FF / 아래 긴 것: thin horizontal enemy health bar frame, inside empty dark channel

통과 기준: 조각 수와 자리가 맞고, 서로 닿지 않고, 바탕이 단색이고, 판과 단추 가운데가 비어 있다. 받은 원본 크기 그대로 PC `캐릭터그림\화면\조각\`에 위 이름으로 저장.
