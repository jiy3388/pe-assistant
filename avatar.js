// 캐릭터 엔진(팔레트·SVG 빌더·7단계 공방). app.js와 student.js가 함께 쓴다.
// ============================================================================
// 2. 🎨 고퀄리티 & 선택지 간 개성이 확연히 뚜렷한 캐릭터 엔진
//    (7단계 × 각 5가지 확 다른 실루엣/표정/의상/소품 + 컬러 팔레트)
// ============================================================================

const ACNH_SKIN_PALETTE = [
  { base: '#fff3e6', mid: '#fde2c8', shadow: '#f2bfa0', label: '밀크 바닐라' },
  { base: '#ffe6d5', mid: '#fbd0b4', shadow: '#eba882', label: '복숭아 크림' },
  { base: '#f9d5b8', mid: '#f0bc94', shadow: '#dc9665', label: '살구 베이지' },
  { base: '#f1be96', mid: '#e2a373', shadow: '#c9824f', label: '허니 피치' },
  { base: '#de9e6f', mid: '#c88352', shadow: '#a86434', label: '캐러멜 브론즈' }
];

const ACNH_HAIR_PALETTE = [
  { main: '#52301c', sub: '#2d180c', highlight: '#8c583a', label: '초코 브라운' },
  { main: '#232738', sub: '#10121c', highlight: '#525b7a', label: '미드나잇 블랙' },
  { main: '#ff85a2', sub: '#d84b6e', highlight: '#ffc2d1', label: '딸기우유 핑크' },
  { main: '#f6c344', sub: '#cf9217', highlight: '#fff099', label: '허니 블론드' },
  { main: '#9b72cf', sub: '#623b9c', highlight: '#d8bef7', label: '애쉬 라벤더' },
  { main: '#3ec1b3', sub: '#1d8479', highlight: '#9bf0e6', label: '민트 소다' },
  { main: '#f26440', sub: '#b8391a', highlight: '#ffab94', label: '코랄 오렌지' },
  { main: '#a8243b', sub: '#690f1f', highlight: '#e35d75', label: '체리 와인' }
];

const ACNH_EYE_PALETTE = [
  { main: '#2b2d42', sub: '#11121c', light: '#7c85ab', label: '다크 오닉스' },
  { main: '#7f4f24', sub: '#432818', light: '#c68b59', label: '도토리 브라운' },
  { main: '#1b998b', sub: '#0d524a', light: '#6fffe9', label: '에메랄드 민트' },
  { main: '#276fbf', sub: '#12355b', light: '#7ec8f8', label: '사파이어 블루' },
  { main: '#9d4edd', sub: '#480ca8', light: '#e0aaff', label: '베리 바이올렛' }
];

const ACNH_SHIRT_PALETTE = [
  { bg: '#d8f3dc', bg2: '#95d5b2', shirt: '#40916c', accent: '#facc15', collar: '#ffffff', label: '산뜻 민트' },
  { bg: '#ffe5ec', bg2: '#ffb3c6', shirt: '#ff4d6d', accent: '#fff0f3', collar: '#ffffff', label: '러블리 핑크' },
  { bg: '#e0fbfc', bg2: '#98c1d9', shirt: '#219ebc', accent: '#ffb703', collar: '#ffffff', label: '스카이 마린' },
  { bg: '#fefae0', bg2: '#faedcd', shirt: '#f4a261', accent: '#e76f51', collar: '#ffffff', label: '피크닉 옐로우' },
  { bg: '#f3e8ff', bg2: '#d8b4fe', shirt: '#7209b7', accent: '#f72585', collar: '#ffffff', label: '드림 퍼플' }
];

// ---------------------------------------------------------------------------
// 🐾 동물 캐릭터 (종족 1~5). 사람(0)이면 기존 그대로, 동물이면 얼굴형 단계가 '털 색',
//    머리 단계가 '무늬·귀 장식'으로 바뀐다. 저장값은 species 하나만 늘고 face/hair 칸을 그대로 쓴다.
// ---------------------------------------------------------------------------
const AVATAR_SPECIES = ['사람', '고양이', '강아지', '토끼', '곰', '여우'];
const AVATAR_SPECIES_ICON = ['🧑', '🐱', '🐶', '🐰', '🐻', '🦊'];
const ANIMAL_FUR = [
  { base: '#ffd9a8', mid: '#f5a85a', shadow: '#c9702a', inner: '#ffb3b3', muzzle: '#fff4e0', label: '생강 오렌지' },
  { base: '#ffffff', mid: '#f4f4f7', shadow: '#c7ccd6', inner: '#ffc9d4', muzzle: '#ffffff', label: '눈송이 흰색' },
  { base: '#e9ecf2', mid: '#c3c9d6', shadow: '#8a93a6', inner: '#f5b5c4', muzzle: '#f7f8fb', label: '구름 회색' },
  { base: '#c89a72', mid: '#a8744a', shadow: '#6f4727', inner: '#e8a79a', muzzle: '#ecd2b4', label: '초코 갈색' },
  { base: '#6b7280', mid: '#3f4451', shadow: '#1f2229', inner: '#d98ba0', muzzle: '#8b92a1', label: '먹물 검정' }
];
const ANIMAL_DECOR_LABELS = ['이마 별 · 귀 리본', '점박이 볼 · 귀 꽃', '눈가 얼룩 · 금방울', '이마 줄무늬 · 별핀', '하트 무늬 · 하트핀'];
// 귀 장식을 다는 자리(오른쪽 귀 기준)
const ANIMAL_EAR_ANCHOR = { 1: [85, 24], 2: [99, 60], 3: [78, 20], 4: [90, 33], 5: [91, 22] };

