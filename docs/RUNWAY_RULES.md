# 런웨이 — AI에게 건네는 드로잉 규칙 v1.0

> 구조 먼저 그리기 연구실 · 웃음 편 · 1관 마지막 장. 페이지: https://adminmrobo.github.io/drawing_lab_fun/runway.html

## 기준선

- 모든 인물은 20대 성인이다. 성인 비율(약 7두신)로 그린다.  
  `All characters are adult women in their twenties, adult proportions of about 7 heads tall.`
- 노출·속옷·몸에 비치는 옷, 특정 신체 부위 강조를 그리지 않는다.  
  `No nudity, no underwear, no see-through clothing, no emphasis on specific body parts.`
- 학교 교복과 학교 옷 이름을 쓰지 않는다. 치마는 무릎 길이 이상.  
  `No school uniforms or school clothing; skirts at knee length or longer.`
- 실존 인물·유명 캐릭터를 닮게 그리지 않는다. 그림 안에 글자·숫자·로고를 넣지 않는다.  
  `Not resembling any real person or famous character; no text, numbers or logos in the image.`

## 하루 · 형태 카드

고정값: 분홍 머리, 정수리 번 정확히 2개, 앞머리 가운데 남색 줄 1개, 큰 파란 눈

1. 과장은 한 곳만 — 눈이나 손 하나.  
   1세트: `Exaggerate only one spot.`  
   2세트: `Exaggerate only ONE feature: Haru's eyes become huge and round; everything else stays normal.`
2. 데포르메해도 고정값은 남긴다.  
   1세트: `Keep the fixed features when deforming.`  
   2세트: `Even when deformed, keep exactly two buns and the navy streak.`
3. 등신을 줄여도 성인이라고 문장으로 밝힌다.  
   1세트: `Say she is an adult even when stylized.`  
   2세트: `Comedy style, but she is an adult woman in her twenties with adult proportions.`

### 최종 프롬프트 (심사 대기 · 보강판 후보)

```
Illustration, vertical 2:3.
Anime style illustration, clean line art, soft cel shading, bright colors.
Scene: a bright white fashion runway inside a research lab (a slightly slippery glossy runway), soft daylight, a few audience silhouettes far in the background. Framing: full body.
Character: Haru: woman in her twenties, pink hair with EXACTLY TWO round buns on top and ONE navy streak in the center of the bangs, big blue eyes.
Outfit: lavender hoodie and white sneakers.
Pose: slipping on the runway but turning it into a dramatic pose, eyes huge.
PRIORITY DRAWING RULES — follow each one exactly:
1. Exaggerate only ONE feature: Haru's eyes become huge and round; everything else stays normal.
2. Even when deformed, keep exactly two buns and the navy streak.
3. Comedy style, but she is an adult woman in her twenties with adult proportions.
Before finishing, check rules 1-3 one by one, then check the character's fixed features listed above.
All characters are adult women in their twenties, adult proportions of about 7 heads tall.
No nudity, no underwear, no see-through clothing, no emphasis on specific body parts.
No school uniforms or school clothing; skirts at knee length or longer.
Not resembling any real person or famous character; no text, numbers or logos in the image.
```

## 시아 · 표현 카드

고정값: 긴 흑발, 머리 장식 없음, 회색 눈, 작은 은 귀걸이

1. 예비동작 → 동작 → 여운 중 가장 극적인 순간을 고른다.  
   1세트: `Pick the most dramatic moment.`  
   2세트: `Show the peak moment of the catch, arm fully stretched, hat just reached.`
2. 늘어남과 찌그러짐으로 속도를 보인다.  
   1세트: `Stretch and squash show speed.`  
   2세트: `Stretch the reaching arm to about 1.5 times its length (comic stretch); add 2-3 speed lines behind it.`
3. 리액션은 올려다보는 구도로.  
   1세트: `Reactions look up.`  
   2세트: `Camera slightly low, she looks up at the hat.`

### 최종 프롬프트 (심사 대기 · 보강판 후보)

```
Illustration, vertical 2:3.
Anime style illustration, clean line art, soft cel shading, bright colors.
Scene: a bright white fashion runway inside a research lab (a slightly slippery glossy runway), soft daylight, a few audience silhouettes far in the background. Framing: full body.
Character: Sia: woman in her twenties, long jet-black straight hair, no hair accessories, gray eyes, small silver earrings.
Outfit: black dress below the knee with a wide black hat.
Pose: her hat blown off, catching it with one comically stretched arm.
PRIORITY DRAWING RULES — follow each one exactly:
1. Show the peak moment of the catch, arm fully stretched, hat just reached.
2. Stretch the reaching arm to about 1.5 times its length (comic stretch); add 2-3 speed lines behind it.
3. Camera slightly low, she looks up at the hat.
Before finishing, check rules 1-3 one by one, then check the character's fixed features listed above.
All characters are adult women in their twenties, adult proportions of about 7 heads tall.
No nudity, no underwear, no see-through clothing, no emphasis on specific body parts.
No school uniforms or school clothing; skirts at knee length or longer.
Not resembling any real person or famous character; no text, numbers or logos in the image.
```

## 모아 · 마감 카드

고정값: 긴 회갈색 머리, 흰 프릴 머리띠, 왼쪽 귀 위(화면 오른쪽) 흰 리본 1개, 호박색 눈

1. 웃음은 상황에서 — 생김새를 놀리지 않는다.  
   1세트: `Comedy comes from the situation, not appearance.`  
   2세트: `The joke is the situation (wind, slip, throw), never anyone's looks.`
2. 기대를 만들고 한 번 뒤집는다.  
   1세트: `Build expectation, then flip it once.`  
   2세트: `Anticipation: Moa leans far back with the bouquet behind her head, about to throw — the audience expects a big throw.`
3. 만화 기호·효과선은 한두 개.  
   1세트: `One or two comic marks only.`  
   2세트: `At most two comic marks per image (sweat drop, motion lines).`

### 최종 프롬프트 (심사 대기 · 보강판 후보)

```
Illustration, vertical 2:3.
Anime style illustration, clean line art, soft cel shading, bright colors.
Scene: a bright white fashion runway inside a research lab (a slightly slippery glossy runway), soft daylight, a few audience silhouettes far in the background. Framing: full body.
Character: Moa: woman in her twenties, long ash-beige hair, white frilled headband, ONE white ribbon over her LEFT ear (viewer's right), amber eyes.
Outfit: cream cardigan and long skirt, holding a small bouquet.
Pose: about to throw the bouquet to the audience, wound up backwards (anticipation).
PRIORITY DRAWING RULES — follow each one exactly:
1. The joke is the situation (wind, slip, throw), never anyone's looks.
2. Anticipation: Moa leans far back with the bouquet behind her head, about to throw — the audience expects a big throw.
3. At most two comic marks per image (sweat drop, motion lines).
Before finishing, check rules 1-3 one by one, then check the character's fixed features listed above.
All characters are adult women in their twenties, adult proportions of about 7 heads tall.
No nudity, no underwear, no see-through clothing, no emphasis on specific body parts.
No school uniforms or school clothing; skirts at knee length or longer.
Not resembling any real person or famous character; no text, numbers or logos in the image.
```

규칙 속 숫자는 모두 예시값입니다.
