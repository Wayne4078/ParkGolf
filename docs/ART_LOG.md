# 그림 기록 (만드는 법·비용) — 오늘의 파크골프

## 2026-11-23 · 6·7코스 섬 그림 (대표 허락 16:00 「그림도 계속 그려」, 2장)
- 도구: ElevenLabs creative_generate_image, 모델 recraft-v4.1, 1장씩(generations_count 1), 플로우 NGgP2kRgeCY37NbatCmn
  - Recraft 직접 연결은 크레딧 부족으로 실패 → 같은 recraft-v4.1을 ElevenLabs에서 씀
- 비용: 장당 242 크레딧(ElevenLabs) × 2 = 484
- 후처리: 1344×768 원본 → 가장자리에서 이어진 거의 흰 배경(최솟값 >226)을 순백으로 → 아래로 치우쳐 정사각 흰 바탕에 붙임(세로 여백 62%를 위로) → 720×720 JPG 86 — 코스 길 화면의 multiply 합성에서 상자가 안 보이게
- art/course_lake.jpg (호숫가 언덕, generation nTrDd61kujuKfdZafNmH) 주문문:
  Miniature diorama of a Korean park golf course on a small floating island, isolated on a pure white background, three-quarter aerial view, photorealistic tilt-shift. Deep winter: thick fresh snow on the ground and on pine trees, a calm mountain lake beside rolling snowy hills, a narrow stream with a small wooden footbridge crossing the course, a winding pale green fairway path dusted with snow leading to a small putting green with a tiny red flag, misty snow-covered mountains in the background. Visible cut-away soil cliff edge of the island underneath. Soft daylight, gentle shadows, clean and calm, square image, no people, no text.
- art/course_sea.jpg (바닷가 솔밭, generation ethOp9VQCRb2TtTuqc2H) 주문문:
  Miniature diorama of a Korean park golf course on a small floating island, isolated on a pure white background, three-quarter aerial view, photorealistic tilt-shift. Winter seaside: dark green coastal black pine grove, pale sand dunes and sand bunkers, a winding green fairway leading to a small putting green with a tiny red flag, a little white lighthouse on rocks, a short stone breakwater and calm deep blue winter sea with soft waves along one side of the island, clear cold sky. Visible cut-away soil and rock cliff edge of the island underneath. Soft daylight, gentle shadows, clean and calm, square image, no people, no text.

## 2026-11-23 · 공 치는 소리 (대표 16:14 고름, 메인 PD #M-1123-1615)
- sfx/hit.mp3 ← CLAUDE_MAIN/PARKGOLF/광고소재_2026-11-22/공치는소리_맑은나무딱.wav(ElevenLabs eleven_text_to_sound_v3, 노드 uuc1yPjD5LM3z87tIcFo, 약 17크레딧 — 메인 PD 기록) → ffmpeg 모노 44.1kHz 96k mp3(6.6KB)
- 본편 치기·슈퍼샷 치기 둘 다 이 소리, 세기에 따라 볼륨 0.3~1.0, 효과음 끄기 따름, 파일을 못 받으면 예전 합성음

## 2026-11-23 · 8·9코스 섬 그림 (대표 16:58 「골프 코스 계속 만들어」, 코스마다 1장)
- 같은 방식: ElevenLabs recraft-v4.1, 1장씩, 플로우 NGgP2kRgeCY37NbatCmn, 장당 242 크레딧 × 2 = 484 (오늘 누적 968)
- art/course_temple.jpg (산사 가는 길, generation d3C1ki9EMAlvlfFE3Uk7): 주문문 앞뒤는 6·7코스와 같고 가운데만 — Winter mountain temple path: snow on the ground and on pine trees, old stone steps, a small traditional Korean Buddhist temple hall with curved tiled roof and a little stone pagoda on a hill, a persimmon tree with a few orange persimmons left, a tiny frozen pond, a winding green fairway dusted with snow leading to a small putting green with a tiny red flag, misty snowy mountains behind.
- art/course_reed.jpg (갈대 강둑, generation n26N8VXMbCYS3gJ3wV2K): 가운데 — Winter riverside: tall golden-beige dry reed beds along a calm blue river bend, a flock of white swans and migrating birds on the water, a grassy embankment path with a few bare willow trees, sandy river banks, a winding green fairway leading to a small putting green with a tiny red flag, soft low winter sunlight.
- 후처리 같음(가장자리 흰 배경 순백 → 정사각 → 720 JPG)