function buildAnimalParts_(sp, fur, decorIdx) {
  const st = `stroke="${fur.shadow}" stroke-width="2" stroke-linejoin="round"`;
  const muzzle = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fur.muzzle}" opacity="0.95"/>`;
  let ears = '';
  let face = '';
  let cheeks = '';

  if (sp === 1) { // 고양이: 뾰족 귀 + 수염
    ears = `
      <polygon points="23,52 29,12 54,33" fill="${fur.base}" ${st}/><polygon points="29,44 32,23 45,34" fill="${fur.inner}"/>
      <polygon points="97,52 91,12 66,33" fill="${fur.base}" ${st}/><polygon points="91,44 88,23 75,34" fill="${fur.inner}"/>`;
    face = `<path d="M21,64 C19,40 38,32 60,32 C82,32 101,40 99,64 C99,85 81,96 60,96 C39,96 21,85 21,64 Z" fill="url(#skinGrad)" ${st}/>`;
    cheeks = `${muzzle(60, 77, 13, 9)}
      <g stroke="#5b4636" stroke-width="1.4" stroke-linecap="round" opacity="0.55">
        <path d="M34,72 L13,67"/><path d="M34,76 L11,76"/><path d="M34,80 L14,86"/>
        <path d="M86,72 L107,67"/><path d="M86,76 L109,76"/><path d="M86,80 L106,86"/>
      </g>`;
  } else if (sp === 2) { // 강아지: 늘어진 귀 + 큰 주둥이
    ears = `
      <ellipse cx="22" cy="56" rx="11" ry="25" transform="rotate(16 22 56)" fill="${fur.mid}" ${st}/>
      <ellipse cx="98" cy="56" rx="11" ry="25" transform="rotate(-16 98 56)" fill="${fur.mid}" ${st}/>`;
    face = `<path d="M24,62 C22,38 40,33 60,33 C80,33 98,38 96,62 C96,84 80,95 60,95 C40,95 24,84 24,62 Z" fill="url(#skinGrad)" ${st}/>`;
    cheeks = muzzle(60, 78, 17, 12);
  } else if (sp === 3) { // 토끼: 길쭉한 귀
    ears = `
      <ellipse cx="42" cy="22" rx="9.5" ry="26" transform="rotate(-8 42 22)" fill="${fur.base}" ${st}/><ellipse cx="42" cy="24" rx="4.6" ry="19" transform="rotate(-8 42 24)" fill="${fur.inner}"/>
      <ellipse cx="78" cy="22" rx="9.5" ry="26" transform="rotate(8 78 22)" fill="${fur.base}" ${st}/><ellipse cx="78" cy="24" rx="4.6" ry="19" transform="rotate(8 78 24)" fill="${fur.inner}"/>`;
    face = `<path d="M24,67 C22,43 40,37 60,37 C80,37 98,43 96,67 C96,86 80,96 60,96 C40,96 24,86 24,67 Z" fill="url(#skinGrad)" ${st}/>`;
    cheeks = muzzle(60, 78, 12, 8);
  } else if (sp === 4) { // 곰: 동글 귀 + 주둥이
    ears = `
      <circle cx="31" cy="37" r="12" fill="${fur.base}" ${st}/><circle cx="31" cy="37" r="6" fill="${fur.inner}"/>
      <circle cx="89" cy="37" r="12" fill="${fur.base}" ${st}/><circle cx="89" cy="37" r="6" fill="${fur.inner}"/>`;
    face = `<path d="M23,63 C21,39 39,33 60,33 C81,33 99,39 97,63 C97,85 81,96 60,96 C39,96 23,85 23,63 Z" fill="url(#skinGrad)" ${st}/>`;
    cheeks = muzzle(60, 78, 16, 12);
  } else { // 여우: 큰 뾰족 귀 + 뾰족 턱 + 하얀 볼털
    ears = `
      <polygon points="21,54 22,8 55,32" fill="${fur.mid}" ${st}/><polygon points="22,30 22,8 37,19" fill="#3a2a22"/><polygon points="29,44 30,22 45,33" fill="${fur.inner}"/>
      <polygon points="99,54 98,8 65,32" fill="${fur.mid}" ${st}/><polygon points="98,30 98,8 83,19" fill="#3a2a22"/><polygon points="91,44 90,22 75,33" fill="${fur.inner}"/>`;
    face = `<path d="M20,58 C22,40 40,34 60,34 C80,34 98,40 100,58 C98,76 80,88 60,99 C40,88 22,76 20,58 Z" fill="url(#skinGrad)" ${st}/>
`;
    cheeks = muzzle(60, 80, 9, 6.5);
  }

  // 무늬·귀 장식 (5가지)
  const a = ANIMAL_EAR_ANCHOR[sp] || [88, 26];
  const at = (inner) => `<g transform="translate(${a[0]},${a[1]})">${inner}</g>`;
  const star = (cx, cy) => `<polygon points="${cx},${cy - 7} ${cx + 2},${cy - 2} ${cx + 7.5},${cy - 1.5} ${cx + 3.2},${cy + 2} ${cx + 4.6},${cy + 7.5} ${cx},${cy + 4.5} ${cx - 4.6},${cy + 7.5} ${cx - 3.2},${cy + 2} ${cx - 7.5},${cy - 1.5} ${cx - 2},${cy - 2}" fill="#fde047" stroke="#ca8a04" stroke-width="1" stroke-linejoin="round"/>`;
  let decor = '';
  if (decorIdx === 0) {
    decor = star(60, 46) + at(`<polygon points="0,0 -10,-7 -10,7" fill="#ff4d6d" stroke="#800f2f" stroke-width="1.2"/><polygon points="0,0 10,-7 10,7" fill="#ff4d6d" stroke="#800f2f" stroke-width="1.2"/><circle r="3" fill="#ffbe0b" stroke="#800f2f" stroke-width="1"/>`);
  } else if (decorIdx === 1) {
    decor = `<g fill="${fur.shadow}" opacity="0.7"><circle cx="33" cy="70" r="1.5"/><circle cx="37" cy="73" r="1.5"/><circle cx="41" cy="70" r="1.5"/><circle cx="79" cy="70" r="1.5"/><circle cx="83" cy="73" r="1.5"/><circle cx="87" cy="70" r="1.5"/></g>`
      + at(`<circle cx="-4.2" cy="0" r="3.6" fill="#ffb3c6" stroke="#fb6f92" stroke-width="1"/><circle cx="4.2" cy="0" r="3.6" fill="#ffb3c6" stroke="#fb6f92" stroke-width="1"/><circle cx="0" cy="-4.2" r="3.6" fill="#ffb3c6" stroke="#fb6f92" stroke-width="1"/><circle cx="0" cy="4.2" r="3.6" fill="#ffb3c6" stroke="#fb6f92" stroke-width="1"/><circle r="2.6" fill="#ffbe0b" stroke="#ca8a04" stroke-width="0.8"/>`);
  } else if (decorIdx === 2) {
    decor = `<ellipse cx="43" cy="60" rx="11.5" ry="10" transform="rotate(-20 43 60)" fill="${fur.shadow}" opacity="0.42"/><ellipse cx="77" cy="60" rx="11.5" ry="10" transform="rotate(20 77 60)" fill="${fur.shadow}" opacity="0.42"/>`
      + at(`<circle r="5" fill="#facc15" stroke="#854d0e" stroke-width="1.3"/><path d="M-3.5,1 L3.5,1" stroke="#854d0e" stroke-width="1"/><circle cy="3" r="1" fill="#854d0e"/>`);
  } else if (decorIdx === 3) {
    decor = `<g stroke="${fur.shadow}" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.75"><path d="M52,38 Q54,46 52,52"/><path d="M60,36 L60,50"/><path d="M68,38 Q66,46 68,52"/></g>`
      + at(star(0, 0));
  } else {
    decor = `<path d="M60,53 C53,48 51,43 54.5,41 C57,39.8 59,41 60,43 C61,41 63,39.8 65.5,41 C69,43 67,48 60,53 Z" fill="#ff6b8b" stroke="#c9184a" stroke-width="1"/>`
      + at(`<path d="M0,5 C-8,-1 -8,-7 -4,-8 C-2,-8.5 0,-7 0,-5.5 C0,-7 2,-8.5 4,-8 C8,-7 8,-1 0,5 Z" fill="#ff4d6d" stroke="#800f2f" stroke-width="1.1"/>`);
  }
  return { ears, face, cheeks, decor };
}

// 동물 코 5가지 (사람 코 대신 쓴다)
const ANIMAL_NOSE_LABELS = ['까만 동글코', '하트코', '분홍 삼각코', '큼직 곰코', '반짝 점코'];
function animalNoseSvg_(idx) {
  const line = `<path d="M60,72 L60,76" stroke="#3a2a22" stroke-width="1.6" stroke-linecap="round" fill="none"/>`;
  if (idx === 0) {
    return `${line}<ellipse cx="60" cy="69" rx="6" ry="4.2" fill="#2b2320"/><ellipse cx="58" cy="67.6" rx="2" ry="1.1" fill="#ffffff" opacity="0.7"/>`;
  }
  if (idx === 1) {
    return `${line}<path d="M60,74 C51,68 51,62 56,62 C58.5,62 60,63.6 60,65 C60,63.6 61.5,62 64,62 C69,62 69,68 60,74 Z" fill="#3a2a22"/><ellipse cx="56.6" cy="64.4" rx="1.6" ry="1" fill="#ffffff" opacity="0.6"/>`;
  }
  if (idx === 2) {
    return `${line}<path d="M53.5,65.5 Q60,63 66.5,65.5 Q64,72 60,73 Q56,72 53.5,65.5 Z" fill="#ff7d94" stroke="#c9184a" stroke-width="1.2" stroke-linejoin="round"/><ellipse cx="57.5" cy="66.3" rx="1.6" ry="0.9" fill="#ffffff" opacity="0.7"/>`;
  }
  if (idx === 3) {
    return `<ellipse cx="60" cy="70" rx="8" ry="5.6" fill="#3a2a22"/><ellipse cx="57" cy="68" rx="2.6" ry="1.4" fill="#ffffff" opacity="0.6"/><path d="M60,75 L60,78" stroke="#3a2a22" stroke-width="1.6" stroke-linecap="round"/>`;
  }
  return `${line}<circle cx="60" cy="69" r="3.6" fill="#ff8fa3" stroke="#c9184a" stroke-width="1"/><circle cx="58.8" cy="67.8" r="1.1" fill="#ffffff"/>`;
}

const AVATAR_STEPS_META = [
  {
    key: 'face',
    stepNum: 1,
    title: '얼굴형 · 볼터치',
    icon: '😊',
    colorKey: 'skinColor',
    colorLabel: '🎨 피부톤 (5색)',
    palette: ACNH_SKIN_PALETTE,
    options: [
      { idx: 0, label: '둥근 기본볼' },
      { idx: 1, label: '러블리 하트볼' },
      { idx: 2, label: '주근깨·별반창고' },
      { idx: 3, label: '브이라인·매력점' },
      { idx: 4, label: '만화홍조·반짝이' }
    ]
  },
  {
    key: 'hair',
    stepNum: 2,
    title: '헤어스타일',
    icon: '💇‍♀️',
    colorKey: 'hairColor',
    colorLabel: '🎨 헤어 염색 (8색)',
    palette: ACNH_HAIR_PALETTE,
    options: [
      { idx: 0, label: '똑딱핀 보브단발' },
      { idx: 1, label: '리본 양갈래트윈' },
      { idx: 2, label: '뿌까 쌍똥머리' },
      { idx: 3, label: '여신 롱웨이브' },
      { idx: 4, label: '하이 포니테일' }
    ]
  },
  {
    key: 'eyes',
    stepNum: 3,
    title: '눈 모양 · 속눈썹',
    icon: '👀',
    colorKey: 'eyeColor',
    colorLabel: '🎨 눈동자 렌즈 (5색)',
    palette: ACNH_EYE_PALETTE,
    options: [
      { idx: 0, label: '초롱 물방울눈' },
      { idx: 1, label: '해피 눈웃음(^^)' },
      { idx: 2, label: '도도 캣츠아이' },
      { idx: 3, label: '하트 윙크눈(😉)' },
      { idx: 4, label: '반짝 황금별눈(🤩)' }
    ]
  },
  {
    key: 'nose',
    stepNum: 4,
    title: '코 모양 · 포인트',
    icon: '👃',
    options: [
      { idx: 0, label: '귀여운 세모코' },
      { idx: 1, label: '입체 동글단추코' },
      { idx: 2, label: '핑크 고양이수염코' },
      { idx: 3, label: '장난 X자 반창고코' },
      { idx: 4, label: '순정 오똑광채코' }
    ]
  },
  {
    key: 'mouth',
    stepNum: 5,
    title: '입 모양 · 표정',
    icon: '👄',
    options: [
      { idx: 0, label: '덧니 야옹입(:3)' },
      { idx: 1, label: '과즙 활짝웃음(:D)' },
      { idx: 2, label: '장난 메롱입(😋)' },
      { idx: 3, label: '딸기 풍선껌(🫧)' },
      { idx: 4, label: '당당 씨익미소(😏)' }
    ]
  },
  {
    key: 'outfit',
    stepNum: 6,
    title: '의상 · 유니폼',
    icon: '🎽',
    colorKey: 'shirtColor',
    colorLabel: '🎨 의상 · 유니폼 컬러 (5색)',
    palette: ACNH_SHIRT_PALETTE,
    options: [
      { idx: 0, label: '🎽 클래식 V넥 체육복' },
      { idx: 1, label: '🏀 에이스 농구·스포츠 저지' },
      { idx: 2, label: '🧥 학급 야구점퍼 (바시티 자켓)' },
      { idx: 3, label: '🎾 프레피 테니스 카라티 & 니트조끼' },
      { idx: 4, label: '👚 스트릿 후드 집업 & 트랙탑' }
    ]
  },
  {
    key: 'acc',
    stepNum: 7,
    title: '모자 · 머리소품',
    icon: '🎀',
    colorKey: 'shirtColor',
    colorLabel: '🎨 배경 · 유니폼 컬러 (5색)',
    palette: ACNH_SHIRT_PALETTE,
    options: [
      { idx: 0, label: '🧢 스포티 캡모자 & 별핀' },
      { idx: 1, label: '👑 왕관 · 날개리본 & 금메달' },
      { idx: 2, label: '🎧 고양이귀 헤드셋' },
      { idx: 3, label: '👓 금테안경 · 마법별핀' },
      { idx: 4, label: '🌸 봄날 요정 벚꽃화관' }
    ]
  }
];
// 게임 캐릭터 만들기처럼: 얼굴형만 있는 상태에서 시작해 눈 → 코 → 입 → 머리 → 의상 → 소품 순서로 하나씩 얹는다.
AVATAR_STEPS_META.push({
  key: 'species',
  stepNum: 0,
  title: '종족',
  icon: '🐾',
  options: AVATAR_SPECIES.map((label, idx) => ({ idx, label: `${AVATAR_SPECIES_ICON[idx]} ${label}` }))
});
const AVATAR_STEP_ORDER = ['species', 'face', 'eyes', 'nose', 'mouth', 'hair', 'outfit', 'acc'];