## 2026-11-23 · 10·11코스 섬 그림 (대표 17:16 「ㅇㅇ」 — 10코스부터 이어서)
- 같은 방식(ElevenLabs recraft-v4.1, 1장씩, 242×2 = 484, 오늘 누적 1,452), 주문문에 "whole island fully visible with white space around it" 추가(8코스 그림 위쪽이 잘렸던 것 때문)
- art/course_village.jpg (눈꽃 마을, qBUvEFgSF8rR82pI4gqM): Snowy traditional Korean village: a few small hanok houses with curved tiled roofs covered in snow, low stone walls, a row of earthenware jars, a big old zelkova tree, a frozen rice paddy, thin smoke from a chimney, a small snowman, a winding green fairway dusted with snow leading to a small putting green with a tiny red flag.
- art/course_sunrise.jpg (해돋이 언덕, 0BSMB9jckWf1gsR4YsBu): East sea cliff at New Year sunrise: rocky coastal cliff with crashing waves, red camellia bushes in bloom, a few coastal pine trees, a small white lighthouse, a winding green fairway along the cliff top leading to a small putting green with a tiny red flag, a big orange rising sun just above the calm blue sea horizon, warm golden morning light. — 하늘·수평선이 남아 있음(일부러 둠: 해돋이)

## 2026-12-06 · 12~15코스 섬 그림 (대표 12/06 04:20 「ㄱㄱ」 — v89 1월 코스 4개, 그림 4장)
- 같은 방식: ElevenLabs recraft-v4.1, 1장씩, 플로우 NGgP2kRgeCY37NbatCmn, 장당 242 크레딧 × 4 = 968, 주문문 앞뒤는 10·11코스와 같고 가운데만
- 후처리 같음(가장자리 흰 배경 순백 → 아래로 치우쳐 정사각 → 720 JPG 86)
- art/course_harbor.jpg (등대 방파제, YQNHSLyMSNO1lwSzONgt): Winter harbor: a long concrete breakwater with a small red lighthouse at its end, a few colorful small fishing boats moored at a pier, fishing nets drying on racks, seagulls, calm deep blue winter sea along one side of the island, a winding green fairway leading to a small putting green with a tiny red flag, clear cold sky.
- art/course_valley.jpg (얼음 계곡, W75RpbqCvJbYf6sdbh4L): Frozen mountain valley in deep winter: thick snow on the ground and on pine trees, a small frozen waterfall with icicles on a rocky cliff, a frozen stream crossed by a little wooden suspension bridge, big grey boulders, a tiny log mountain cabin with a smoking chimney, a winding pale green fairway dusted with snow leading to a small putting green with a tiny red flag.
- art/course_bamboo.jpg (대숲 오솔길, T1xIE1eaiNbm2lniqqLH): Winter bamboo grove in southern Korea: dense tall green bamboo forest with a light dusting of snow, a narrow stone path through the bamboo, a small traditional wooden pavilion (jeongja) with a curved tiled roof, a low stone wall, a little spring well with a wooden ladle, a winding green fairway leading to a small putting green with a tiny red flag.
- art/course_kite.jpg (연날리기 들판, cWnr5wZ2rq3PGjG5cc9Q): Open winter countryside field before Korean Lunar New Year: harvested dry rice paddies in golden beige, a few traditional Korean kites (rectangular shield kite and a stingray kite) flying on strings above the field, a wooden spinning top and a yut-nori game set on a straw mat, a bare persimmon tree, a small thatched-roof hut, a winding green fairway leading to a small putting green with a tiny red flag, clear blue winter sky.