// 종족이 동물이면 얼굴형·머리 단계의 이름과 선택지를 동물용으로 바꾼다.
function getAvatarStepsFor(parts) {
  const sp = Math.max(0, Math.min(5, Math.floor(Number(parts && parts.species)) || 0));
  if (!sp) return AVATAR_STEPS_META;
  return AVATAR_STEPS_META.map((m) => {
    if (m.key === 'face') {
      return { ...m, title: '털 색', icon: '🐾', palette: null, colorKey: null,
        options: ANIMAL_FUR.map((c, idx) => ({ idx, label: c.label })) };
    }
    if (m.key === 'nose') {
      return { ...m, title: '코', options: ANIMAL_NOSE_LABELS.map((label, idx) => ({ idx, label })) };
    }
    if (m.key === 'hair') {
      return { ...m, title: '무늬 · 귀 장식', icon: '🎀', palette: null, colorKey: null,
        options: ANIMAL_DECOR_LABELS.map((label, idx) => ({ idx, label })) };
    }
    return m;
  });
}
AVATAR_STEPS_META.sort((a, b) => AVATAR_STEP_ORDER.indexOf(a.key) - AVATAR_STEP_ORDER.indexOf(b.key));
AVATAR_STEPS_META.forEach((m, i) => {
  m.stepNum = i + 1;
});
const AVATAR_STEPS = AVATAR_STEPS_META;

function getDefaultAvatarParts(seed = 1) {
  const s = Math.abs(Number(seed) || 1);
  return {
    species: 0,
    face: s % 5,
    hair: (s * 2 + 1) % 5,
    eyes: (s + 2) % 5,
    nose: s % 5,
    mouth: (s * 3) % 5,
    outfit: s % 5,
    acc: (s + 1) % 5,
    skinColor: s % 3,
    hairColor: (s * 3) % ACNH_HAIR_PALETTE.length,
    eyeColor: s % ACNH_EYE_PALETTE.length,
    shirtColor: s % ACNH_SHIRT_PALETTE.length
  };
}

/**
 * 선택지 간 개성이 확연히 드러나는 고퀄리티 캐릭터 아바타 SVG 빌더 (7단계 × 5종)
 */
function buildAvatarSvgFromParts(parts = {}, opts = {}) {
  // opts.stage: 만드는 중일 때 AVATAR_STEP_ORDER 기준 이 단계까지만 그린다(없으면 완성 캐릭터 전체)
  const stage = typeof opts.stage === 'number' ? opts.stage : 99;
  const show = (key) => stage >= AVATAR_STEP_ORDER.indexOf(key);
  const f = Number(parts.face ?? 0) % 5;
  const h = Number(parts.hair ?? 0) % 5;
  const e = Number(parts.eyes ?? 0) % 5;
  const n = Number(parts.nose ?? 0) % 5;
  const m = Number(parts.mouth ?? 0) % 5;
  const o = Number(parts.outfit ?? 0) % 5;
  const a = Number(parts.acc ?? 0) % 5;

  const sp = Math.max(0, Math.min(5, Math.floor(Number(parts.species)) || 0));
  const fur = ANIMAL_FUR[f % ANIMAL_FUR.length];
  const skin = sp > 0 ? fur : ACNH_SKIN_PALETTE[Number(parts.skinColor ?? 0) % ACNH_SKIN_PALETTE.length];
  const hair = ACNH_HAIR_PALETTE[Number(parts.hairColor ?? 0) % ACNH_HAIR_PALETTE.length];
  const eye = ACNH_EYE_PALETTE[Number(parts.eyeColor ?? 0) % ACNH_EYE_PALETTE.length];
  const theme = ACNH_SHIRT_PALETTE[Number(parts.shirtColor ?? 0) % ACNH_SHIRT_PALETTE.length];

  // -------------------------------------------------------------------------
  // 1) 얼굴형 & 볼 메이크업 (5종: 각기 다른 윤곽과 강렬한 치크 개성)
  // -------------------------------------------------------------------------
  let faceShapeSvg = '';
  let cheekDetailSvg = '';

  if (f === 0) {
    // ① 둥근 기본볼 (둥글고 통통한 볼 + 소프트 피치 블러셔)
    faceShapeSvg = `<path d="M24,62 C22,34 98,34 96,62 C98,84 82,94 60,94 C38,94 22,84 24,62 Z" fill="url(#skinGrad)" stroke="${skin.shadow}" stroke-width="2"/>`;
    cheekDetailSvg = `
      <ellipse cx="36" cy="71" rx="8.5" ry="5" fill="#ff6b8b" opacity="0.5"/>
      <ellipse cx="84" cy="71" rx="8.5" ry="5" fill="#ff6b8b" opacity="0.5"/>
      <ellipse cx="34" cy="69" rx="2.5" ry="1.2" fill="#ffffff" opacity="0.65"/>
      <ellipse cx="82" cy="69" rx="2.5" ry="1.2" fill="#ffffff" opacity="0.65"/>
    `;
  } else if (f === 1) {
    // ② 러블리 하트볼 (통통한 사과볼 + 양 볼에 선명한 입체 핑크 하트 페인팅)
    faceShapeSvg = `<circle cx="60" cy="63" r="32" fill="url(#skinGrad)" stroke="${skin.shadow}" stroke-width="2"/>`;
    cheekDetailSvg = `
      <ellipse cx="36" cy="71" rx="9" ry="5.5" fill="#ff8fab" opacity="0.55"/>
      <ellipse cx="84" cy="71" rx="9" ry="5.5" fill="#ff8fab" opacity="0.55"/>
      <path d="M36,73 C36,73 30,69 30,66 C30,64 32,63 34,64.5 C35,65.5 36,66.5 36,66.5 C36,66.5 37,65.5 38,64.5 C40,63 42,64 42,66 C42,69 36,73 36,73 Z" fill="#ff2a6d" stroke="#ffffff" stroke-width="0.8"/>
      <path d="M84,73 C84,73 78,69 78,66 C78,64 80,63 82,64.5 C83,65.5 84,66.5 84,66.5 C84,66.5 85,65.5 86,64.5 C88,63 90,64 90,66 C90,69 84,73 84,73 Z" fill="#ff2a6d" stroke="#ffffff" stroke-width="0.8"/>
    `;
  } else if (f === 2) {
    // ③ 주근깨 & 별 반창고 소녀형 (개성 만점 스포티 볼 + 파스텔 반창고)
    faceShapeSvg = `<path d="M26,61 C26,35 94,35 94,61 C94,83 79,94 60,94 C41,94 26,83 26,61 Z" fill="url(#skinGrad)" stroke="${skin.shadow}" stroke-width="2"/>`;
    cheekDetailSvg = `
      <ellipse cx="37" cy="71" rx="8" ry="4.5" fill="#ff758f" opacity="0.5"/>
      <ellipse cx="83" cy="71" rx="8" ry="4.5" fill="#ff758f" opacity="0.5"/>
      <circle cx="33" cy="70" r="1.4" fill="#b5654d"/><circle cx="37" cy="73" r="1.4" fill="#b5654d"/><circle cx="41" cy="70" r="1.4" fill="#b5654d"/>
      <circle cx="79" cy="70" r="1.4" fill="#b5654d"/><circle cx="83" cy="73" r="1.4" fill="#b5654d"/><circle cx="87" cy="70" r="1.4" fill="#b5654d"/>
      <g transform="translate(79, 75) rotate(-18)">
        <rect x="-8" y="-3.5" width="16" height="7" rx="3" fill="#ffccd5" stroke="#e05780" stroke-width="1.2"/>
        <text x="0" y="2.5" font-size="6.5" text-anchor="middle">⭐</text>
      </g>
    `;
  } else if (f === 3) {
    // ④ 시크 브이라인 & 눈물점 (갸름한 여신 턱선 + 로즈 쉐딩 + 눈 밑 매력점)
    faceShapeSvg = `<path d="M28,57 C28,34 92,34 92,57 C91,77 74,92 60,94 C46,92 29,77 28,57 Z" fill="url(#skinGrad)" stroke="${skin.shadow}" stroke-width="2"/>`;
    cheekDetailSvg = `
      <ellipse cx="38" cy="69" rx="7" ry="3.5" transform="rotate(-15 38 69)" fill="#e56b6f" opacity="0.5"/>
      <ellipse cx="82" cy="69" rx="7" ry="3.5" transform="rotate(15 82 69)" fill="#e56b6f" opacity="0.5"/>
      <circle cx="80" cy="68.5" r="1.6" fill="#2b2d42"/>
    `;
  } else {
    // ⑤ 만화풍 사선 홍조 & 반짝이 (수줍은 순정만화 여주인공 블러셔)
    faceShapeSvg = `<rect x="27" y="35" width="66" height="59" rx="28" fill="url(#skinGrad)" stroke="${skin.shadow}" stroke-width="2"/>`;
    cheekDetailSvg = `
      <ellipse cx="60" cy="70" rx="28" ry="6" fill="#ff4d6d" opacity="0.32"/>
      <g stroke="#e63946" stroke-width="1.6" stroke-linecap="round" opacity="0.75">
        <line x1="32" y1="69" x2="29" y2="74"/><line x1="36" y1="69" x2="33" y2="74"/><line x1="40" y1="69" x2="37" y2="74"/>
        <line x1="82" y1="69" x2="79" y2="74"/><line x1="86" y1="69" x2="83" y2="74"/><line x1="90" y1="69" x2="87" y2="74"/>
      </g>
      <text x="20" y="46" font-size="12">✨</text>
      <text x="92" y="46" font-size="12">✨</text>
    `;
  }

  // 입체 양쪽 귀
  let earsSvg = `
    <circle cx="23" cy="64" r="8.5" fill="${skin.base}" stroke="${skin.shadow}" stroke-width="2"/>
    <circle cx="23" cy="64" r="4" fill="#f4978e" opacity="0.6"/>
    <circle cx="97" cy="64" r="8.5" fill="${skin.base}" stroke="${skin.shadow}" stroke-width="2"/>
    <circle cx="97" cy="64" r="4" fill="#f4978e" opacity="0.6"/>
  `;

  // -------------------------------------------------------------------------
  // 2) 헤어스타일 (5종: 외곽 실루엣과 머리 묶음이 완전히 달라 한눈에 구별됨)
  // -------------------------------------------------------------------------
  let backHairSvg = '';
  let frontHairSvg = '';

  if (h === 0) {
    // ① 똑딱핀 보브 단발 (턱선에서 안으로 동그랗게 말리는 단발 + 귀여운 컬러 똑딱핀 2개)
    backHairSvg = `
      <path d="M17,55 C10,80 20,97 35,96 L85,96 C100,97 110,80 103,55 C100,25 20,25 17,55 Z" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2.2"/>
    `;
    frontHairSvg = `
      <path d="M22,54 C22,22 98,22 98,54 C88,41 76,50 60,41 C44,50 32,41 22,54 Z" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2"/>
      <path d="M35,34 Q60,25 85,34" fill="none" stroke="${hair.highlight}" stroke-width="4" stroke-linecap="round" opacity="0.75"/>
      <rect x="27" y="42" width="11" height="4" rx="2" transform="rotate(-18 27 42)" fill="#ffbe0b" stroke="#78350f" stroke-width="1"/>
      <rect x="29" y="47" width="11" height="4" rx="2" transform="rotate(-12 29 47)" fill="#ff4d6d" stroke="#800f2f" stroke-width="1"/>
    `;
  } else if (h === 1) {
    // ② 아이돌 리본 양갈래 트윈테일 (양옆으로 풍성하게 뻗어 내리는 긴 양갈래 + 핑크 리본 묶음)
    backHairSvg = `
      <path d="M24,42 C4,42 2,82 12,110 C18,114 26,108 26,90 Z" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2.2"/>
      <path d="M96,42 C116,42 118,82 108,110 C102,114 94,108 94,90 Z" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2.2"/>
      <circle cx="60" cy="50" r="38" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2"/>
    `;
    frontHairSvg = `
      <path d="M23,54 C24,22 96,22 97,54 C85,46 75,36 60,47 C45,36 35,46 23,54 Z" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2"/>
      <path d="M36,33 Q60,25 84,33" fill="none" stroke="${hair.highlight}" stroke-width="3.8" stroke-linecap="round" opacity="0.75"/>
      <path d="M18,43 L10,37 L12,47 Z M18,43 L25,37 L23,47 Z" fill="#ff4d6d" stroke="#800f2f" stroke-width="1.2"/>
      <circle cx="18" cy="42" r="3.5" fill="#fff0f3" stroke="#800f2f" stroke-width="1.2"/>
      <path d="M102,43 L95,37 L97,47 Z M102,43 L110,37 L108,47 Z" fill="#ff4d6d" stroke="#800f2f" stroke-width="1.2"/>
      <circle cx="102" cy="42" r="3.5" fill="#fff0f3" stroke="#800f2f" stroke-width="1.2"/>
    `;
  } else if (h === 2) {
    // ③ 뿌까 쌍똥머리 (만두머리 2개 + 방울 장식 + 옆 애교머리)
    backHairSvg = `
      <circle cx="24" cy="25" r="16" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2.2"/>
      <circle cx="96" cy="25" r="16" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2.2"/>
      <circle cx="31" cy="34" r="5" fill="#ffbe0b" stroke="#92400e" stroke-width="1.2"/>
      <circle cx="25" cy="37" r="4.5" fill="#ff4d6d" stroke="#800f2f" stroke-width="1.2"/>
      <circle cx="89" cy="34" r="5" fill="#ffbe0b" stroke="#92400e" stroke-width="1.2"/>
      <circle cx="95" cy="37" r="4.5" fill="#ff4d6d" stroke="#800f2f" stroke-width="1.2"/>
      <circle cx="60" cy="52" r="37" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2"/>
    `;
    frontHairSvg = `
      <path d="M23,52 C25,23 95,23 97,52 L94,74 C90,70 89,58 89,50 L31,50 C31,58 30,70 26,74 Z" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2"/>
      <path d="M35,34 Q60,27 85,34" fill="none" stroke="${hair.highlight}" stroke-width="3.8" stroke-linecap="round" opacity="0.75"/>
      <circle cx="20" cy="20" r="4" fill="${hair.highlight}" opacity="0.55"/>
      <circle cx="92" cy="20" r="4" fill="${hair.highlight}" opacity="0.55"/>
    `;
  } else if (h === 3) {
    // ④ 여신 롱 웨이브 & 땋은 머리 (어깨 아래까지 풍성한 물결 웨이브)
    backHairSvg = `
      <path d="M16,48 C6,66 18,80 10,96 C6,106 16,118 28,118 L92,118 C104,118 114,106 110,96 C102,80 114,66 104,48 C98,22 22,22 16,48 Z" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2.2"/>
    `;
    frontHairSvg = `
      <path d="M22,56 C22,21 98,21 98,56 C90,46 74,38 60,34 C46,38 30,46 22,56 Z" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2"/>
      <path d="M34,35 Q48,28 58,32 M62,32 Q72,28 86,35" fill="none" stroke="${hair.highlight}" stroke-width="3.5" stroke-linecap="round" opacity="0.75"/>
      <circle cx="88" cy="46" r="3.5" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>
    `;
  } else {
    // ⑤ 스포티 하이 포니테일 & 더듬이 잔머리 (높게 솟은 말총머리 + 새싹 바보털)
    backHairSvg = `
      <path d="M60,16 C88,4 114,30 104,62 C98,48 86,36 68,30 Z" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2.2"/>
      <circle cx="60" cy="16" r="14" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2.2"/>
      <rect x="49" y="21" width="22" height="7" rx="3.5" fill="#38b000" stroke="#004b23" stroke-width="1.4"/>
      <circle cx="60" cy="52" r="37" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2"/>
    `;
    frontHairSvg = `
      <path d="M24,53 C25,23 95,23 96,53 L86,43 L75,52 L63,41 L52,52 L40,43 L24,53 Z" fill="url(#hairGrad)" stroke="${hair.sub}" stroke-width="2"/>
      <path d="M60,20 Q54,4 68,6" fill="none" stroke="${hair.main}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M36,34 Q60,27 84,34" fill="none" stroke="${hair.highlight}" stroke-width="3.5" stroke-linecap="round" opacity="0.75"/>
    `;
  }

  // -------------------------------------------------------------------------
  // 3) 눈 모양 & 눈썹 세트 (5종: 표정과 눈매가 완전히 다름)
  // -------------------------------------------------------------------------
  let eyesSvg = '';
  if (e === 0) {
    // ① 초롱 물방울 보석눈
    eyesSvg = `
      <path d="M36,49 Q43,45 50,48" fill="none" stroke="${hair.sub}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M70,48 Q77,45 84,49" fill="none" stroke="${hair.sub}" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="43" cy="60" rx="6.8" ry="7.8" fill="${eye.sub}"/>
      <ellipse cx="43" cy="61" rx="5.6" ry="6.4" fill="${eye.main}"/>
      <ellipse cx="43" cy="63.5" rx="4.2" ry="3.4" fill="${eye.light}"/>
      <circle cx="40.5" cy="57" r="2.7" fill="#ffffff"/>
      <circle cx="45.8" cy="63.5" r="1.4" fill="#ffffff"/>

      <ellipse cx="77" cy="60" rx="6.8" ry="7.8" fill="${eye.sub}"/>
      <ellipse cx="77" cy="61" rx="5.6" ry="6.4" fill="${eye.main}"/>
      <ellipse cx="77" cy="63.5" rx="4.2" ry="3.4" fill="${eye.light}"/>
      <circle cx="74.5" cy="57" r="2.7" fill="#ffffff"/>
      <circle cx="79.8" cy="63.5" r="1.4" fill="#ffffff"/>
    `;
  } else if (e === 1) {
    // ② 해피 눈웃음 (^^ 밝게 휘어진 아치 눈 + 핑크 애교살)
    eyesSvg = `
      <path d="M36,48 Q43,44 50,48" fill="none" stroke="${hair.sub}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M70,48 Q77,44 84,48" fill="none" stroke="${hair.sub}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M35,61 C38,51 48,51 51,61" fill="none" stroke="${eye.sub}" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M69,61 C72,51 82,51 85,61" fill="none" stroke="${eye.sub}" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M34,58 L31,55 M86,58 L89,55" stroke="${eye.sub}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M37,64 Q43,67 49,64" fill="none" stroke="#ff758f" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>
      <path d="M71,64 Q77,67 83,64" fill="none" stroke="#ff758f" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>
    `;
  } else if (e === 2) {
    // ③ 도도 캣츠아이 (화려한 속눈썹 3가닥 + 올라간 눈꼬리)
    eyesSvg = `
      <path d="M35,49 L50,47" fill="none" stroke="${hair.sub}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M85,49 L70,47" fill="none" stroke="${hair.sub}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M35,57 L31,53 M38,54 L35,50 M42,53 L41,49" stroke="${eye.sub}" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M85,57 L89,53 M82,54 L85,50 M78,53 L79,49" stroke="${eye.sub}" stroke-width="2.3" stroke-linecap="round"/>
      <ellipse cx="43" cy="60" rx="6.8" ry="5.5" transform="rotate(-6 43 60)" fill="${eye.main}" stroke="${eye.sub}" stroke-width="2"/>
      <ellipse cx="77" cy="60" rx="6.8" ry="5.5" transform="rotate(6 77 60)" fill="${eye.main}" stroke="${eye.sub}" stroke-width="2"/>
      <ellipse cx="43" cy="60" rx="2.2" ry="4.2" fill="${eye.sub}"/>
      <ellipse cx="77" cy="60" rx="2.2" ry="4.2" fill="${eye.sub}"/>
      <circle cx="40.5" cy="57.8" r="2.2" fill="#ffffff"/>
      <circle cx="74.5" cy="57.8" r="2.2" fill="#ffffff"/>
    `;
  } else if (e === 3) {
    // ④ 아이돌 하트 윙크눈 (한쪽 눈은 핑크 하트 동공, 반대쪽은 상큼 윙크 + 별빛)
    eyesSvg = `
      <path d="M35,47 Q43,43 50,47" fill="none" stroke="${hair.sub}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M70,49 Q77,46 84,50" fill="none" stroke="${hair.sub}" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="43" cy="60" rx="6.8" ry="7.6" fill="${eye.main}" stroke="${eye.sub}" stroke-width="1.8"/>
      <path d="M43,64 C43,64 39,61 39,58.5 C39,57 40.5,56.5 41.8,57.5 C42.5,58 43,59 43,59 C43,59 43.5,58 44.2,57.5 C45.5,56.5 47,57 47,58.5 C47,61 43,64 43,64 Z" fill="#ff4d6d"/>
      <circle cx="40.5" cy="56.5" r="2.1" fill="#ffffff"/>
      <path d="M68,60 L81,55 M68,60 L82,64" fill="none" stroke="${eye.sub}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="90" y="59" font-size="11">✨</text>
    `;
  } else {
    // ⑤ 반짝 황금별 눈 (만화풍 큼직한 십자 황금별이 빛나는 눈)
    eyesSvg = `
      <path d="M35,47 Q43,43 50,47" fill="none" stroke="${hair.sub}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M70,47 Q77,43 85,47" fill="none" stroke="${hair.sub}" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="43" cy="60" r="7.4" fill="${eye.sub}"/>
      <circle cx="43" cy="60" r="6.2" fill="${eye.main}"/>
      <circle cx="77" cy="60" r="7.4" fill="${eye.sub}"/>
      <circle cx="77" cy="60" r="6.2" fill="${eye.main}"/>
      <polygon points="43,53.5 44.8,58.2 49.5,60 44.8,61.8 43,66.5 41.2,61.8 36.5,60 41.2,58.2" fill="#fde047"/>
      <polygon points="77,53.5 78.8,58.2 83.5,60 78.8,61.8 77,66.5 75.2,61.8 70.5,60 75.2,58.2" fill="#fde047"/>
      <circle cx="39.5" cy="56.5" r="1.6" fill="#ffffff"/>
      <circle cx="73.5" cy="56.5" r="1.6" fill="#ffffff"/>
    `;
  }

  // -------------------------------------------------------------------------
  // 4) 코 & 얼굴 포인트 (5종: 세모코 / 단추코 / 고양이수염코 / X자 반창고코 / 순정코)
  // -------------------------------------------------------------------------
  let noseSvg = '';
  if (n === 0) {
    // ① 귀여운 빨간 입체 세모코
    noseSvg = `
      <path d="M60,60.5 L54.5,68 Q60,70 65.5,68 Z" fill="#e63946" stroke="#9b2226" stroke-width="1.2"/>
      <ellipse cx="58.8" cy="65" rx="1.6" ry="0.9" fill="#ffffff" opacity="0.65"/>
    `;
  } else if (n === 1) {
    // ② 입체 동글 주황 단추코
    noseSvg = `
      <ellipse cx="60" cy="66" rx="5.2" ry="3.6" fill="#f77f00" stroke="#b54708" stroke-width="1.2"/>
      <ellipse cx="58.5" cy="64.8" rx="1.8" ry="0.9" fill="#ffffff" opacity="0.75"/>
    `;
  } else if (n === 2) {
    // ③ 핑크 고양이코 + 양볼 고양이 수염
    noseSvg = `
      <polygon points="56.5,64.5 63.5,64.5 60,68.5" fill="#ff4d6d" stroke="#800f2f" stroke-width="1.1"/>
      <g stroke="#5c4738" stroke-width="1.5" stroke-linecap="round" opacity="0.75">
        <line x1="27" y1="67" x2="34" y2="68"/><line x1="27" y1="71" x2="34" y2="71"/>
        <line x1="93" y1="67" x2="86" y2="68"/><line x1="93" y1="71" x2="86" y2="71"/>
      </g>
    `;
  } else if (n === 3) {
    // ④ 장난꾸러기 X자 반창고 코
    noseSvg = `
      <rect x="51" y="62.5" width="18" height="7" rx="3" fill="#fffdf7" stroke="#b08968" stroke-width="1.4"/>
      <path d="M58,64 L62,68 M62,64 L58,68" stroke="#e63946" stroke-width="1.5" stroke-linecap="round"/>
    `;
  } else {
    // ⑤ 순정만화 오똑 광채 코
    noseSvg = `
      <path d="M60,60 L57.5,66.5 L61.5,67.5" fill="none" stroke="#c07a55" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="59.2" cy="65.5" r="1.3" fill="#ffffff" opacity="0.85"/>
    `;
  }

  // -------------------------------------------------------------------------
  // 5) 입 모양 & 표정 (5종: 덧니 야옹입 / 해피 웃음 / 메롱 입 / 풍선껌 / 씨익 미소)
  // -------------------------------------------------------------------------
  let mouthSvg = '';
  if (m === 0) {
    // ① 덧니 야옹입 (:3 + 귀여운 하얀 송곳니 덧니)
    mouthSvg = `
      <path d="M51,74.5 Q55.5,79.5 60,74.5 Q64.5,79.5 69,74.5" fill="none" stroke="#590d22" stroke-width="2.8" stroke-linecap="round"/>
      <polygon points="63.5,76.5 66.5,76.5 65,81" fill="#ffffff" stroke="#590d22" stroke-width="1.1"/>
    `;
  } else if (m === 1) {
    // ② 과즙 활짝 웃음 (:D + 하얀 치아 + 하트 혀)
    mouthSvg = `
      <path d="M49,72.5 Q60,87 71,72.5 Z" fill="#9b2226" stroke="#590d22" stroke-width="2" stroke-linejoin="round"/>
      <path d="M51,73.2 L69,73.2 L68,76 L52,76 Z" fill="#ffffff"/>
      <path d="M54,79 Q60,84 66,79 Q63,76 60,78 Q57,76 54,79 Z" fill="#ff758f"/>
    `;
  } else if (m === 2) {
    // ③ 장난꾸러기 메롱 입 (😋 혀를 옆으로 쏙 내민 표정)
    mouthSvg = `
      <path d="M51,74 Q60,79 69,73" fill="none" stroke="#590d22" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M59,75.5 C59,83 68,83 67,74.5 Z" fill="#ff4d6d" stroke="#590d22" stroke-width="1.6"/>
      <line x1="63" y1="75.5" x2="63" y2="79.5" stroke="#c9184a" stroke-width="1.3" stroke-linecap="round"/>
    `;
  } else if (m === 3) {
    // ④ 딸기맛 풍선껌 후~ 입 (🫧 큼직한 핑크 풍선껌)
    mouthSvg = `
      <circle cx="60" cy="75" r="2.5" fill="#590d22"/>
      <circle cx="67" cy="78" r="9.5" fill="#ff85a2" fill-opacity="0.88" stroke="#e05780" stroke-width="1.8"/>
      <ellipse cx="64" cy="74.5" rx="3" ry="1.6" transform="rotate(-25 64 74.5)" fill="#ffffff" opacity="0.85"/>
    `;
  } else {
    // ⑤ 당당 씨익 스포티 미소 (😏 한쪽 입꼬리가 올라간 미소 + 치아 반짝)
    mouthSvg = `
      <path d="M50,75.5 Q61,78 70,71 L68,77.5 Q59,79.5 50,75.5 Z" fill="#ffffff" stroke="#590d22" stroke-width="2" stroke-linejoin="round"/>
    `;
  }

  // -------------------------------------------------------------------------
  // 6) 의상 · 유니폼 (5종: 각기 실루엣과 디테일이 확연히 다른 고퀄리티 스포츠/스쿨룩)
  // -------------------------------------------------------------------------
  const neckSvg = `<rect x="52" y="88" width="16" height="12" rx="4" fill="${skin.mid}" stroke="${skin.shadow}" stroke-width="1.6"/>`;
  let outfitSvg = '';

  if (o === 0) {
    // ① 🎽 클래식 V넥 체육복 (스포티한 흰색/네이비 더블 리브 V넥 칼라 + 어깨 트랙 라인 2줄 + 가슴 학교 엠블럼 배지)
    outfitSvg = `
      ${neckSvg}
      <path d="M18,120 C21,92 99,92 102,120 Z" fill="${theme.shirt}" stroke="#1e293b" stroke-width="2.2"/>
      <!-- 양쪽 어깨 스포티 트랙 라인 2줄 -->
      <path d="M24,119 C26,102 35,96 44,95" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      <path d="M29,119 C31,105 38,99 45,98" fill="none" stroke="${theme.accent}" stroke-width="2" stroke-linecap="round"/>
      <path d="M96,119 C94,102 85,96 76,95" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      <path d="M91,119 C89,105 82,99 75,98" fill="none" stroke="${theme.accent}" stroke-width="2" stroke-linecap="round"/>
      <!-- 더블 리브 V넥 칼라 -->
      <polygon points="44,93 60,111 76,93 70,93 60,104 50,93" fill="#ffffff" stroke="#1e293b" stroke-width="1.8" stroke-linejoin="round"/>
      <polyline points="47,94 60,108 73,94" fill="none" stroke="#1e293b" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- 가슴 학교 엠블럼 방패 배지 -->
      <path d="M72,105 L80,105 L80,112 C80,115.5 76,117.5 76,117.5 C76,117.5 72,115.5 72,112 Z" fill="${theme.accent}" stroke="#1e293b" stroke-width="1.4"/>
      <circle cx="76" cy="110.5" r="1.8" fill="#ffffff"/>
    `;
  } else if (o === 1) {
    // ② 🏀 에이스 농구·스포츠 저지 (활동적인 슬리브리스 농구 유니폼 + 굵은 배색 파이핑 + 가슴 등번호 '07' 프린팅)
    outfitSvg = `
      ${neckSvg}
      <!-- 맨팔 어깨 라인 -->
      <path d="M19,120 C22,94 98,94 101,120 Z" fill="url(#skinGrad)" stroke="${skin.shadow}" stroke-width="2"/>
      <!-- 슬리브리스 농구 저지 본체 -->
      <path d="M31,120 L36,94 L47,94 Q60,106 73,94 L84,94 L89,120 Z" fill="${theme.shirt}" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- 암홀 & 넥라인 굵은 배색 파이핑 -->
      <path d="M47,94 Q60,106 73,94" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M47,94 Q60,106 73,94" fill="none" stroke="${theme.accent}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M31,120 L36,94 M89,120 L84,94" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
      <!-- 에이스 등번호 07 프린팅 -->
      <text x="60" y="117" font-family="Impact, Pretendard, sans-serif" font-size="13" font-weight="900" fill="#ffffff" stroke="#0f172a" stroke-width="2.4" paint-order="stroke" text-anchor="middle" letter-spacing="0.5">07</text>
      <text x="60" y="117" font-family="Impact, Pretendard, sans-serif" font-size="13" font-weight="900" fill="${theme.accent}" text-anchor="middle" letter-spacing="0.5">07</text>
    `;
  } else if (o === 2) {
    // ③ 🧥 학급 야구점퍼 (바시티 자켓: 배색 소매 + 화이트 스냅 단추 + 줄무늬 시보리 칼라 + 가슴 이니셜 'P' 패치)
    outfitSvg = `
      ${neckSvg}
      <!-- 몸판 -->
      <path d="M18,120 C20,92 100,92 102,120 Z" fill="${theme.shirt}" stroke="#1e293b" stroke-width="2.2"/>
      <!-- 아이보리 화이트 배색 래글런 소매 -->
      <path d="M18,120 C20,97 31,93 43,94 L36,120 Z" fill="#fffdf7" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
      <path d="M102,120 C100,97 89,93 77,94 L84,120 Z" fill="#fffdf7" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
      <!-- 줄무늬 시보리 야구점퍼 칼라 -->
      <path d="M43,93 Q60,105 77,93 Q72,101 60,102 Q48,101 43,93 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.6"/>
      <path d="M46,95 Q60,103 74,95" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>
      <!-- 중앙 여밈선 & 화이트 스냅 단추 3개 -->
      <line x1="60" y1="101" x2="60" y2="120" stroke="#1e293b" stroke-width="2"/>
      <circle cx="60" cy="105" r="2.1" fill="#ffffff" stroke="#1e293b" stroke-width="1.2"/>
      <circle cx="60" cy="111.5" r="2.1" fill="#ffffff" stroke="#1e293b" stroke-width="1.2"/>
      <circle cx="60" cy="118" r="2.1" fill="#ffffff" stroke="#1e293b" stroke-width="1.2"/>
      <!-- 가슴 'P' 부클 패치 -->
      <circle cx="73" cy="110" r="6.5" fill="#ffffff" stroke="#1e293b" stroke-width="1.5"/>
      <text x="73" y="114" font-family="Arial Black, Pretendard, sans-serif" font-size="10.5" font-weight="900" fill="${theme.shirt}" text-anchor="middle">P</text>
    `;
  } else if (o === 3) {
    // ④ 🎾 프레피 테니스 카라티 & 니트조끼 (단정한 피케 폴로 셔츠 칼라 + 아가일/크림 브이넥 니트 베스트 레이어드룩)
    outfitSvg = `
      ${neckSvg}
      <!-- 반팔 피케 셔츠 소매 + 크림 니트 베스트 몸판 -->
      <path d="M18,120 C21,93 99,93 102,120 Z" fill="#ffffff" stroke="#1e293b" stroke-width="2.2"/>
      <path d="M31,120 L36,94 L46,94 L60,109 L74,94 L84,94 L89,120 Z" fill="#fefae0" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
      <!-- 아가일 다이아몬드 니트 패턴 -->
      <polygon points="48,113 53,108 58,113 53,118" fill="${theme.shirt}" opacity="0.85"/>
      <polygon points="62,113 67,108 72,113 67,118" fill="${theme.accent}" opacity="0.9"/>
      <line x1="45" y1="110" x2="75" y2="116" stroke="${theme.shirt}" stroke-width="1" stroke-dasharray="2,2"/>
      <!-- 브이넥 시보리 배색 라인 -->
      <polyline points="45,94 60,110 75,94" fill="none" stroke="${theme.shirt}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="45,94 60,110 75,94" fill="none" stroke="${theme.accent}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- 피케 셔츠 단정한 접이식 카라 + 미니 리본타이 -->
      <polygon points="46,92 59,101 51,105 41,96" fill="#ffffff" stroke="#1e293b" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="74,92 61,101 69,105 79,96" fill="#ffffff" stroke="#1e293b" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M60,101 L54,98 L55,104 Z M60,101 L66,98 L65,104 Z" fill="#e63946" stroke="#800f2f" stroke-width="1"/>
      <circle cx="60" cy="101" r="2" fill="#ffbe0b" stroke="#800f2f" stroke-width="1"/>
    `;
  } else {
    // ⑤ 👚 스트릿 후드 집업 & 트랙탑 (목 주변 볼륨감 있는 후드 칼라 + 귀여운 화이트 후드 스트링 끈 + 중앙 지퍼 디테일)
    outfitSvg = `
      ${neckSvg}
      <!-- 후드 집업 몸판 -->
      <path d="M17,120 C19,93 101,93 103,120 Z" fill="${theme.shirt}" stroke="#1e293b" stroke-width="2.2"/>
      <!-- 목 주변 볼륨감 있는 입체 후드 칼라 -->
      <path d="M32,96 C34,88 45,89 52,96 L68,96 C75,89 86,88 88,96 C84,104 72,105 60,105 C48,105 36,104 32,96 Z" fill="${theme.shirt}" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
      <path d="M44,95 Q60,103 76,95" fill="#1e293b" opacity="0.22"/>
      <!-- 중앙 집업 지퍼 라인 & 슬라이더 -->
      <line x1="60" y1="99" x2="60" y2="120" stroke="#e2e8f0" stroke-width="2.6"/>
      <line x1="60" y1="99" x2="60" y2="120" stroke="#1e293b" stroke-width="1" stroke-dasharray="2,2"/>
      <rect x="58" y="103" width="4" height="5.5" rx="1.5" fill="#facc15" stroke="#1e293b" stroke-width="1.1"/>
      <!-- 귀여운 화이트 후드 스트링(끈) & 팁 -->
      <path d="M51,100 Q48,108 51,115" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M69,100 Q72,108 69,115" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="51" cy="115.5" r="2.3" fill="${theme.accent}" stroke="#1e293b" stroke-width="1.1"/>
      <circle cx="69" cy="115.5" r="2.3" fill="${theme.accent}" stroke="#1e293b" stroke-width="1.1"/>
    `;
  }

  // -------------------------------------------------------------------------
  // 7) 모자 · 머리소품 (5종: 🧢 스포티 캡모자 & 별핀 / 왕관·날개리본&금메달 / 고양이귀 헤드셋 / 안경·별핀 / 벚꽃화관)
  // -------------------------------------------------------------------------
  let accSvg = '';
  let neckAccSvg = '';
  if (a === 0) {
    // ① 🧢 스포티 캡모자 & 별핀 (입체 파스텔 캡모자 크라운 + 화이트 스포츠 스트라이프 + 곡선 바이저 챙 + 양옆 반짝이는 골드/옐로우 별핀 클립)
    accSvg = `
      <!-- 스포티 캡모자 크라운 -->
      <path d="M27,36 C27,12 93,12 93,36 Z" fill="${theme.shirt}" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- 화이트 스포츠 스트라이프 2줄 & 탑 버튼 -->
      <path d="M47,16 Q53,24 51,34" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" opacity="0.92"/>
      <path d="M73,16 Q67,24 69,34" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" opacity="0.92"/>
      <ellipse cx="60" cy="14.5" rx="4.5" ry="2.4" fill="#ffffff" stroke="#1e293b" stroke-width="1.6"/>
      <!-- 입체 바이저 챙 -->
      <path d="M22,35 Q60,25 98,35 C103,40 91,44 60,41 C29,44 17,40 22,35 Z" fill="${theme.accent}" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
      <path d="M30,35 Q60,28.5 90,35" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.88"/>
      <!-- 양옆 반짝이는 골드/옐로우 별핀 클립 -->
      <polygon points="27,41 29,45 33.5,45.5 30,48.5 31,53 27,50.5 23,53 24,48.5 20.5,45.5 25,45" fill="#fde047" stroke="#ca8a04" stroke-width="1.3" stroke-linejoin="round"/>
      <polygon points="93,41 95,45 99.5,45.5 96,48.5 97,53 93,50.5 89,53 90,48.5 86.5,45.5 91,45" fill="#fde047" stroke="#ca8a04" stroke-width="1.3" stroke-linejoin="round"/>
    `;
  } else if (a === 1) {
    // ② 왕관 · 날개 왕리본 & 챔피언 금메달 (의상 위에 자연스럽게 레이어링)
    accSvg = `
      <g transform="translate(60, 17)">
        <path d="M0,4 L-26,-10 C-32,0 -30,14 -22,16 Z" fill="#ff4d6d" stroke="#800f2f" stroke-width="2"/>
        <path d="M0,4 L26,-10 C32,0 30,14 22,16 Z" fill="#ff4d6d" stroke="#800f2f" stroke-width="2"/>
        <polygon points="-11,3 -7,-9 0,-2 7,-9 11,3" fill="#facc15" stroke="#854d0e" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="0" cy="4" r="5.5" fill="#ffbe0b" stroke="#800f2f" stroke-width="1.8"/>
      </g>
    `;
    neckAccSvg = `
      <path d="M49,94 L57,108 L63,108 L71,94" fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
      <circle cx="60" cy="111" r="6" fill="#facc15" stroke="#854d0e" stroke-width="1.6"/>
      <text x="60" y="113.8" font-size="7.5" text-anchor="middle">⭐</text>
    `;
  } else if (a === 2) {
    // ③ 프로게이머 네온 고양이귀 헤드셋
    accSvg = `
      <path d="M19,62 C19,12 101,12 101,62" fill="none" stroke="#f72585" stroke-width="5.5" stroke-linecap="round"/>
      <polygon points="28,29 35,12 45,22" fill="#f72585" stroke="#7209b7" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="31,26 35,16 41,22" fill="#4cc9f0"/>
      <polygon points="92,29 85,12 75,22" fill="#f72585" stroke="#7209b7" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="89,26 85,16 79,22" fill="#4cc9f0"/>
      <rect x="11" y="50" width="12" height="22" rx="6" fill="#4cc9f0" stroke="#3a0ca3" stroke-width="2"/>
      <rect x="97" y="50" width="12" height="22" rx="6" fill="#4cc9f0" stroke="#3a0ca3" stroke-width="2"/>
    `;
  } else if (a === 3) {
    // ④ 동글 금테 안경 + 마법 별 머리핀
    accSvg = `
      <circle cx="43" cy="60" r="11.5" fill="rgba(255,255,255,0.22)" stroke="#f59e0b" stroke-width="3"/>
      <circle cx="77" cy="60" r="11.5" fill="rgba(255,255,255,0.22)" stroke="#f59e0b" stroke-width="3"/>
      <path d="M54.5,60 Q60,56 65.5,60" fill="none" stroke="#f59e0b" stroke-width="3"/>
      <line x1="25" y1="57" x2="31.5" y2="59" stroke="#f59e0b" stroke-width="2.5"/>
      <line x1="95" y1="57" x2="88.5" y2="59" stroke="#f59e0b" stroke-width="2.5"/>
      <polygon points="85,22 87.5,28 94,28.5 89,32.8 90.5,39 85,35.5 79.5,39 81,32.8 76,28.5 82.5,28" fill="#fde047" stroke="#ca8a04" stroke-width="1.3"/>
    `;
  } else {
    // ⑤ 봄날 요정 벚꽃 화관 & 나비
    accSvg = `
      <path d="M26,38 Q60,24 94,38" fill="none" stroke="#52b788" stroke-width="4" stroke-linecap="round"/>
      <circle cx="35" cy="34" r="6.5" fill="#ffb3c6" stroke="#fb6f92" stroke-width="1.5"/><circle cx="35" cy="34" r="2.2" fill="#ffbe0b"/>
      <circle cx="51" cy="30" r="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/><circle cx="51" cy="30" r="2.2" fill="#ffbe0b"/>
      <circle cx="69" cy="30" r="6.5" fill="#ffb3c6" stroke="#fb6f92" stroke-width="1.5"/><circle cx="69" cy="30" r="2.2" fill="#ffbe0b"/>
      <circle cx="85" cy="34" r="6" fill="#fef08a" stroke="#eab308" stroke-width="1.5"/><circle cx="85" cy="34" r="2.2" fill="#f97316"/>
      <text x="95" y="22" font-size="14">🦋</text>
    `;
  }

  // 동물이면 얼굴·귀를 동물 것으로 바꾸고 머리 단계는 무늬·귀 장식으로 쓴다.
  if (sp > 0) {
    noseSvg = animalNoseSvg_(n);
    const an = buildAnimalParts_(sp, fur, h);
    earsSvg = an.ears;
    faceShapeSvg = an.face;
    cheekDetailSvg = an.cheeks;
    backHairSvg = '';
    frontHairSvg = an.decor;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <defs>
      <radialGradient id="skinGrad" cx="50%" cy="42%" r="58%">
        <stop offset="0%" stop-color="${skin.base}"/>
        <stop offset="72%" stop-color="${skin.mid}"/>
        <stop offset="100%" stop-color="${skin.shadow}"/>
      </radialGradient>
      <linearGradient id="hairGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="${hair.main}"/>
        <stop offset="100%" stop-color="${hair.sub}"/>
      </linearGradient>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${theme.bg}"/>
        <stop offset="100%" stop-color="${theme.bg2}"/>
      </linearGradient>
    </defs>
    <!-- 파스텔 그라데이션 배경 -->
    <rect width="120" height="120" rx="60" fill="url(#bgGrad)"/>
    <circle cx="22" cy="24" r="5" fill="#ffffff" opacity="0.5"/>
    <circle cx="98" cy="26" r="7" fill="#ffffff" opacity="0.45"/>
    <circle cx="16" cy="90" r="6" fill="#ffffff" opacity="0.45"/>
    ${show('hair') ? backHairSvg : ''}
    ${show('outfit') ? outfitSvg : ''}
    ${show('acc') ? neckAccSvg : ''}
    ${earsSvg}
    ${faceShapeSvg}
    ${cheekDetailSvg}
    ${show('eyes') ? eyesSvg : ''}
    ${show('nose') ? noseSvg : ''}
    ${show('mouth') ? mouthSvg : ''}
    ${show('hair') ? frontHairSvg : ''}
    ${show('acc') ? accSvg : ''}
  </svg>`;

  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

/**
 * ✨ 거울 캐릭터 공방 스튜디오 7단계 위저드 렌더링
 */
function renderSequentialAvatarBuilder(containerEl, studentObj, onUpdateCallback) {
  if (!containerEl || !studentObj) return;

  if (!studentObj.avatarParts) {
    studentObj.avatarParts = getDefaultAvatarParts(studentObj.number || 1);
  } else if (typeof studentObj.avatarParts.outfit !== 'number') {
    studentObj.avatarParts.outfit = (Number(studentObj.number) || 1) % 5;
  }
  if (typeof studentObj._currentBuilderStep !== 'number') {
    studentObj._currentBuilderStep = 0;
  }

  const stepsMeta = getAvatarStepsFor(studentObj.avatarParts);
  const totalSteps = stepsMeta.length;
  const maxStepIdx = totalSteps - 1;
  const stepIndex = Math.max(0, Math.min(maxStepIdx, studentObj._currentBuilderStep));
  const currentMeta = stepsMeta[stepIndex];
  const currentVal = Number(studentObj.avatarParts[currentMeta.key] ?? 0);

  const stepTabsHtml = stepsMeta.map((meta, idx) => {
    const isActive = idx === stepIndex;
    const isDone = idx < stepIndex;
    return `
      <button
        type="button"
        class="builder-step-tab ${isActive ? 'active' : isDone ? 'completed' : ''}"
        data-builder-step="${idx}"
      >
        <span>${meta.stepNum}단계 ${meta.icon}</span>
        <span>${meta.title}</span>
      </button>
    `;
  }).join('');

  const optionsHtml = currentMeta.options
    .map((opt) => {
      const previewParts = { ...studentObj.avatarParts, [currentMeta.key]: opt.idx };
      // 종족 단계는 아무것도 안 그려진 빈 그림이 되지 않도록 완성 모습으로 미리 보여 준다
      const previewSvg = buildAvatarSvgFromParts(previewParts, { stage: currentMeta.key === 'species' ? 99 : stepIndex });
      const isSelected = currentVal === opt.idx;

      return `
        <button
          type="button"
          class="builder-option-card ${isSelected ? 'selected' : ''}"
          data-builder-key="${currentMeta.key}"
          data-builder-val="${opt.idx}"
        >
          <img src="${previewSvg}" alt="${opt.label}">
          <span class="builder-option-label">${opt.label}</span>
        </button>
      `;
    })
    .join('');

  let colorBarHtml = '';
  if (currentMeta.palette && currentMeta.colorKey) {
    const currentColorIdx = Number(studentObj.avatarParts[currentMeta.colorKey] ?? 0);
    const swatches = currentMeta.palette
      .map((c, idx) => {
        const bgHex = c.main || c.base || c.shirt;
        return `
          <button
            type="button"
            class="acnh-swatch-btn ${currentColorIdx === idx ? 'active' : ''}"
            style="background:${bgHex};"
            data-color-key="${currentMeta.colorKey}"
            data-color-idx="${idx}"
            title="${c.label}"
          ></button>
        `;
      })
      .join('');

    colorBarHtml = `
      <div class="acnh-color-bar">
        <span class="acnh-color-label">${currentMeta.colorLabel}</span>
        <div class="acnh-swatches">${swatches}</div>
      </div>
    `;
  }

  const liveSvg = buildAvatarSvgFromParts(studentObj.avatarParts, { stage: currentMeta.key === 'species' ? 99 : stepIndex });
  containerEl.innerHTML = `
    <div class="builder-live" style="text-align:center; margin-bottom:8px;">
      <img src="${liveSvg}" alt="지금까지 만든 캐릭터" style="width:150px; height:150px; border-radius:24px; background:#eef6ee;">
      <div style="font-size:0.78rem; color:#64748b; font-weight:800;">지금까지 만든 모습 (${stepIndex + 1}/${totalSteps})</div>
    </div>
    <div class="builder-step-tabs">${stepTabsHtml}</div>
    <div class="builder-step-header">
      <span class="builder-step-title">
        ${currentMeta.stepNum}/${totalSteps}단계 · ${currentMeta.icon} ${currentMeta.title} (${currentMeta.options.length}가지 중 택1)
      </span>
      <button type="button" class="btn btn-outline" style="min-height:34px; padding:0 10px; font-size:0.8rem;" data-builder-random="1">
        🎲 랜덤 개성 코디
      </button>
    </div>
    <div class="builder-options-grid">${optionsHtml}</div>
    ${colorBarHtml}
    <div class="builder-nav-row">
      <button
        type="button"
        class="btn btn-outline"
        style="min-height:44px; flex:1;"
        data-builder-prev="1"
        ${stepIndex === 0 ? 'disabled style="opacity:0.45; min-height:44px; flex:1;"' : ''}
      >
        ◀ 이전 부위
      </button>
      ${
        stepIndex < maxStepIdx
          ? `<button type="button" class="btn btn-primary" style="min-height:44px; flex:1.5; background:#40916c; border-color:#1b4332;" data-builder-next="1">
              다음 부위 (${stepsMeta[stepIndex + 1].title}) ▶
            </button>`
          : `<button type="button" class="btn btn-accent" style="min-height:44px; flex:1.5;" data-builder-finish="1">
              ✨ 나만의 캐릭터 완성!
            </button>`
      }
    </div>
  `;

  containerEl.onclick = (e) => {
    const stepBtn = e.target.closest('[data-builder-step]');
    if (stepBtn) {
      studentObj._currentBuilderStep = Number(stepBtn.dataset.builderStep);
      renderSequentialAvatarBuilder(containerEl, studentObj, onUpdateCallback);
      return;
    }

    const optBtn = e.target.closest('[data-builder-key]');
    if (optBtn) {
      const k = optBtn.dataset.builderKey;
      const v = Number(optBtn.dataset.builderVal);
      studentObj.avatarParts[k] = v;
      studentObj.avatar = buildAvatarSvgFromParts(studentObj.avatarParts);
      if (onUpdateCallback) onUpdateCallback(studentObj);
      renderSequentialAvatarBuilder(containerEl, studentObj, onUpdateCallback);
      return;
    }

    const colorBtn = e.target.closest('[data-color-key]');
    if (colorBtn) {
      const ck = colorBtn.dataset.colorKey;
      const ci = Number(colorBtn.dataset.colorIdx);
      studentObj.avatarParts[ck] = ci;
      studentObj.avatar = buildAvatarSvgFromParts(studentObj.avatarParts);
      if (onUpdateCallback) onUpdateCallback(studentObj);
      renderSequentialAvatarBuilder(containerEl, studentObj, onUpdateCallback);
      return;
    }

    if (e.target.closest('[data-builder-prev]')) {
      if (studentObj._currentBuilderStep > 0) {
        studentObj._currentBuilderStep -= 1;
        renderSequentialAvatarBuilder(containerEl, studentObj, onUpdateCallback);
      }
      return;
    }

    if (e.target.closest('[data-builder-next]')) {
      if (studentObj._currentBuilderStep < maxStepIdx) {
        studentObj._currentBuilderStep += 1;
        renderSequentialAvatarBuilder(containerEl, studentObj, onUpdateCallback);
      }
      return;
    }

    if (e.target.closest('[data-builder-random]')) {
      studentObj.avatarParts = {
        species: Number(studentObj.avatarParts.species) || 0,
        face: Math.floor(Math.random() * 5),
        hair: Math.floor(Math.random() * 5),
        eyes: Math.floor(Math.random() * 5),
        nose: Math.floor(Math.random() * 5),
        mouth: Math.floor(Math.random() * 5),
        outfit: Math.floor(Math.random() * 5),
        acc: Math.floor(Math.random() * 5),
        skinColor: Math.floor(Math.random() * ACNH_SKIN_PALETTE.length),
        hairColor: Math.floor(Math.random() * ACNH_HAIR_PALETTE.length),
        eyeColor: Math.floor(Math.random() * ACNH_EYE_PALETTE.length),
        shirtColor: Math.floor(Math.random() * ACNH_SHIRT_PALETTE.length)
      };
      studentObj.avatar = buildAvatarSvgFromParts(studentObj.avatarParts);
      if (onUpdateCallback) onUpdateCallback(studentObj);
      renderSequentialAvatarBuilder(containerEl, studentObj, onUpdateCallback);
      if (typeof showToast === 'function') showToast('✨ 랜덤 개성 캐릭터 코디가 적용되었습니다!');
      return;
    }

    if (e.target.closest('[data-builder-finish]')) {
      studentObj.avatar = buildAvatarSvgFromParts(studentObj.avatarParts);
      if (onUpdateCallback) onUpdateCallback(studentObj, true);
      if (typeof showToast === 'function') showToast('✨ 나만의 캐릭터가 멋지게 저장되었습니다!');
    }
  };
}
