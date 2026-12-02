/**
 * 체육 스마트 수업 운영 비서 (PE Smart Class Assistant) - 여학교 & 고퀄리티 캐릭터 에디션
 * - [탭 1] 출결 & [탭 2] 팀 매칭: 스크롤 없는 100vh 한 화면(Viewport-Fit) 자동 레이아웃
 * - [탭 3] 고등학교 여학생 학년별(고1·고2·고3)·종목별 PAPS 등급 기준표 표시 및 학년 연동 판정
 * - [탭 4] 선택지 간 개성이 확연히 뚜렷한 고퀄리티 7단계(×5종) 캐릭터 공방 & 학생 키오스크
 */

const STORAGE_KEY = 'PE_SMART_ASSISTANT_ACNH_V4';
const DEFAULT_EVENTS = ['배드민턴 서브', '배구 언더핸드 패스', '피클볼 랠리'];
const ATTENDANCE_CYCLE = ['출석', '견학(환자)', '결석'];

// ============================================================================
// 1. 📊 고등학교 여학생 학년별(고1 · 고2 · 고3) · 종목별 PAPS 등급 기준표 데이터
// ============================================================================
/*
 * 출처: 학교건강검사규칙 [별표 4] <개정 2025. 3. 10.> 신체능력검사(필수평가) 기준표 - 중·고등학생 '여자' 평가기준
 *       (국가법령정보센터 law.go.kr, 2025.3.10 개정본과 대조 완료)
 * - cuts: 1~4등급 하한(이상) 경계값. 50m 달리기는 상한(이내) 경계값.
 * - 표의 범위를 벗어난 값은 각각 최소/최대 등급으로 처리(예: 왕복오래달리기 고1 13회 미만 → 5등급)
 * - 측정 규정(별표 3): 악력은 좌·우 각 2회 중 '최고 기록'(0.1kg), 앉아윗몸앞으로굽히기·제자리멀리뛰기도 2회 중 높은 기록,
 *   50m 달리기는 0.01초 단위로 입력
 * - 기준이 개정되면 이 표만 수정하면 됨
 */
const GIRLS_PAPS_STANDARDS = {
  1: {
    gradeLabel: '고등학교 1학년 여학생',
    shuttleRun: {
      name: '왕복오래달리기',
      unit: '회',
      category: '심폐지구력',
      cuts: [50, 37, 25, 17],
      ranges: ['50회 이상', '37 ~ 49회', '25 ~ 36회', '17 ~ 24회', '16회 이하']
    },
    sitAndReach: {
      name: '앉아윗몸앞으로굽히기',
      unit: 'cm',
      category: '유연성',
      cuts: [16.0, 11.0, 8.0, 2.0],
      ranges: ['16.0cm 이상', '11.0 ~ 15.9cm', '8.0 ~ 10.9cm', '2.0 ~ 7.9cm', '1.9cm 이하']
    },
    gripStrength: {
      name: '악력',
      unit: 'kg',
      category: '근력·근지구력',
      cuts: [36.0, 29.0, 23.0, 16.5],
      ranges: ['36.0kg 이상', '29.0 ~ 35.9kg', '23.0 ~ 28.9kg', '16.5 ~ 22.9kg', '16.4kg 이하']
    },
    standingLongJump: {
      name: '제자리멀리뛰기',
      unit: 'cm',
      category: '순발력',
      cuts: [186.1, 159.1, 139.1, 100.1],
      ranges: ['186.1cm 이상', '159.1 ~ 186.0cm', '139.1 ~ 159.0cm', '100.1 ~ 139.0cm', '100.0cm 이하']
    },
    sprint50m: {
      name: '50m 달리기',
      unit: '초',
      category: '순발력(선택)',
      cuts: [8.8, 9.8, 10.5, 12.2],
      ranges: ['8.80초 이내', '8.81 ~ 9.80초', '9.81 ~ 10.50초', '10.51 ~ 12.20초', '12.21초 이상']
    }
  },
  2: {
    gradeLabel: '고등학교 2학년 여학생',
    shuttleRun: {
      name: '왕복오래달리기',
      unit: '회',
      category: '심폐지구력',
      cuts: [55, 41, 27, 18],
      ranges: ['55회 이상', '41 ~ 54회', '27 ~ 40회', '18 ~ 26회', '17회 이하']
    },
    sitAndReach: {
      name: '앉아윗몸앞으로굽히기',
      unit: 'cm',
      category: '유연성',
      cuts: [17.0, 12.0, 9.0, 5.0],
      ranges: ['17.0cm 이상', '12.0 ~ 16.9cm', '9.0 ~ 11.9cm', '5.0 ~ 8.9cm', '4.9cm 이하']
    },
    gripStrength: {
      name: '악력',
      unit: 'kg',
      category: '근력·근지구력',
      cuts: [37.5, 29.5, 25.0, 18.0],
      ranges: ['37.5kg 이상', '29.5 ~ 37.4kg', '25.0 ~ 29.4kg', '18.0 ~ 24.9kg', '17.9kg 이하']
    },
    standingLongJump: {
      name: '제자리멀리뛰기',
      unit: 'cm',
      category: '순발력',
      cuts: [186.1, 159.1, 139.1, 100.1],
      ranges: ['186.1cm 이상', '159.1 ~ 186.0cm', '139.1 ~ 159.0cm', '100.1 ~ 139.0cm', '100.0cm 이하']
    },
    sprint50m: {
      name: '50m 달리기',
      unit: '초',
      category: '순발력(선택)',
      cuts: [8.8, 9.5, 10.5, 12.2],
      ranges: ['8.80초 이내', '8.81 ~ 9.50초', '9.51 ~ 10.50초', '10.51 ~ 12.20초', '12.21초 이상']
    }
  },
  3: {
    gradeLabel: '고등학교 3학년 여학생',
    shuttleRun: {
      name: '왕복오래달리기',
      unit: '회',
      category: '심폐지구력',
      cuts: [55, 41, 27, 18],
      ranges: ['55회 이상', '41 ~ 54회', '27 ~ 40회', '18 ~ 26회', '17회 이하']
    },
    sitAndReach: {
      name: '앉아윗몸앞으로굽히기',
      unit: 'cm',
      category: '유연성',
      cuts: [17.0, 12.0, 9.0, 5.0],
      ranges: ['17.0cm 이상', '12.0 ~ 16.9cm', '9.0 ~ 11.9cm', '5.0 ~ 8.9cm', '4.9cm 이하']
    },
    gripStrength: {
      name: '악력',
      unit: 'kg',
      category: '근력·근지구력',
      cuts: [37.5, 29.5, 25.0, 18.0],
      ranges: ['37.5kg 이상', '29.5 ~ 37.4kg', '25.0 ~ 29.4kg', '18.0 ~ 24.9kg', '17.9kg 이하']
    },
    standingLongJump: {
      name: '제자리멀리뛰기',
      unit: 'cm',
      category: '순발력',
      cuts: [186.1, 159.1, 139.1, 100.1],
      ranges: ['186.1cm 이상', '159.1 ~ 186.0cm', '139.1 ~ 159.0cm', '100.1 ~ 139.0cm', '100.0cm 이하']
    },
    sprint50m: {
      name: '50m 달리기',
      unit: '초',
      category: '순발력(선택)',
      cuts: [8.8, 9.5, 10.5, 12.2],
      ranges: ['8.80초 이내', '8.81 ~ 9.50초', '9.51 ~ 10.50초', '10.51 ~ 12.20초', '12.21초 이상']
    }
  }
};

function getNormalizedGrade(grade) {
  const g = Number(grade) || 1;
  if (g <= 1) return 1;
  if (g === 2) return 2;
  return 3;
}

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
const AVATAR_STEPS = AVATAR_STEPS_META;

function getDefaultAvatarParts(seed = 1) {
  const s = Math.abs(Number(seed) || 1);
  return {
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
function buildAvatarSvgFromParts(parts = {}) {
  const f = Number(parts.face ?? 0) % 5;
  const h = Number(parts.hair ?? 0) % 5;
  const e = Number(parts.eyes ?? 0) % 5;
  const n = Number(parts.nose ?? 0) % 5;
  const m = Number(parts.mouth ?? 0) % 5;
  const o = Number(parts.outfit ?? 0) % 5;
  const a = Number(parts.acc ?? 0) % 5;

  const skin = ACNH_SKIN_PALETTE[Number(parts.skinColor ?? 0) % ACNH_SKIN_PALETTE.length];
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
  const earsSvg = `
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
    ${backHairSvg}
    ${outfitSvg}
    ${neckAccSvg}
    ${earsSvg}
    ${faceShapeSvg}
    ${cheekDetailSvg}
    ${eyesSvg}
    ${noseSvg}
    ${mouthSvg}
    ${frontHairSvg}
    ${accSvg}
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

  const totalSteps = AVATAR_STEPS_META.length;
  const maxStepIdx = totalSteps - 1;
  const stepIndex = Math.max(0, Math.min(maxStepIdx, studentObj._currentBuilderStep));
  const currentMeta = AVATAR_STEPS_META[stepIndex];
  const currentVal = Number(studentObj.avatarParts[currentMeta.key] ?? 0);

  const stepTabsHtml = AVATAR_STEPS_META.map((meta, idx) => {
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
      const previewSvg = buildAvatarSvgFromParts(previewParts);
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

  containerEl.innerHTML = `
    <div class="builder-step-tabs">${stepTabsHtml}</div>
    <div class="builder-step-header">
      <span class="builder-step-title">
        ${currentMeta.stepNum}/${totalSteps}단계 · ${currentMeta.icon} ${currentMeta.title} (5가지 개성 스타일 중 택1)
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
              다음 부위 (${AVATAR_STEPS_META[stepIndex + 1].title}) ▶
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
      showToast('✨ 랜덤 개성 캐릭터 코디가 적용되었습니다!');
      return;
    }

    if (e.target.closest('[data-builder-finish]')) {
      studentObj.avatar = buildAvatarSvgFromParts(studentObj.avatarParts);
      if (onUpdateCallback) onUpdateCallback(studentObj, true);
      showToast('✨ 나만의 캐릭터가 멋지게 저장되었습니다!');
    }
  };
}

// ============================================================================
// 3. 여학교 초기 샘플 데이터 생성 (고1 · 고2 · 고3 학급 샘플 기본 탑재)
// ============================================================================
// 샘플 학생 이름(가상): 실제 명단은 설정 탭에서 가져오기로 교체한다.
const makeSampleNames = (prefix) => Array.from({ length: 24 }, (_, i) => `${prefix}${String(i + 1).padStart(2, '0')}`);
const GIRLS_NAMES_POOL_1 = makeSampleNames('학생');
const GIRLS_NAMES_POOL_2 = makeSampleNames('학생');
const GIRLS_NAMES_POOL_3 = makeSampleNames('학생');

function createSampleClassData(classId, grade, classNum, namesPool) {
  const students = namesPool.map((name, idx) => {
    const number = idx + 1;
    const isLeader = number === 1 || number === 12;
    const isEquipHelper = number === 6 || number === 18;

    let attendance = '출석';
    let patientNote = '';
    if (number === 4) {
      attendance = '견학(환자)';
      patientNote = '발목 염좌 (보건실)';
    } else if (number === 11) {
      attendance = '결석';
    }

    const shuttleRun = 20 + ((number * 7) % 36);
    const sitAndReach = +(6 + ((number * 3.1) % 16)).toFixed(1);
    const gripStrength = +(18 + ((number * 2.1) % 14)).toFixed(1);
    const standingLongJump = 135 + ((number * 9) % 55);
    const sprint50m = +(10.4 - ((number * 0.14) % 2.2)).toFixed(1);

    const avatarParts = getDefaultAvatarParts(number + grade * 5 + classNum * 2);

    return {
      id: `${classId}-std-${number}`,
      number,
      name,
      pin: '',
      attendance,
      patientNote,
      isLeader,
      isEquipHelper,
      avatarParts,
      avatar: buildAvatarSvgFromParts(avatarParts),
      paps: {
        shuttleRun,
        sitAndReach,
        gripStrength,
        standingLongJump,
        sprint50m
      },
      assessments: {
        '배드민턴 서브': { score: 12 + (number % 9), memo: '' },
        '배구 언더핸드 패스': { score: 13 + ((number * 2) % 8), memo: '' },
        '피클볼 랠리': { score: 14 + ((number * 3) % 7), memo: '' }
      }
    };
  });

  const defaultCriteriaKeys = [
    'paps:shuttleRun',
    'paps:sitAndReach',
    'paps:gripStrength',
    'paps:standingLongJump'
  ];

  return {
    id: classId,
    grade,
    classNum,
    name: classNum === 0 ? `${grade}학년 체육탐구` : `${grade}학년 ${classNum}반`,
    students,
    assessmentEvents: [...DEFAULT_EVENTS],
    currentEvent: DEFAULT_EVENTS[0],
    matching: {
      mode: 'pair',
      groupSize: 4,
      teamCount: 4,
      strategy: 'random',
      balanceCriteria: 'paps_total',
      selectedCriteriaKeys: [...defaultCriteriaKeys],
      separateGroups: [],
      savedPresets: [],
      groups: [],
      selectedSwapId: null
    },
    leagues: [],
    activeLeagueId: null,
    selectedLeaguePlayerIds: []
  };
}

const DEFAULT_SELECTED_CRITERIA_KEYS = [
  'paps:shuttleRun',
  'paps:sitAndReach',
  'paps:gripStrength',
  'paps:standingLongJump'
];

function ensureClassV5Defaults(cls) {
  if (!cls) return;
  if (!cls.matching) {
    cls.matching = {
      mode: 'pair',
      groupSize: 4,
      teamCount: 4,
      strategy: 'random',
      balanceCriteria: 'paps_total',
      selectedCriteriaKeys: [...DEFAULT_SELECTED_CRITERIA_KEYS],
      separateGroups: [],
      savedPresets: [],
      groups: [],
      selectedSwapId: null
    };
  }
  if (!cls.matching.strategy) cls.matching.strategy = 'random';
  if (!cls.matching.balanceCriteria) cls.matching.balanceCriteria = 'paps_total';
  if (!Array.isArray(cls.matching.selectedCriteriaKeys) || cls.matching.selectedCriteriaKeys.length === 0) {
    cls.matching.selectedCriteriaKeys = [...DEFAULT_SELECTED_CRITERIA_KEYS];
  }
  if (!Array.isArray(cls.matching.separateGroups)) {
    cls.matching.separateGroups = [];
  }
  if (!Array.isArray(cls.matching.savedPresets)) {
    cls.matching.savedPresets = [];
  }
  if (!Array.isArray(cls.matching.groups) || cls.matching.groups.length === 0) {
    generateMatchingGroupsForClass(cls);
  }
  if (!Array.isArray(cls.selectedLeaguePlayerIds) || cls.selectedLeaguePlayerIds.length === 0) {
    cls.selectedLeaguePlayerIds = cls.students
      .filter((s) => s.attendance === '출석')
      .slice(0, 6)
      .map((s) => s.id);
  }
  if (!Array.isArray(cls.leagues)) cls.leagues = [];
  if (!cls.leagueSeeded) {
    cls.leagueSeeded = true;
    if (cls.leagues.length === 0) {
      cls.leagues = [createSampleLeagueForClass(cls)];
    }
  }
  if (!cls.activeLeagueId || !cls.leagues.some((l) => l.id === cls.activeLeagueId)) {
    cls.activeLeagueId = cls.leagues[0]?.id || null;
  }
}

function createInitialAppState() {
  const class1 = createSampleClassData('cls-1-1', 1, 1, GIRLS_NAMES_POOL_1);
  const class2 = createSampleClassData('cls-2-1', 2, 1, GIRLS_NAMES_POOL_2);
  const class3 = createSampleClassData('cls-3-1', 3, 1, GIRLS_NAMES_POOL_3);

  const appState = {
    currentClassId: class1.id,
    tab1View: 'attendance', // 'attendance' | 'matching'
    filterUntestedOnly: false,
    papsStandardViewGrade: 'all', // 'all' | '1' | '2' | '3'
    papsStandardCollapsed: false,
    teacherPin: '0000',
    kioskLocked: false,
    classes: [class1, class2, class3]
  };

  appState.classes.forEach((cls) => {
    generateMatchingGroupsForClass(cls);
    ensureClassV5Defaults(cls);
  });
  return appState;
}

// 전역 상태
let state = null;
let activeModalStudentId = null;
let modalPapsStdGradeMode = 'my'; // 'my' | 'all' | '1' | '2' | '3'
let bulkImportMode = 'replace';
let pendingConfirmCallback = null;

// PIN 모달 상태
let pinModalContext = {
  mode: null, // 'student_setup' | 'student_verify' | 'student_change' | 'teacher_unlock' | 'teacher_confirm_action'
  studentId: null,
  customTitle: '',
  customDesc: '',
  onSuccess: null,
  buffer: ''
};

function getCurrentClass() {
  return state.classes.find((c) => c.id === state.currentClassId) || state.classes[0];
}

// ============================================================================
// 3-2. 공통 안전 컨펌 모달 (openConfirmModal / closeConfirmModal)
// ============================================================================
function openConfirmModal({
  icon = '⚠️',
  title = '정말 진행하시겠습니까?',
  desc = '이 작업은 되돌릴 수 없습니다. 계속 진행하시겠습니까?',
  okText = '확인 (삭제)',
  onConfirm = null
} = {}) {
  const modal = document.getElementById('confirm-modal');
  if (!modal) {
    if (typeof onConfirm === 'function') onConfirm();
    return;
  }

  const iconEl = document.getElementById('confirm-modal-icon');
  const titleEl = document.getElementById('confirm-modal-title');
  const descEl = document.getElementById('confirm-modal-desc');
  const okBtn = document.getElementById('btn-confirm-ok');

  if (iconEl) iconEl.textContent = icon;
  if (titleEl) titleEl.textContent = title;
  if (descEl) descEl.textContent = desc;
  if (okBtn) okBtn.textContent = okText;

  pendingConfirmCallback = typeof onConfirm === 'function' ? onConfirm : null;

  modal.hidden = false;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
}

function closeConfirmModal() {
  const modal = document.getElementById('confirm-modal');
  pendingConfirmCallback = null;
  if (!modal) return;
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
}

// ============================================================================
// 3-3. 4자리 PIN 본인 인증 키패드 모달 & 키오스크 잠금 모드 제어
// ============================================================================
function openPinAuthModal({
  mode,
  studentId = null,
  customTitle = '',
  customDesc = '',
  onSuccess = null
}) {
  const modal = document.getElementById('pin-auth-modal');
  if (!modal) return;

  const cls = getCurrentClass();
  const std = studentId ? cls?.students.find((s) => s.id === studentId) : null;

  pinModalContext = {
    mode,
    studentId,
    customTitle,
    customDesc,
    onSuccess: typeof onSuccess === 'function' ? onSuccess : null,
    buffer: ''
  };

  const badgeEl = document.getElementById('pin-modal-badge');
  const titleEl = document.getElementById('pin-modal-title');
  const descEl = document.getElementById('pin-modal-desc');
  const submitBtn = document.getElementById('btn-pin-submit');
  const errEl = document.getElementById('pin-error-msg');

  if (errEl) errEl.hidden = true;

  if (mode === 'student_setup' && std) {
    badgeEl.textContent = '🆕 첫 방문 · 내 PIN 만들기';
    titleEl.textContent = `${std.number}번 ${std.name} 학생 환영합니다!`;
    descEl.textContent = '다른 친구가 내 점수나 캐릭터를 볼 수 없도록 나만 아는 4자리 숫자 비밀번호(PIN)를 설정해 주세요.';
    submitBtn.textContent = '🔐 내 PIN 저장 후 입장';
  } else if (mode === 'student_verify' && std) {
    badgeEl.textContent = '🔒 학생 본인 확인';
    titleEl.textContent = `${std.number}번 ${std.name} 학생 비밀번호 입력`;
    descEl.textContent = '본인이 설정한 4자리 숫자 비밀번호(PIN)를 입력해 주세요. (분실 시 선생님께 초기화 요청)';
    submitBtn.textContent = '✔ 본인 확인 완료';
  } else if (mode === 'student_change' && std) {
    badgeEl.textContent = '🔑 내 PIN 번호 변경';
    titleEl.textContent = `${std.number}번 ${std.name} 학생 새 PIN 입력`;
    descEl.textContent = '새로 사용할 4자리 숫자 비밀번호(PIN)를 입력해 주세요.';
    submitBtn.textContent = '🔑 새 PIN 저장';
  } else if (mode === 'teacher_unlock') {
    badgeEl.textContent = '🔓 교사 모드 전환';
    titleEl.textContent = '교사용 잠금 해제 PIN 입력';
    descEl.textContent = '학생 키오스크 잠금을 해제하려면 교사 4자리 PIN 번호(초기값: 0000)를 입력해 주세요.';
    submitBtn.textContent = '🔓 잠금 해제';
  } else if (mode === 'teacher_confirm_action') {
    badgeEl.textContent = '🔐 교사 보안 인증 (삭제 · 초기화)';
    titleEl.textContent = customTitle || '교사 4자리 PIN 번호 확인';
    descEl.textContent =
      customDesc || '중요 데이터 보호를 위해 교사 4자리 PIN 번호(초기값: 0000)를 입력해 주세요.';
    submitBtn.textContent = '🔐 인증 및 실행';
  }

  updatePinDotsUI();

  modal.hidden = false;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
}

function closePinAuthModal() {
  const modal = document.getElementById('pin-auth-modal');
  pinModalContext = {
    mode: null,
    studentId: null,
    customTitle: '',
    customDesc: '',
    onSuccess: null,
    buffer: ''
  };
  if (!modal) return;
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
}

function updatePinDotsUI() {
  const dots = document.querySelectorAll('#pin-dots-display .pin-dot');
  const len = pinModalContext.buffer.length;
  dots.forEach((dot, idx) => {
    dot.classList.toggle('filled', idx < len);
  });
}

function triggerPinError(message) {
  const errEl = document.getElementById('pin-error-msg');
  const dotsRow = document.getElementById('pin-dots-display');
  if (errEl) {
    errEl.textContent = message;
    errEl.hidden = false;
  }
  if (dotsRow) {
    dotsRow.classList.remove('pin-shake');
    void dotsRow.offsetWidth;
    dotsRow.classList.add('pin-shake');
  }
  pinModalContext.buffer = '';
  updatePinDotsUI();
}

function handlePinSubmit() {
  const { mode, studentId, buffer, onSuccess } = pinModalContext;
  if (!mode) return;

  if (!/^\d{4}$/.test(buffer)) {
    triggerPinError('4자리 숫자를 모두 입력해 주세요.');
    return;
  }

  const cls = getCurrentClass();
  const std = studentId ? cls?.students.find((s) => s.id === studentId) : null;

  if (mode === 'student_setup' && std) {
    std.pin = buffer;
    saveState();
    renderAll();
    closePinAuthModal();
    showToast(`🔐 ${std.name} 학생의 4자리 개인 PIN이 설정되었습니다!`);
    openStudentDetailModal(std.id);
    return;
  }

  if (mode === 'student_verify' && std) {
    if (std.pin === buffer) {
      closePinAuthModal();
      openStudentDetailModal(std.id);
    } else {
      triggerPinError('❌ 비밀번호가 일치하지 않습니다. (분실 시 선생님께 초기화를 요청하세요)');
    }
    return;
  }

  if (mode === 'student_change' && std) {
    std.pin = buffer;
    saveState();
    renderAll();
    closePinAuthModal();
    showToast(`🔑 ${std.name} 학생의 PIN 번호가 새롭게 변경되었습니다!`);
    return;
  }

  if (mode === 'teacher_unlock') {
    const teacherPin = String(state.teacherPin || '0000');
    if (buffer === teacherPin) {
      state.kioskLocked = false;
      saveState();
      closePinAuthModal();
      renderKioskLockState();
      showToast('🔓 키오스크 잠금이 해제되어 교사 관리 모드로 전환되었습니다.');
    } else {
      triggerPinError('❌ 교사 잠금 해제 PIN 번호가 올바르지 않습니다.');
    }
    return;
  }

  if (mode === 'teacher_confirm_action') {
    const teacherPin = String(state.teacherPin || '0000');
    if (buffer === teacherPin) {
      const cb = onSuccess;
      closePinAuthModal();
      if (typeof cb === 'function') {
        cb();
      }
    } else {
      triggerPinError('❌ 교사 PIN 번호가 올바르지 않습니다.');
    }
  }
}

function handlePinKeyInput(digitOrAction, isAction = false) {
  if (!pinModalContext.mode) return;
  const errEl = document.getElementById('pin-error-msg');
  if (errEl) errEl.hidden = true;

  if (isAction) {
    if (digitOrAction === 'clear') {
      pinModalContext.buffer = '';
    } else if (digitOrAction === 'backspace') {
      pinModalContext.buffer = pinModalContext.buffer.slice(0, -1);
    }
    updatePinDotsUI();
    return;
  }

  if (pinModalContext.buffer.length < 4 && /^\d$/.test(digitOrAction)) {
    pinModalContext.buffer += digitOrAction;
    updatePinDotsUI();
    // 본인 확인 또는 교사 잠금 해제 / 보안 실행 시 4자리 입력 즉시 자동 검증
    if (
      pinModalContext.buffer.length === 4 &&
      (pinModalContext.mode === 'student_verify' ||
        pinModalContext.mode === 'teacher_unlock' ||
        pinModalContext.mode === 'teacher_confirm_action')
    ) {
      setTimeout(() => {
        if (pinModalContext.buffer.length === 4) {
          handlePinSubmit();
        }
      }, 110);
    }
  }
}

function requestOpenStudentKiosk(studentId) {
  const cls = getCurrentClass();
  const std = cls?.students.find((s) => s.id === studentId);
  if (!std) return;

  if (!std.pin) {
    openPinAuthModal({ mode: 'student_setup', studentId: std.id });
  } else {
    openPinAuthModal({ mode: 'student_verify', studentId: std.id });
  }
}

function activateTabById(targetId) {
  document.querySelectorAll('.nav-tab').forEach((b) => {
    const isCurrent = b.dataset.tab === targetId;
    b.classList.toggle('active', isCurrent);
    b.setAttribute('aria-selected', String(isCurrent));
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === targetId);
  });
}

function renderKioskLockState() {
  const isLocked = Boolean(state.kioskLocked);
  document.body.classList.toggle('kiosk-locked-mode', isLocked);

  if (isLocked) {
    activateTabById('tab-student-portal');
  }

  const headerBtn = document.getElementById('btn-header-kiosk-lock');
  if (headerBtn) {
    headerBtn.classList.toggle('is-locked', isLocked);
    headerBtn.textContent = isLocked
      ? '🔓 교사 모드 전환 (잠금해제)'
      : '🔒 학생 키오스크 잠금';
  }

  const bannerBtn = document.getElementById('btn-kiosk-lock-banner');
  if (bannerBtn) {
    bannerBtn.textContent = isLocked
      ? '🔓 교사 모드 전환 (교사 PIN 입력)'
      : '🔒 학생 키오스크 전용 잠금 켜기';
    bannerBtn.style.background = isLocked ? '#d97706' : '#0f766e';
    bannerBtn.style.borderColor = isLocked ? '#92400e' : '#115e59';
  }

  const statusPill = document.getElementById('kiosk-mode-status-pill');
  if (statusPill) {
    statusPill.className = `kiosk-status-pill ${isLocked ? 'locked' : 'unlocked'}`;
    statusPill.textContent = isLocked
      ? '🔒 학생 전용 키오스크 잠금 보호중'
      : '🔓 교사 관리 모드';
  }
}

function requestToggleKioskLock() {
  if (state.kioskLocked) {
    openPinAuthModal({ mode: 'teacher_unlock' });
  } else {
    state.kioskLocked = true;
    saveState();
    renderKioskLockState();
    showToast('🔒 학생 전용 키오스크 잠금 모드가 켜졌습니다! (해제 시 교사 PIN 입력)');
  }
}

// ============================================================================
// 4. LocalStorage 자동 저장 & 로드
// ============================================================================
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.classes) && parsed.classes.length > 0) {
        state = {
          ...createInitialAppState(),
          ...parsed
        };
        if (state.tab1View !== 'attendance' && state.tab1View !== 'matching') {
          state.tab1View = 'attendance';
        }
        if (!/^\d{4}$/.test(String(state.teacherPin || ''))) {
          state.teacherPin = '0000';
        }
        state.kioskLocked = Boolean(state.kioskLocked);
        state.classes.forEach((cls) => {
          cls.students.forEach((s, idx) => {
            if (!s.avatarParts) {
              s.avatarParts = getDefaultAvatarParts(s.number || idx + 1);
            } else if (typeof s.avatarParts.outfit !== 'number') {
              s.avatarParts.outfit = (Number(s.number || idx + 1)) % 5;
            }
            s.avatar = buildAvatarSvgFromParts(s.avatarParts);
            if (typeof s.isLeader !== 'boolean') s.isLeader = false;
            if (typeof s.isEquipHelper !== 'boolean') s.isEquipHelper = false;
            if (typeof s.pin !== 'string') s.pin = '';
            if (typeof s.nickname !== 'string') s.nickname = '';
          });
          ensureClassV5Defaults(cls);
        });
        return;
      }
    }
  } catch (err) {
    console.error('LocalStorage 로드 실패:', err);
  }

  state = createInitialAppState();
  saveState(false);
}

function saveState(showFeedback = true) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (showFeedback) {
      const indicator = document.getElementById('save-indicator');
      if (indicator) {
        const timeStr = new Date().toTimeString().slice(0, 8);
        indicator.textContent = `✔ 자동저장됨 (${timeStr})`;
      }
    }
  } catch (err) {
    console.error('LocalStorage 저장 오류:', err);
    if (!saveState._warned) {
      saveState._warned = true;
      showToast('⚠️ 자동저장에 실패했습니다. 설정 탭에서 백업 파일을 내려받아 주세요.');
    }
  }
}

// ----------------------------------------------------------------------------
// 4-2. 전체 백업(JSON) 내보내기 / 복원
// ----------------------------------------------------------------------------
const BACKUP_META_KEY = 'PE_SMART_ASSISTANT_LAST_BACKUP';
const BACKUP_APP_ID = 'PE_SMART_ASSISTANT';

function getLastBackupTime() {
  try {
    return localStorage.getItem(BACKUP_META_KEY) || '';
  } catch (e) {
    return '';
  }
}

function formatBackupLabel() {
  const iso = getLastBackupTime();
  if (!iso) return '⚠️ 아직 백업한 적이 없습니다';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '⚠️ 아직 백업한 적이 없습니다';
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return `마지막 백업: ${stamp}${days >= 7 ? ` (${days}일 전 · 새 백업 권장)` : ''}`;
}

function refreshBackupLabel() {
  const el = document.getElementById('backup-last-label');
  if (el) el.textContent = formatBackupLabel();
}

function exportBackupFile() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
  const payload = {
    app: BACKUP_APP_ID,
    version: 1,
    exportedAt: now.toISOString(),
    state
  };
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `PE비서_백업_${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  try {
    localStorage.setItem(BACKUP_META_KEY, now.toISOString());
  } catch (e) {
    /* 무시 */
  }
  refreshBackupLabel();
  showToast('💾 전체 백업 파일을 내려받았습니다. (학생 명단·기록·PIN 포함, 안전한 곳에 보관하세요)');
}

function validateBackupState(obj) {
  const st = obj && obj.app === BACKUP_APP_ID ? obj.state : obj;
  if (!st || !Array.isArray(st.classes) || st.classes.length === 0) return null;
  const ok = st.classes.every(
    (c) => c && typeof c.id === 'string' && Array.isArray(c.students) && c.students.every((s) => s && typeof s.id === 'string')
  );
  return ok ? st : null;
}

function handleBackupFileSelected(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onerror = () => showToast('⚠️ 백업 파일을 읽지 못했습니다.');
  reader.onload = (e) => {
    let parsed = null;
    try {
      parsed = JSON.parse(e.target.result);
    } catch (err) {
      showToast('⚠️ 올바른 백업 파일(.json)이 아닙니다.');
      return;
    }
    const incoming = validateBackupState(parsed);
    if (!incoming) {
      showToast('⚠️ 이 앱의 백업 파일이 아니거나 내용이 손상되었습니다.');
      return;
    }
    const classCount = incoming.classes.length;
    const stdCount = incoming.classes.reduce((sum, c) => sum + c.students.length, 0);
    openPinAuthModal({
      mode: 'teacher_confirm_action',
      customTitle: `백업 복원 – 교사 PIN 입력 (${classCount}개 학급 · 학생 ${stdCount}명)`,
      customDesc:
        '현재 저장된 모든 데이터가 백업 파일 내용으로 교체됩니다. (되돌릴 수 없습니다) 현재 앱의 교사 4자리 PIN을 입력해 주세요.',
      onSuccess: () => {
        let prevRaw = null;
        try {
          prevRaw = localStorage.getItem(STORAGE_KEY);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(incoming));
          loadState();
          if (!state || !state.classes.some((c) => c.id === incoming.classes[0].id)) {
            throw new Error('restore mismatch');
          }
          saveState(false);
          renderAll();
          renderKioskLockState();
          showToast(`📂 백업을 복원했습니다. (${classCount}개 학급 · 학생 ${stdCount}명)`);
        } catch (err) {
          console.error('백업 복원 실패:', err);
          try {
            if (prevRaw !== null) localStorage.setItem(STORAGE_KEY, prevRaw);
            loadState();
            renderAll();
          } catch (e2) {
            /* 무시 */
          }
          showToast('⚠️ 복원에 실패하여 기존 데이터를 그대로 유지했습니다.');
        }
      }
    });
  };
  reader.readAsText(file, 'utf-8');
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderRoleBadgesHtml(std) {
  const badges = [];
  if (std.isLeader) {
    badges.push(`<span class="role-badge role-leader">👑부장</span>`);
  }
  if (std.isEquipHelper) {
    badges.push(`<span class="role-badge role-equip">🏀도우미</span>`);
  }
  return badges.join('');
}

// ============================================================================
// 5. 상단 다중 학년/학급 선택기 렌더링
// ============================================================================
function renderClassSelector() {
  const select = document.getElementById('header-class-select');
  if (!select) return;

  const sortedClasses = [...state.classes].sort((a, b) =>
    a.grade !== b.grade ? a.grade - b.grade : a.classNum - b.classNum
  );

  select.innerHTML = sortedClasses
    .map(
      (cls) =>
        `<option value="${cls.id}" ${cls.id === state.currentClassId ? 'selected' : ''}>${escapeHtml(cls.name)} (${cls.students.length}명)</option>`
    )
    .join('');
}

// ============================================================================
// 6. [탭 1] 무스크롤 한 화면 출결 체크 ↔ 파트너·팀 매칭 뷰 스위치
// ============================================================================
function renderTab1ViewSwitch() {
  const currentView = state.tab1View === 'matching' ? 'matching' : 'attendance';
  state.tab1View = currentView;

  document.querySelectorAll('#tab1-view-switch [data-tab1-view]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab1View === currentView);
  });

  const attControls = document.getElementById('tab1-attendance-controls');
  const attBody = document.getElementById('tab1-attendance-body');
  const matchControls = document.getElementById('tab1-matching-controls');
  const matchBody = document.getElementById('tab1-matching-body');

  if (attControls) attControls.hidden = currentView !== 'attendance';
  if (attBody) attBody.hidden = currentView !== 'attendance';
  if (matchControls) matchControls.hidden = currentView !== 'matching';
  if (matchBody) matchBody.hidden = currentView !== 'matching';
}

function getStatusClass(attendance) {
  if (attendance === '출석') return 'status-present';
  if (attendance === '견학(환자)') return 'status-patient';
  return 'status-absent';
}

function renderAttendanceTab() {
  renderTab1ViewSwitch();
  const cls = getCurrentClass();
  const grid = document.getElementById('attendance-grid');
  if (!grid || !cls) return;

  const sorted = [...cls.students].sort((a, b) => a.number - b.number);

  const total = sorted.length;
  const presentCount = sorted.filter((s) => s.attendance === '출석').length;
  const patientCount = sorted.filter((s) => s.attendance === '견학(환자)').length;
  const absentCount = sorted.filter((s) => s.attendance === '결석').length;

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-present').textContent = presentCount;
  document.getElementById('stat-patient').textContent = patientCount;
  document.getElementById('stat-absent').textContent = absentCount;

  const leaders = sorted.filter((s) => s.isLeader).map((s) => `${s.number}번 ${s.name}`);
  const equipHelpers = sorted.filter((s) => s.isEquipHelper).map((s) => `${s.number}번 ${s.name}`);

  document.getElementById('summary-leaders').textContent =
    leaders.length > 0 ? leaders.join(', ') : '미지정';
  document.getElementById('summary-equip-helpers').textContent =
    equipHelpers.length > 0 ? equipHelpers.join(', ') : '미지정';

  grid.innerHTML = sorted
    .map((std) => {
      const statusClass = getStatusClass(std.attendance);
      const isPatient = std.attendance === '견학(환자)';
      const roleBadges = renderRoleBadgesHtml(std);

      return `
        <div class="student-card ${statusClass}" data-id="${std.id}" role="button" tabindex="0">
          <div class="card-top">
            <span class="std-num-badge">${std.number}번</span>
            <div class="role-badges-inline">${roleBadges}</div>
          </div>
          <div class="card-body-avatar">
            <div class="avatar-name-group">
              <div class="avatar-trigger" data-avatar-id="${std.id}" title="✨ 캐릭터 꾸미기">
                <img class="avatar-circle" src="${std.avatar}" alt="${escapeHtml(std.name)} 캐릭터">
              </div>
              <span class="std-name">${escapeHtml(std.name)}</span>
            </div>
            <span class="status-pill">${std.attendance === '견학(환자)' ? '견학' : std.attendance}</span>
          </div>
          ${
            isPatient
              ? `<div class="patient-note-wrap">
                  <input
                    type="text"
                    class="patient-note-input"
                    data-note-id="${std.id}"
                    placeholder="견학 사유 입력"
                    value="${escapeHtml(std.patientNote || '')}"
                  />
                </div>`
              : ''
          }
        </div>
      `;
    })
    .join('');
}

function toggleStudentAttendance(studentId) {
  const cls = getCurrentClass();
  const std = cls.students.find((s) => s.id === studentId);
  if (!std) return;

  const idx = ATTENDANCE_CYCLE.indexOf(std.attendance);
  std.attendance = ATTENDANCE_CYCLE[(idx + 1) % ATTENDANCE_CYCLE.length];

  syncMatchingWithAttendance(cls);
  saveState();
  renderAll();
  scheduleSheetSync(cls.id);
}

// ============================================================================
// 6-2. 구글 시트 출석 자동 전송 (Apps Script 웹앱)
//  - 전송 내용: 날짜, 학급명, 번호, 닉네임, 상태. 실명·PIN·견학 사유는 보내지 않는다.
//  - URL·토큰·대기열은 state가 아닌 별도 localStorage 키에 저장(백업 JSON에 포함되지 않음).
// ============================================================================
const SHEET_CFG_KEY = 'PE_SMART_ASSISTANT_SHEET_CFG';
const SHEET_QUEUE_KEY = 'PE_SMART_ASSISTANT_SHEET_QUEUE';
const SHEET_DEBOUNCE_MS = 3000;
let sheetSyncTimer = null;
let sheetSyncBusy = false;

function getSheetCfg() {
  try {
    const c = JSON.parse(localStorage.getItem(SHEET_CFG_KEY) || '{}');
    return { enabled: Boolean(c.enabled), url: String(c.url || ''), token: String(c.token || '') };
  } catch (e) {
    return { enabled: false, url: '', token: '' };
  }
}

function saveSheetCfg(cfg) {
  try {
    localStorage.setItem(SHEET_CFG_KEY, JSON.stringify(cfg));
  } catch (e) {
    showToast('⚠️ 시트 설정을 저장하지 못했습니다.');
  }
}

function getSheetQueue() {
  try {
    const q = JSON.parse(localStorage.getItem(SHEET_QUEUE_KEY) || '[]');
    return Array.isArray(q) ? q : [];
  } catch (e) {
    return [];
  }
}

function setSheetQueue(q) {
  try {
    localStorage.setItem(SHEET_QUEUE_KEY, JSON.stringify(q));
  } catch (e) {
    /* 대기열 저장 실패는 무시 */
  }
}

function setSheetStatus(text) {
  const el = document.getElementById('sheet-sync-status');
  if (el) el.textContent = text;
}

function isValidSheetUrl(url) {
  return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url);
}

function localDateString(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function buildSheetSnapshot(cls) {
  const now = new Date();
  return {
    date: localDateString(now),
    dow: '일월화수목금토'[now.getDay()],
    period: getPeriodAt(now) || '',
    className: cls.name,
    classId: cls.id,
    rows: [...cls.students]
      .sort((a, b) => a.number - b.number)
      .map((s) => ({
        number: s.number,
        nickname: (s.nickname || '').trim(),
        status: s.attendance === '견학(환자)' ? '견학' : s.attendance
      }))
  };
}

// 같은 학급·같은 날짜의 스냅샷은 최신 것만 남긴다(시트가 upsert 방식이므로 충분).
function enqueueSheetSnapshot(cls) {
  const snap = buildSheetSnapshot(cls);
  const q = getSheetQueue().filter(
    (x) => !(x.classId === snap.classId && x.date === snap.date && String(x.period || '') === String(snap.period))
  );
  q.push(snap);
  setSheetQueue(q);
}

function scheduleSheetSync(classId) {
  const cfg = getSheetCfg();
  if (!cfg.enabled || !isValidSheetUrl(cfg.url) || !cfg.token) return;
  const cls = state.classes.find((c) => c.id === classId);
  if (!cls) return;
  enqueueSheetSnapshot(cls);
  setSheetStatus('전송 대기 중…');
  clearTimeout(sheetSyncTimer);
  sheetSyncTimer = setTimeout(flushSheetQueue, SHEET_DEBOUNCE_MS);
}

async function flushSheetQueue() {
  const cfg = getSheetCfg();
  if (!cfg.enabled || !isValidSheetUrl(cfg.url) || !cfg.token) return;
  if (sheetSyncBusy) return;
  sheetSyncBusy = true;
  try {
    while (true) {
      const q = getSheetQueue();
      if (q.length === 0) break;
      const snap = q[0];
      const resp = await fetch(cfg.url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          token: cfg.token,
          date: snap.date,
          dow: snap.dow || '',
          period: snap.period || '',
          className: snap.className,
          rows: snap.rows
        })
      });
      const result = await resp.json();
      if (!result || !result.ok) {
        throw new Error((result && result.error) || '시트가 요청을 거부했습니다.');
      }
      // 전송 중 같은 학급의 새 스냅샷이 들어왔을 수 있으니 방금 보낸 것만 제거
      const now = getSheetQueue();
      setSheetQueue(now.filter((x) => JSON.stringify(x) !== JSON.stringify(snap)));
    }
    const t = new Date().toTimeString().slice(0, 8);
    setSheetStatus(`✔ 시트 전송 완료 (${t})`);
  } catch (err) {
    console.error('시트 전송 실패:', err);
    const n = getSheetQueue().length;
    setSheetStatus(`⚠️ 전송 실패 – 대기 ${n}건 (연결되면 자동 재시도): ${err.message || err}`);
    clearTimeout(sheetSyncTimer);
    sheetSyncTimer = setTimeout(flushSheetQueue, 60000);
  } finally {
    sheetSyncBusy = false;
  }
}

function renderSheetSyncSettings() {
  const cfg = getSheetCfg();
  const en = document.getElementById('sheet-sync-enabled');
  const url = document.getElementById('sheet-sync-url');
  const tok = document.getElementById('sheet-sync-token');
  if (en) en.checked = cfg.enabled;
  if (url && document.activeElement !== url) url.value = cfg.url;
  if (tok && document.activeElement !== tok) tok.value = cfg.token;
  const q = getSheetQueue().length;
  if (!cfg.enabled) setSheetStatus('전송 안 함');
  else if (q > 0) setSheetStatus(`대기 ${q}건`);
}

// ----------------------------------------------------------------------------
// 6-4. 기기 간 설정 옮기기 (학급 목록 + 나이스 설정·인증키 + 시트 URL·토큰)
//  - 학생 명단·출결·PIN은 포함하지 않는다(명단은 기기마다 가져오기로 넣는다).
//  - 인증키·토큰이 들어 있으므로 옮긴 뒤 코드/파일은 지운다.
// ----------------------------------------------------------------------------
const TRANSFER_PREFIX = 'PEA1:';

function buildTransferCode() {
  const payload = {
    v: 1,
    classes: state.classes.map((c) => ({ grade: Number(c.grade), classNum: Number(c.classNum) })),
    tt: getTtCfg(),
    sheet: getSheetCfg()
  };
  return TRANSFER_PREFIX + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
}

function parseTransferCode(text) {
  const raw = String(text || '').trim();
  if (!raw.startsWith(TRANSFER_PREFIX)) throw new Error('설정 코드가 아닙니다. (PEA1: 로 시작해야 합니다)');
  let data;
  try {
    data = JSON.parse(decodeURIComponent(escape(atob(raw.slice(TRANSFER_PREFIX.length)))));
  } catch (e) {
    throw new Error('설정 코드를 읽지 못했습니다. 끝까지 복사했는지 확인해 주세요.');
  }
  if (!data || data.v !== 1) throw new Error('지원하지 않는 설정 코드입니다.');
  return data;
}

function applyTransferData(data) {
  let added = 0;
  (data.classes || []).forEach((c) => {
    const grade = Number(c.grade);
    const classNum = Number(c.classNum);
    if (!grade || Number.isNaN(classNum)) return;
    if (state.classes.some((x) => Number(x.grade) === grade && Number(x.classNum) === classNum)) return;
    const cls = createSampleClassData(`cls-${grade}-${classNum}-${Date.now()}-${added}`, grade, classNum, GIRLS_NAMES_POOL_1);
    generateMatchingGroupsForClass(cls);
    state.classes.push(cls);
    added += 1;
  });
  if (data.tt && typeof data.tt === 'object') saveTtCfg({ ...getTtCfg(), ...data.tt });
  if (data.sheet && typeof data.sheet === 'object') saveSheetCfg({ ...getSheetCfg(), ...data.sheet });
  saveState();
  renderAll();
  renderTtSettings();
  renderSheetSyncSettings();
  applyTimetableNow();
  return added;
}

function bindSettingsTransferEvents() {
  const box = document.getElementById('transfer-code');
  const msg = document.getElementById('transfer-status');
  const say = (t) => {
    if (msg) msg.textContent = t;
  };

  document.getElementById('btn-transfer-export')?.addEventListener('click', async () => {
    const code = buildTransferCode();
    if (box) box.value = code;
    try {
      await navigator.clipboard.writeText(code);
      say('✔ 설정 코드를 만들어 복사했습니다. 다른 기기 입력창에 붙여 넣으세요. (인증키·토큰이 들어 있으니 옮긴 뒤 지우세요)');
    } catch (e) {
      box?.select();
      say('설정 코드를 만들었습니다. 위 칸의 내용을 전체 선택해 복사하세요.');
    }
  });

  document.getElementById('btn-transfer-import')?.addEventListener('click', () => {
    let data;
    try {
      data = parseTransferCode(box?.value);
    } catch (e) {
      say(`⚠️ ${e.message}`);
      return;
    }
    const n = (data.classes || []).length;
    openConfirmModal({
      icon: '📲',
      title: '설정을 이 기기로 가져올까요?',
      desc: `학급 ${n}개 중 없는 학급만 추가하고, 나이스·구글 시트 설정(인증키·토큰 포함)을 덮어씁니다. 학생 명단과 출결 기록은 바뀌지 않습니다.`,
      okText: '가져오기',
      onConfirm: () => {
        const added = applyTransferData(data);
        if (box) box.value = '';
        say(`✔ 가져왔습니다. 새 학급 ${added}개 추가. 학생 명단은 이 기기에서 따로 가져와 주세요.`);
        showToast('📲 설정을 가져왔습니다.');
        if (getTtCfg().apiKey) fetchNeisTimetable().then(() => { renderTtSettings(); applyTimetableNow(); }).catch(() => {});
      }
    });
  });
}

function bindSheetSyncEvents() {
  const save = () => {
    const cfg = {
      enabled: Boolean(document.getElementById('sheet-sync-enabled')?.checked),
      url: (document.getElementById('sheet-sync-url')?.value || '').trim(),
      token: (document.getElementById('sheet-sync-token')?.value || '').trim()
    };
    if (cfg.enabled && !isValidSheetUrl(cfg.url)) {
      showToast('⚠️ Apps Script 웹앱 URL(…/exec) 형식을 확인해 주세요.');
    }
    saveSheetCfg(cfg);
    renderSheetSyncSettings();
  };
  ['sheet-sync-enabled', 'sheet-sync-url', 'sheet-sync-token'].forEach((id) =>
    document.getElementById(id)?.addEventListener('change', save)
  );
  document.getElementById('btn-sheet-sync-now')?.addEventListener('click', () => {
    save();
    const cfg = getSheetCfg();
    if (!isValidSheetUrl(cfg.url) || !cfg.token) {
      showToast('⚠️ URL과 토큰을 먼저 입력해 주세요.');
      return;
    }
    if (!cfg.enabled) {
      showToast('⚠️ "자동 전송 사용"을 체크해 주세요.');
      return;
    }
    const cls = getCurrentClass();
    if (!cls) return;
    enqueueSheetSnapshot(cls);
    setSheetStatus('전송 중…');
    flushSheetQueue();
  });
  window.addEventListener('online', () => flushSheetQueue());
  renderSheetSyncSettings();
  if (getSheetQueue().length > 0) setTimeout(flushSheetQueue, 2000);
}

// ============================================================================
// 6-3. 나이스 시간표 연동 (교육정보개방포털 hisTimetable)
//  - 이 앱에 등록된 학급의 '체육' 수업만 가져와 현재 교시·학급을 자동 판별한다.
//  - 설정·인증키·시간표 캐시는 state가 아닌 별도 localStorage 키에 저장(백업 JSON 미포함).
// ============================================================================
const TT_CFG_KEY = 'PE_SMART_ASSISTANT_TT_CFG';
const TT_DATA_KEY = 'PE_SMART_ASSISTANT_TT_DATA';
const TT_DEFAULTS = {
  orgCode: '',
  schoolCode: '',
  schoolName: '',
  apiKey: '',
  keywords: '체육,운동과 건강,스포츠',
  periodTimes: '08:15-09:05,09:15-10:05,10:15-11:05,11:15-12:05,13:05-13:55,14:05-14:55,15:05-15:55'
};
let ttLastAutoKey = '';

function getTtCfg() {
  try {
    return { ...TT_DEFAULTS, ...JSON.parse(localStorage.getItem(TT_CFG_KEY) || '{}') };
  } catch (e) {
    return { ...TT_DEFAULTS };
  }
}

function saveTtCfg(cfg) {
  try {
    localStorage.setItem(TT_CFG_KEY, JSON.stringify(cfg));
  } catch (e) {
    showToast('⚠️ 시간표 설정을 저장하지 못했습니다.');
  }
}

function getTtData() {
  try {
    const d = JSON.parse(localStorage.getItem(TT_DATA_KEY) || 'null');
    return d && Array.isArray(d.slots) ? d : { fetchedAt: '', slots: [] };
  } catch (e) {
    return { fetchedAt: '', slots: [] };
  }
}

function ymdString(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
}

function getPeriodRanges(cfg = getTtCfg()) {
  const out = [];
  String(cfg.periodTimes || '')
    .split(',')
    .forEach((seg, i) => {
      const m = seg.trim().match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/);
      if (m) out.push({ p: i + 1, s: Number(m[1]) * 60 + Number(m[2]), e: Number(m[3]) * 60 + Number(m[4]) });
    });
  return out;
}

// 수업 시작 5분 전부터 종료까지를 해당 교시로 본다. 쉬는 시간·점심은 null.
function getPeriodAt(date = new Date()) {
  const m = date.getHours() * 60 + date.getMinutes();
  const hit = getPeriodRanges().find((r) => m >= r.s - 5 && m <= r.e);
  return hit ? hit.p : null;
}

function findTtSlot(cls, ymd, period) {
  const g = Number(cls.grade);
  const c = Number(cls.classNum);
  return getTtData().slots.find((s) => s.ymd === ymd && s.period === period && s.grade === g && s.classNum === c);
}

function ttSemester(d) {
  const mo = d.getMonth() + 1;
  if (mo >= 3 && mo <= 8) return { ay: d.getFullYear(), sem: 1 };
  return { ay: mo >= 9 ? d.getFullYear() : d.getFullYear() - 1, sem: 2 };
}

async function neisGet(path, params) {
  const qs = new URLSearchParams({ Type: 'json', ...params }).toString();
  const resp = await fetch(`https://open.neis.go.kr/hub/${path}?${qs}`);
  return resp.json();
}

function neisRows(json, key) {
  if (json && json[key]) {
    const head = json[key][0].head || [];
    const res = head.find((h) => h.RESULT);
    if (res && res.RESULT.CODE !== 'INFO-000') throw new Error(res.RESULT.MESSAGE);
    return (json[key][1] && json[key][1].row) || [];
  }
  const r = json && json.RESULT;
  if (r && r.CODE === 'INFO-200') return []; // 해당 데이터 없음
  throw new Error((r && r.MESSAGE) || '나이스 응답을 해석하지 못했습니다.');
}

async function findSchoolByName(name) {
  const json = await neisGet('schoolInfo', { SCHUL_NM: name });
  return neisRows(json, 'schoolInfo');
}

async function fetchNeisTimetable() {
  const cfg = getTtCfg();
  if (!cfg.orgCode || !cfg.schoolCode) throw new Error('학교를 먼저 찾아 주세요.');
  if (!cfg.apiKey) throw new Error('인증키를 입력해 주세요. (키 없이는 5건까지만 조회됩니다)');
  const keywords = String(cfg.keywords || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (keywords.length === 0) throw new Error('체육 과목 키워드를 입력해 주세요.');

  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const end = new Date(monday);
  end.setDate(monday.getDate() + 13);
  const { ay, sem } = ttSemester(today);

  const seen = new Set();
  const targets = [];
  state.classes.forEach((c) => {
    const k = `${Number(c.grade)}-${Number(c.classNum)}`;
    if (!seen.has(k)) {
      seen.add(k);
      targets.push({ grade: Number(c.grade), classNum: Number(c.classNum) });
    }
  });

  const slots = [];
  for (const t of targets) {
    const params = {
      KEY: cfg.apiKey,
      pIndex: 1,
      pSize: 1000,
      ATPT_OFCDC_SC_CODE: cfg.orgCode,
      SD_SCHUL_CODE: cfg.schoolCode,
      AY: ay,
      SEM: sem,
      GRADE: t.grade,
      TI_FROM_YMD: ymdString(monday),
      TI_TO_YMD: ymdString(end)
    };
    const elective = t.classNum === 0; // 반 번호 없는 선택과목: 학년 전체를 받아 반이 빈 행만 사용
    if (!elective) params.CLASS_NM = t.classNum;
    const json = await neisGet('hisTimetable', params);
    neisRows(json, 'hisTimetable').forEach((r) => {
      if (elective && String(r.CLASS_NM || '').trim() !== '') return;
      const subject = String(r.ITRT_CNTNT || '');
      if (keywords.some((kw) => subject.includes(kw))) {
        slots.push({
          ymd: String(r.ALL_TI_YMD),
          period: Number(r.PERIO),
          grade: t.grade,
          classNum: t.classNum,
          subject
        });
      }
    });
  }
  slots.sort((a, b) => a.ymd.localeCompare(b.ymd) || a.period - b.period);
  const data = { fetchedAt: new Date().toISOString(), slots };
  try {
    localStorage.setItem(TT_DATA_KEY, JSON.stringify(data));
  } catch (e) {
    /* 캐시 저장 실패는 무시 */
  }
  return data;
}

function renderTtSettings() {
  const cfg = getTtCfg();
  const set = (id, v) => {
    const el = document.getElementById(id);
    if (el && document.activeElement !== el) el.value = v;
  };
  set('tt-school-name', cfg.schoolName);
  set('tt-api-key', cfg.apiKey);
  set('tt-keywords', cfg.keywords);
  set('tt-period-times', cfg.periodTimes);

  const data = getTtData();
  const status = document.getElementById('tt-status');
  const preview = document.getElementById('tt-preview');
  if (status) {
    if (!cfg.schoolCode) status.textContent = '학교를 찾아 주세요.';
    else if (!data.fetchedAt) status.textContent = `${cfg.schoolName} 연결됨 · 시간표를 불러와 주세요.`;
    else {
      const t = new Date(data.fetchedAt);
      status.textContent = `✔ ${cfg.schoolName} · 체육 ${data.slots.length}칸 (${t.getMonth() + 1}/${t.getDate()} ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')} 갱신)`;
    }
  }
  if (preview) {
    preview.textContent = data.slots
      .map((s) => `${s.ymd.slice(4, 6)}/${s.ymd.slice(6)}(${'일월화수목금토'[new Date(`${s.ymd.slice(0, 4)}-${s.ymd.slice(4, 6)}-${s.ymd.slice(6)}T00:00:00`).getDay()]}) ${s.period}교시 · ${s.grade}학년 ${s.classNum === 0 ? '선택' : `${s.classNum}반`} · ${s.subject}`)
      .join('\n');
  }
}

function renderNowBadge() {
  const el = document.getElementById('now-period-badge');
  if (!el) return;
  const cfg = getTtCfg();
  if (!cfg.schoolCode || getTtData().slots.length === 0) {
    el.textContent = '🕘 시간표 미연동';
    return;
  }
  const now = new Date();
  const p = getPeriodAt(now);
  if (!p) {
    el.textContent = '🕘 수업 시간 아님';
    return;
  }
  const ymd = ymdString(now);
  const hit = getTtData().slots.find(
    (s) => s.ymd === ymd && s.period === p && state.classes.some((c) => Number(c.grade) === s.grade && Number(c.classNum) === s.classNum)
  );
  el.textContent = hit ? `🕘 ${p}교시 · ${hit.grade}학년 ${hit.classNum === 0 ? '' : `${hit.classNum}반 `}${hit.subject}` : `🕘 ${p}교시 · 체육 수업 없음`;
}

// 교시가 바뀔 때 한 번만 해당 학급으로 자동 전환한다(교사가 직접 바꾼 선택은 그 교시 동안 유지).
function applyTimetableNow() {
  renderNowBadge();
  if (state.kioskLocked) return;
  const now = new Date();
  const p = getPeriodAt(now);
  if (!p) {
    ttLastAutoKey = '';
    return;
  }
  const ymd = ymdString(now);
  const key = `${ymd}-${p}`;
  if (key === ttLastAutoKey) return;
  const cls = state.classes.find((c) => findTtSlot(c, ymd, p));
  if (!cls) return;
  ttLastAutoKey = key;
  if (cls.id !== state.currentClassId) {
    state.currentClassId = cls.id;
    saveState(false);
    renderAll();
    showToast(`🕘 ${p}교시 · ${cls.name} 체육 수업으로 자동 전환했습니다.`);
  }
}

function bindTimetableEvents() {
  const readCfg = () => {
    const cfg = getTtCfg();
    const val = (id) => (document.getElementById(id)?.value || '').trim();
    cfg.apiKey = val('tt-api-key');
    cfg.keywords = val('tt-keywords') || TT_DEFAULTS.keywords;
    cfg.periodTimes = val('tt-period-times') || TT_DEFAULTS.periodTimes;
    return cfg;
  };
  ['tt-api-key', 'tt-keywords', 'tt-period-times'].forEach((id) =>
    document.getElementById(id)?.addEventListener('change', () => {
      saveTtCfg(readCfg());
      renderTtSettings();
      applyTimetableNow();
    })
  );

  document.getElementById('btn-tt-find-school')?.addEventListener('click', async () => {
    const name = (document.getElementById('tt-school-name')?.value || '').trim();
    const status = document.getElementById('tt-status');
    if (!name) {
      showToast('학교 이름을 입력해 주세요.');
      return;
    }
    status.textContent = '학교 검색 중…';
    try {
      const rows = await findSchoolByName(name);
      if (rows.length === 0) {
        status.textContent = '⚠️ 일치하는 학교가 없습니다.';
        return;
      }
      const exact = rows.find((r) => r.SCHUL_NM === name) || rows[0];
      const cfg = readCfg();
      cfg.orgCode = exact.ATPT_OFCDC_SC_CODE;
      cfg.schoolCode = exact.SD_SCHUL_CODE;
      cfg.schoolName = exact.SCHUL_NM;
      saveTtCfg(cfg);
      renderTtSettings();
      showToast(`🏫 ${exact.SCHUL_NM}(${exact.ATPT_OFCDC_SC_NM}) 연결됨`);
    } catch (err) {
      status.textContent = `⚠️ 학교 검색 실패: ${err.message || err}`;
    }
  });

  document.getElementById('btn-tt-fetch')?.addEventListener('click', async () => {
    saveTtCfg(readCfg());
    const status = document.getElementById('tt-status');
    status.textContent = '시간표 불러오는 중…';
    try {
      const data = await fetchNeisTimetable();
      renderTtSettings();
      applyTimetableNow();
      showToast(`📅 체육 수업 ${data.slots.length}칸을 가져왔습니다.`);
    } catch (err) {
      console.error('시간표 조회 실패:', err);
      status.textContent = `⚠️ ${err.message || err}`;
    }
  });

  renderTtSettings();
  renderNowBadge();
  // 열 때 하루 이상 지났으면 자동 갱신, 이후 30초마다 교시 확인
  const cfg = getTtCfg();
  const data = getTtData();
  const stale = !data.fetchedAt || Date.now() - new Date(data.fetchedAt).getTime() > 12 * 3600 * 1000;
  if (cfg.schoolCode && cfg.apiKey && stale) {
    fetchNeisTimetable()
      .then(() => {
        renderTtSettings();
        applyTimetableNow();
      })
      .catch((err) => console.error('시간표 자동 갱신 실패:', err));
  }
  setTimeout(applyTimetableNow, 500);
  setInterval(applyTimetableNow, 30000);
}

// ============================================================================
// 7. [탭 1 - 팀 매칭 뷰] 팀 색상 12종 · 점수 비노출 · 다중 기준 · 분리 학생 · 프리셋 저장/불러오기
// ============================================================================
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const PAPS_CRITERIA_META = [
  { key: 'paps:shuttleRun', metric: 'shuttleRun', label: '왕복오래달리기 (심폐지구력)' },
  { key: 'paps:sitAndReach', metric: 'sitAndReach', label: '앉아윗몸앞으로굽히기 (유연성)' },
  { key: 'paps:gripStrength', metric: 'gripStrength', label: '악력 (근력·근지구력)' },
  { key: 'paps:standingLongJump', metric: 'standingLongJump', label: '제자리멀리뛰기 (순발력)' },
  { key: 'paps:sprint50m', metric: 'sprint50m', label: '50m 달리기 (순발력·선택)' }
];

function getSelectedCriteriaKeys(cls) {
  if (
    cls?.matching &&
    Array.isArray(cls.matching.selectedCriteriaKeys) &&
    cls.matching.selectedCriteriaKeys.length > 0
  ) {
    return cls.matching.selectedCriteriaKeys;
  }
  return [...DEFAULT_SELECTED_CRITERIA_KEYS];
}

function getMultiCriteriaSummaryLabel(cls) {
  const keys = getSelectedCriteriaKeys(cls);
  return `다중 기준 ${keys.length}종목`;
}

/**
 * 학생별 실력 점수(0~100 정규화 스코어) 산출 (다중 종목 배정 기준 `cls.matching.selectedCriteriaKeys` 평균)
 * - 화면에는 점수를 절대 노출하지 않으며 내부 밸런스 스네이크 배정 계산에만 사용합니다.
 */
function evaluateStudentSkill(std, cls) {
  if (!std || !cls) {
    return { score: 60, avgGrade: 3.0, tagText: '', criteria: 'multi' };
  }

  const classGrade = getNormalizedGrade(cls.grade);
  const selectedKeys = getSelectedCriteriaKeys(cls);
  const p = std.paps || {};

  const getEventMaxScore = (evName) => {
    if (cls.evalMaxScores && Number(cls.evalMaxScores[evName]) > 0) {
      return Number(cls.evalMaxScores[evName]);
    }
    const maxInClass = Math.max(
      0,
      ...cls.students.map((s) => Number(s.assessments?.[evName]?.score ?? 0))
    );
    return maxInClass > 0 ? Math.max(20, maxInClass) : 20;
  };

  const getStudentEventNormalizedScore = (student, evName) => {
    const rec = student.assessments?.[evName];
    if (!rec || rec.score === '' || rec.score === null || rec.score === undefined) {
      return 60;
    }
    const numScore = Number(rec.score);
    if (Number.isNaN(numScore)) return 60;
    const maxScore = getEventMaxScore(evName);
    return Math.min(100, Math.max(0, (numScore / maxScore) * 100));
  };

  const scores = [];
  const grades = [];

  selectedKeys.forEach((key) => {
    if (key.startsWith('paps:')) {
      const metric = key.slice(5);
      const gObj = evaluateGirlsPapsGrade(metric, p[metric], classGrade);
      if (gObj && gObj.grade !== null) {
        grades.push(gObj.grade);
        scores.push((6 - gObj.grade) * 20);
      } else {
        scores.push(60);
      }
    } else if (key.startsWith('eval:')) {
      const evName = key.slice(5);
      scores.push(getStudentEventNormalizedScore(std, evName));
    }
  });

  const finalScore =
    scores.length > 0 ? scores.reduce((sum, v) => sum + v, 0) / scores.length : 60;
  const avgGrade =
    grades.length > 0 ? grades.reduce((sum, g) => sum + g, 0) / grades.length : 3.0;

  return {
    score: finalScore,
    avgGrade,
    tagText: '',
    criteria: 'multi'
  };
}

/**
 * 두 학생이 같은 팀 분리 그룹(`cls.matching.separateGroups`)에 속하는지 확인
 */
function areStudentsSeparated(idA, idB, separateGroups) {
  if (!idA || !idB || idA === idB || !Array.isArray(separateGroups)) return false;
  return separateGroups.some(
    (grp) => Array.isArray(grp) && grp.includes(idA) && grp.includes(idB)
  );
}

/**
 * 특정 그룹(studentIds)에 targetId가 들어갔을 때 발생하는 분리 충돌 횟수 계산
 */
function countGroupConflictsForStudent(studentIds, targetId, separateGroups) {
  if (!Array.isArray(separateGroups) || separateGroups.length === 0) return 0;
  let count = 0;
  for (const memberId of studentIds) {
    if (memberId !== targetId && areStudentsSeparated(memberId, targetId, separateGroups)) {
      count += 1;
    }
  }
  return count;
}

/**
 * 후처리 충돌 해결 스왑 (Conflict-Resolution Swap)
 * - 랜덤 매칭과 밸런스 매칭 모두에서 분리 그룹 학생들이 같은 팀에 배정된 경우 다른 팀 학생과 스왑하여 분리 보장
 */
function resolveSeparateGroupConflicts(groups, cls, skillScoreMap) {
  const separateGroups = cls?.matching?.separateGroups;
  if (!Array.isArray(separateGroups) || separateGroups.length === 0 || groups.length < 2) {
    return;
  }

  const maxPasses = 12;
  for (let pass = 0; pass < maxPasses; pass++) {
    let swappedInPass = false;

    for (let gIdxA = 0; gIdxA < groups.length; gIdxA++) {
      const groupA = groups[gIdxA];
      for (let i = 0; i < groupA.studentIds.length; i++) {
        const stdAId = groupA.studentIds[i];
        const currentConflictA = countGroupConflictsForStudent(
          groupA.studentIds,
          stdAId,
          separateGroups
        );
        if (currentConflictA === 0) continue;

        let bestCandidate = null;

        for (let gIdxB = 0; gIdxB < groups.length; gIdxB++) {
          if (gIdxA === gIdxB) continue;
          const groupB = groups[gIdxB];

          for (let j = 0; j < groupB.studentIds.length; j++) {
            const stdBId = groupB.studentIds[j];

            const groupAWithoutA = groupA.studentIds.filter((_, idx) => idx !== i);
            const groupBWithoutB = groupB.studentIds.filter((_, idx) => idx !== j);

            const newConflictBInA = countGroupConflictsForStudent(
              groupAWithoutA,
              stdBId,
              separateGroups
            );
            const newConflictAInB = countGroupConflictsForStudent(
              groupBWithoutB,
              stdAId,
              separateGroups
            );
            const currentConflictB = countGroupConflictsForStudent(
              groupB.studentIds,
              stdBId,
              separateGroups
            );

            const beforeTotal = currentConflictA + currentConflictB;
            const afterTotal = newConflictBInA + newConflictAInB;

            if (afterTotal < beforeTotal) {
              const scoreA = skillScoreMap?.get(stdAId) ?? 60;
              const scoreB = skillScoreMap?.get(stdBId) ?? 60;
              const skillDiff = Math.abs(scoreA - scoreB);

              if (
                !bestCandidate ||
                afterTotal < bestCandidate.afterTotal ||
                (afterTotal === bestCandidate.afterTotal && skillDiff < bestCandidate.skillDiff)
              ) {
                bestCandidate = {
                  groupB,
                  j,
                  stdBId,
                  afterTotal,
                  skillDiff
                };
              }
            }
          }
        }

        if (bestCandidate) {
          groupA.studentIds[i] = bestCandidate.stdBId;
          bestCandidate.groupB.studentIds[bestCandidate.j] = stdAId;
          swappedInPass = true;
        }
      }
    }

    if (!swappedInPass) break;
  }
}

/**
 * 출석 학생을 대상으로 매칭 그룹 생성
 * - strategy === 'random': 무작위 셔플 배정 + 분리 그룹 충돌 회피
 * - strategy === 'balance': 다중 기준 실력 내림차순 + 지그재그 스네이크 드래프트 + 분리 그룹 충돌 회피
 */
function generateMatchingGroupsForClass(cls, options = {}) {
  if (!cls) return;
  if (!cls.matching) {
    cls.matching = {
      mode: 'pair',
      groupSize: 4,
      teamCount: 4,
      strategy: 'random',
      balanceCriteria: 'paps_total',
      selectedCriteriaKeys: [...DEFAULT_SELECTED_CRITERIA_KEYS],
      separateGroups: [],
      savedPresets: [],
      groups: [],
      selectedSwapId: null
    };
  }

  if (options.strategy) cls.matching.strategy = options.strategy;
  if (options.balanceCriteria) cls.matching.balanceCriteria = options.balanceCriteria;
  if (!cls.matching.strategy) cls.matching.strategy = 'random';
  if (!Array.isArray(cls.matching.selectedCriteriaKeys) || cls.matching.selectedCriteriaKeys.length === 0) {
    cls.matching.selectedCriteriaKeys = [...DEFAULT_SELECTED_CRITERIA_KEYS];
  }
  if (!Array.isArray(cls.matching.separateGroups)) {
    cls.matching.separateGroups = [];
  }
  if (!Array.isArray(cls.matching.savedPresets)) {
    cls.matching.savedPresets = [];
  }

  const presentStudents = cls.students.filter(
    (s) => s.attendance === '출석' || s.attendance === '지각' || s.attendance === 'present' || s.attendance === 'late'
  );
  const {
    mode = 'pair',
    groupSize = 4,
    teamCount = 4,
    strategy = 'random',
    separateGroups = []
  } = cls.matching;

  if (presentStudents.length === 0) {
    cls.matching.groups = [];
    cls.matching.selectedSwapId = null;
    return;
  }

  const groups = [];
  let groupCount = 1;
  let maxGroupCap = presentStudents.length;

  if (mode === 'pair') {
    groupCount = Math.ceil(presentStudents.length / 2);
    maxGroupCap = 2;
    for (let i = 0; i < groupCount; i++) {
      groups.push({
        id: `pair-${i + 1}`,
        title: `파트너 ${i + 1}조`,
        studentIds: [],
        _skillSum: 0
      });
    }
  } else if (mode === 'size') {
    const size = Math.max(2, Math.min(10, Number(groupSize) || 4));
    groupCount = Math.ceil(presentStudents.length / size);
    maxGroupCap = size;
    for (let i = 0; i < groupCount; i++) {
      groups.push({
        id: `size-${i + 1}`,
        title: `${i + 1}모둠 (${size}인)`,
        studentIds: [],
        _skillSum: 0
      });
    }
  } else {
    const count = Math.max(2, Math.min(8, Number(teamCount) || 4));
    groupCount = count;
    maxGroupCap = Math.ceil(presentStudents.length / count);
    for (let i = 0; i < groupCount; i++) {
      groups.push({
        id: `team-${i + 1}`,
        title: `${i + 1}팀`,
        studentIds: [],
        _skillSum: 0
      });
    }
  }

  const skillScoreMap = new Map();
  presentStudents.forEach((std) => {
    skillScoreMap.set(std.id, evaluateStudentSkill(std, cls).score);
  });

  if (strategy === 'balance') {
    const rankedStudents = presentStudents
      .map((std) => ({
        std,
        score: skillScoreMap.get(std.id) ?? 60,
        tieBreaker: Math.random()
      }))
      .sort((a, b) => {
        if (Math.abs(b.score - a.score) > 1e-6) {
          return b.score - a.score;
        }
        return b.tieBreaker - a.tieBreaker;
      });

    if (mode === 'pair') {
      const isOdd = rankedStudents.length % 2 === 1;
      const fullPairsCount = Math.floor(rankedStudents.length / 2);
      const pool = [...rankedStudents];

      if (isOdd) {
        const medianIdx = Math.floor(pool.length / 2);
        const [jokerItem] = pool.splice(medianIdx, 1);
        const lastGroup = groups[groups.length - 1];
        lastGroup.studentIds.push(jokerItem.std.id);
        lastGroup._skillSum += jokerItem.score;
      }

      for (let i = 0; i < fullPairsCount; i++) {
        const item = pool[i];
        groups[i].studentIds.push(item.std.id);
        groups[i]._skillSum += item.score;
      }

      const secondHalf = pool.slice(fullPairsCount);
      const targetGroups = groups
        .slice(0, fullPairsCount)
        .map((g, idx) => ({ g, snakeOrder: fullPairsCount - 1 - idx }))
        .sort((a, b) => {
          if (Math.abs(a.g._skillSum - b.g._skillSum) > 1e-6) {
            return a.g._skillSum - b.g._skillSum;
          }
          return a.snakeOrder - b.snakeOrder;
        });

      secondHalf.forEach((item) => {
        // 분리 충돌이 없고 아직 2명이 안 찬 조 우선 선택
        let chosenEntry = targetGroups.find(
          (entry) =>
            entry.g.studentIds.length < 2 &&
            countGroupConflictsForStudent(entry.g.studentIds, item.std.id, separateGroups) === 0
        );
        if (!chosenEntry) {
          chosenEntry = targetGroups.find((entry) => entry.g.studentIds.length < 2);
        }
        if (chosenEntry?.g) {
          chosenEntry.g.studentIds.push(item.std.id);
          chosenEntry.g._skillSum += item.score;
        }
      });
    } else {
      const totalRounds = Math.ceil(rankedStudents.length / groupCount);
      for (let r = 0; r < totalRounds; r++) {
        const roundSlice = rankedStudents.slice(r * groupCount, (r + 1) * groupCount);
        const isReverseSnake = r % 2 === 1;

        let candidateGroups = groups
          .map((g, idx) => ({
            g,
            snakePriority: isReverseSnake ? groupCount - 1 - idx : idx
          }))
          .filter((entry) => entry.g.studentIds.length < maxGroupCap);

        if (candidateGroups.length < roundSlice.length) {
          candidateGroups = groups.map((g, idx) => ({
            g,
            snakePriority: isReverseSnake ? groupCount - 1 - idx : idx
          }));
        }

        candidateGroups.sort((a, b) => {
          if (a.g.studentIds.length !== b.g.studentIds.length) {
            return a.g.studentIds.length - b.g.studentIds.length;
          }
          if (r === 0) {
            return a.snakePriority - b.snakePriority;
          }
          if (Math.abs(a.g._skillSum - b.g._skillSum) > 1e-6) {
            return a.g._skillSum - b.g._skillSum;
          }
          return a.snakePriority - b.snakePriority;
        });

        const usedInRound = new Set();
        roundSlice.forEach((item) => {
          if (!item?.std) return;
          let chosen = candidateGroups.find(
            (entry) =>
              !usedInRound.has(entry.g.id) &&
              entry.g.studentIds.length < maxGroupCap &&
              countGroupConflictsForStudent(entry.g.studentIds, item.std.id, separateGroups) === 0
          );
          if (!chosen) {
            chosen = candidateGroups.find(
              (entry) => !usedInRound.has(entry.g.id) && entry.g.studentIds.length < maxGroupCap
            );
          }
          if (!chosen) {
            chosen = candidateGroups[0];
          }
          if (chosen?.g) {
            usedInRound.add(chosen.g.id);
            chosen.g.studentIds.push(item.std.id);
            chosen.g._skillSum += Number.isFinite(item.score) ? item.score : 60;
          }
        });
      }
    }
  } else {
    // 랜덤 매칭 (충돌 회피 배정)
    const shuffled = shuffleArray(presentStudents);
    shuffled.forEach((std) => {
      const available = groups.filter((g) => g.studentIds.length < maxGroupCap);
      const pool = available.length > 0 ? available : groups;
      // 인원수가 가장 적은 그룹들 중 분리 충돌이 없는 그룹 우선
      const minLen = Math.min(...pool.map((g) => g.studentIds.length));
      const leastFilled = pool.filter((g) => g.studentIds.length === minLen);
      const conflictFree = leastFilled.filter(
        (g) => countGroupConflictsForStudent(g.studentIds, std.id, separateGroups) === 0
      );
      const targetGroup =
        conflictFree[0] ||
        pool.find((g) => countGroupConflictsForStudent(g.studentIds, std.id, separateGroups) === 0) ||
        leastFilled[0] ||
        pool[0];
      if (targetGroup) {
        targetGroup.studentIds.push(std.id);
      }
    });
  }

  // 후처리 스왑으로 분리 학생 충돌 완벽 해소
  resolveSeparateGroupConflicts(groups, cls, skillScoreMap);

  const nonEmptyGroups = groups.filter((g) => g.studentIds.length > 0);
  cls.matching.groups = (nonEmptyGroups.length > 0 ? nonEmptyGroups : groups).map(
    ({ _skillSum, ...rest }) => rest
  );
  cls.matching.selectedSwapId = null;
}

function syncMatchingWithAttendance(cls) {
  // 출결이 바뀌어도 이미 짠 팀은 유지하고, 빠진 학생만 제거 / 새로 온 학생만 가장 적절한 팀에 추가
  const presentStudents = cls.students.filter(
    (s) => s.attendance === '출석' || s.attendance === '지각' || s.attendance === 'present' || s.attendance === 'late'
  );
  const presentIds = new Set(presentStudents.map((s) => s.id));

  if (!cls.matching.groups || cls.matching.groups.length === 0) {
    generateMatchingGroupsForClass(cls);
    return;
  }

  const m = cls.matching;
  const separateGroups = m.separateGroups || [];

  // 1) 출석하지 않는 학생 제거, 빈 팀 삭제
  const assignedIds = new Set();
  m.groups.forEach((g) => {
    g.studentIds = g.studentIds.filter((id) => {
      if (presentIds.has(id) && !assignedIds.has(id)) {
        assignedIds.add(id);
        return true;
      }
      return false;
    });
  });
  m.groups = m.groups.filter((g) => g.studentIds.length > 0);
  m.selectedSwapId = null;

  const missing = presentStudents.filter((s) => !assignedIds.has(s.id));
  if (m.groups.length === 0) {
    generateMatchingGroupsForClass(cls);
    return;
  }
  if (missing.length === 0) return;

  // 2) 새로 온 학생만 기존 팀에 추가
  const mode = m.mode || 'pair';
  const cap =
    mode === 'pair'
      ? 2
      : mode === 'size'
        ? Math.max(2, Math.min(10, Number(m.groupSize) || 4))
        : Infinity; // 팀 수 지정 방식은 팀 개수를 유지하고 가장 적은 팀에 추가
  const skillOf = (id) => {
    const std = cls.students.find((s) => s.id === id);
    return std ? evaluateStudentSkill(std, cls).score : 60;
  };

  missing.forEach((std) => {
    let pool = m.groups.filter((g) => g.studentIds.length < cap);
    if (pool.length === 0) {
      if (mode === 'team') pool = m.groups;
      else {
        // 자리가 없으면 새 조(모둠) 생성
        const prefix = mode === 'pair' ? 'pair' : 'size';
        let n = m.groups.length + 1;
        while (m.groups.some((g) => g.id === `${prefix}-${n}`)) n++;
        const ng = {
          id: `${prefix}-${n}`,
          title: mode === 'pair' ? `파트너 ${n}조` : `${n}모둠 (${cap}인)`,
          studentIds: []
        };
        m.groups.push(ng);
        pool = [ng];
      }
    }
    const minLen = Math.min(...pool.map((g) => g.studentIds.length));
    let cands = pool.filter((g) => g.studentIds.length === minLen);
    const free = cands.filter((g) => countGroupConflictsForStudent(g.studentIds, std.id, separateGroups) === 0);
    if (free.length > 0) cands = free;
    else {
      const anyFree = pool.filter((g) => countGroupConflictsForStudent(g.studentIds, std.id, separateGroups) === 0);
      if (anyFree.length > 0) cands = anyFree;
    }
    let target = cands[0];
    if (m.strategy === 'balance' && cands.length > 1) {
      // 밸런스 매칭이면 팀 실력 합이 가장 낮은 팀으로
      target = cands.reduce((best, g) => {
        const sum = g.studentIds.reduce((acc, id) => acc + skillOf(id), 0);
        return sum < best.sum ? { g, sum } : best;
      }, { g: cands[0], sum: Infinity }).g;
    }
    target.studentIds.push(std.id);
  });
}

function swapMatchedStudents(studentIdA, studentIdB) {
  const cls = getCurrentClass();
  if (!studentIdA || !studentIdB || studentIdA === studentIdB) return;

  let groupA = null;
  let idxA = -1;
  let groupB = null;
  let idxB = -1;

  for (const group of cls.matching.groups) {
    const foundA = group.studentIds.indexOf(studentIdA);
    if (foundA !== -1) {
      groupA = group;
      idxA = foundA;
    }
    const foundB = group.studentIds.indexOf(studentIdB);
    if (foundB !== -1) {
      groupB = group;
      idxB = foundB;
    }
  }

  if (groupA && groupB && idxA !== -1 && idxB !== -1) {
    groupA.studentIds[idxA] = studentIdB;
    groupB.studentIds[idxB] = studentIdA;
    cls.matching.selectedSwapId = null;
    saveState();
    renderMatchingTab();
    showToast('🔄 두 학생의 자리가 맞바뀌었습니다.');
  }
}

function renderMatchingTab() {
  const cls = getCurrentClass();
  if (!cls) return;
  ensureClassV5Defaults(cls);

  const {
    mode,
    groupSize = 4,
    teamCount = 4,
    strategy = 'random',
    selectedCriteriaKeys = [],
    separateGroups = [],
    savedPresets = [],
    groups,
    selectedSwapId
  } = cls.matching;

  document.querySelectorAll('#match-mode-group .seg-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });

  const groupSizeCtrl = document.getElementById('group-size-control');
  if (groupSizeCtrl) groupSizeCtrl.style.display = mode === 'size' ? 'flex' : 'none';
  const teamCountCtrl = document.getElementById('team-count-group');
  if (teamCountCtrl) teamCountCtrl.style.display = mode === 'team' ? 'flex' : 'none';

  document.querySelectorAll('#group-size-buttons .seg-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.size) === Number(groupSize));
  });

  document.querySelectorAll('#team-count-buttons .seg-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.count) === Number(teamCount));
  });

  // 툴바 카운트 라벨 업데이트
  const criteriaCountEl = document.getElementById('criteria-count-label');
  if (criteriaCountEl) criteriaCountEl.textContent = String(selectedCriteriaKeys.length);

  const separateCountEl = document.getElementById('separate-count-label');
  if (separateCountEl) separateCountEl.textContent = String(separateGroups.length);

  const savedTeamCountEl = document.getElementById('saved-team-count-label');
  if (savedTeamCountEl) savedTeamCountEl.textContent = String(savedPresets.length);

  // 매칭 전략 배지(#matching-strategy-badge) 업데이트
  const strategyBadge = document.getElementById('matching-strategy-badge');
  if (strategyBadge) {
    const isBalance = strategy === 'balance';
    strategyBadge.classList.toggle('mode-balance', isBalance);
    strategyBadge.classList.toggle('mode-random', !isBalance);
    strategyBadge.textContent = isBalance
      ? `⚖️ 실력 밸런스 매칭 (${getMultiCriteriaSummaryLabel(cls)})`
      : '🎲 랜덤 매칭';
  }

  const presentStudents = cls.students.filter((s) => s.attendance === '출석');
  const patientStudents = cls.students.filter((s) => s.attendance === '견학(환자)');
  const absentStudents = cls.students.filter((s) => s.attendance === '결석');

  const modeTitleText =
    mode === 'pair'
      ? '🤝 2인 1조 파트너 매칭 결과'
      : mode === 'size'
      ? `👥 ${groupSize}명씩 모둠 나누기 결과`
      : `🏆 ${teamCount}개 팀 균등 배정 결과`;

  const summaryTextEl = document.getElementById('matching-summary-text');
  if (summaryTextEl) {
    summaryTextEl.textContent = `${modeTitleText} (참여 선수 ${presentStudents.length}명)`;
  }

  const board = document.getElementById('matching-board');
  if (!board) return;

  board.className = 'matching-board';
  if (mode === 'pair') {
    board.classList.add('board-mode-pair');
  } else if (groups.length <= 4) {
    board.classList.add('board-mode-group-2');
  } else {
    board.classList.add('board-mode-group');
  }

  const studentMap = new Map(cls.students.map((s) => [s.id, s]));

  if (presentStudents.length === 0) {
    board.innerHTML = `<div class="panel-card"><p>출석 상태인 학생이 없습니다. [출결 체크] 뷰에서 출결 상태를 확인해 주세요.</p></div>`;
  } else {
    board.innerHTML = groups
      .map((group, gIdx) => {
        const members = group.studentIds.map((id) => studentMap.get(id)).filter(Boolean);
        const isOddJoker = mode === 'pair' && members.length === 1;
        const useTwoCols = mode !== 'pair' && members.length >= 3;
        const colorClass = `team-color-${gIdx % 12}`;

        return `
          <div class="match-group-card ${colorClass}">
            <div class="match-group-header">
              <span class="match-group-title">${escapeHtml(group.title)}</span>
              <div style="display:inline-flex; align-items:center; gap:4px; flex-shrink:0;">
                <span class="count-pill" style="padding:1px 7px; font-size:0.74rem;">${members.length}명</span>
              </div>
            </div>
            <div class="match-slots ${useTwoCols ? 'slots-two-cols' : ''}">
              ${members
                .map((m) => {
                  const isSelected = selectedSwapId === m.id;
                  return `
                    <div
                      class="player-slot ${isSelected ? 'selected-swap' : ''}"
                      draggable="true"
                      data-player-id="${m.id}"
                      role="button"
                      tabindex="0"
                      title="터치하거나 드래그하여 다른 학생과 자리 바꾸기"
                    >
                      <div class="player-avatar-wrap">
                        <img class="avatar-circle" src="${m.avatar}" alt="${escapeHtml(m.name)}">
                      </div>
                      <div class="player-meta">
                        <div class="player-name-row">
                          <span class="player-num">${m.number}번</span>
                          <span class="player-name">${escapeHtml(m.name)}</span>
                          ${renderRoleBadgesHtml(m)}
                        </div>
                      </div>
                      <div style="display:inline-flex; align-items:center; gap:3px; flex-shrink:0;">
                        ${isOddJoker ? `<span class="joker-badge">🃏조커</span>` : ''}
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `;
      })
      .join('');
  }

  // 하단 미배정(견학 심판·운영 도우미 & 결석) 바 렌더링
  const unassignedBar = document.getElementById('matching-unassigned');
  if (unassignedBar) {
    const helperRoles = ['주심/점수판', '부심/라인판정', '타이머/계시', '용구정리'];
    const patientChips =
      patientStudents.length > 0
        ? patientStudents
            .map((std, idx) => {
              const roleName = helperRoles[idx % helperRoles.length];
              const noteStr = std.patientNote ? ` · ${escapeHtml(std.patientNote)}` : '';
              return `<span class="unassigned-chip patient">🚩 ${std.number}번 ${escapeHtml(std.name)} (${roleName}${noteStr})</span>`;
            })
            .join('')
        : `<span style="color:#64748b; font-size:0.78rem;">없음 (전원 출전!)</span>`;

    const absentChips =
      absentStudents.length > 0
        ? absentStudents
            .map((std) => `<span class="unassigned-chip absent">${std.number}번 ${escapeHtml(std.name)}</span>`)
            .join('')
        : `<span style="color:#64748b; font-size:0.78rem;">없음</span>`;

    unassignedBar.innerHTML = `
      <div class="unassigned-group">
        <span>🚩 심판·도우미(견학 ${patientStudents.length}명):</span>
        ${patientChips}
      </div>
      <div class="unassigned-group">
        <span>🚫 결석(${absentStudents.length}명):</span>
        ${absentChips}
      </div>
    `;
  }
}

const renderMatching = renderMatchingTab;

// ----------------------------------------------------------------------------
// 7-2. 다중 종목 배정 기준 선택 모달 (#criteria-select-modal)
// ----------------------------------------------------------------------------
function openCriteriaSelectModal() {
  const cls = getCurrentClass();
  const modal = document.getElementById('criteria-select-modal');
  if (!cls || !modal) return;

  ensureClassV5Defaults(cls);
  const selectedSet = new Set(cls.matching.selectedCriteriaKeys);

  const evalListEl = document.getElementById('criteria-eval-list');
  if (evalListEl) {
    evalListEl.innerHTML = cls.assessmentEvents
      .map((ev) => {
        const val = `eval:${ev}`;
        const checked = selectedSet.has(val) ? 'checked' : '';
        return `
          <label class="criteria-check-item">
            <input type="checkbox" value="${escapeHtml(val)}" ${checked}>
            <span>🎯 ${escapeHtml(ev)}</span>
          </label>
        `;
      })
      .join('');
  }

  const papsListEl = document.getElementById('criteria-paps-list');
  if (papsListEl) {
    papsListEl.innerHTML = PAPS_CRITERIA_META.map((item) => {
      const checked = selectedSet.has(item.key) ? 'checked' : '';
      return `
        <label class="criteria-check-item">
          <input type="checkbox" value="${escapeHtml(item.key)}" ${checked}>
          <span>⏱️ ${escapeHtml(item.label)}</span>
        </label>
      `;
    }).join('');
  }

  modal.hidden = false;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
}

function closeCriteriaSelectModal() {
  const modal = document.getElementById('criteria-select-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
}

// ----------------------------------------------------------------------------
// 7-3. 팀 분리 학생 설정 모달 (#separate-students-modal)
// ----------------------------------------------------------------------------
function renderSeparateStudentsModal() {
  const cls = getCurrentClass();
  if (!cls) return;
  ensureClassV5Defaults(cls);

  const pickerEl = document.getElementById('separate-student-picker');
  const sorted = [...cls.students].sort((a, b) => a.number - b.number);
  if (pickerEl) {
    pickerEl.innerHTML = sorted
      .map(
        (std) =>
          `<button type="button" class="student-pick-chip" data-pick-sep-id="${std.id}">${std.number}번 ${escapeHtml(std.name)}</button>`
      )
      .join('');
  }

  const listEl = document.getElementById('separate-pairs-list');
  if (listEl) {
    const studentMap = new Map(cls.students.map((s) => [s.id, s]));
    if (!cls.matching.separateGroups || cls.matching.separateGroups.length === 0) {
      listEl.innerHTML = `<div style="color:#64748b; font-size:0.86rem; font-weight:700; padding:8px;">등록된 팀 분리 학생 그룹이 없습니다. 위에서 학생을 2명 이상 선택 후 추가해 주세요.</div>`;
    } else {
      listEl.innerHTML = cls.matching.separateGroups
        .map((grpIds, idx) => {
          const names = grpIds
            .map((id) => studentMap.get(id))
            .filter(Boolean)
            .map((s) => `${s.number}번 ${escapeHtml(s.name)}`)
            .join(' ↔ ');
          return `
            <div class="separate-pair-item">
              <div>
                <span class="badge-mini patient" style="margin-right:6px;">분리 ${idx + 1}</span>
                <span>🚫 ${names || '삭제된 학생'}</span>
              </div>
              <button type="button" class="btn btn-danger-outline btn-compact" data-delete-sep-idx="${idx}">
                🗑️ 삭제
              </button>
            </div>
          `;
        })
        .join('');
    }
  }
}

function openSeparateStudentsModal() {
  const modal = document.getElementById('separate-students-modal');
  if (!modal) return;
  renderSeparateStudentsModal();
  modal.hidden = false;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
}

function closeSeparateStudentsModal() {
  const modal = document.getElementById('separate-students-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
}

// ----------------------------------------------------------------------------
// 7-4. 팀 구성 저장 및 불러오기 모달 (#team-preset-modal)
// ----------------------------------------------------------------------------
function renderTeamPresetModal() {
  const cls = getCurrentClass();
  if (!cls) return;
  ensureClassV5Defaults(cls);

  const listEl = document.getElementById('saved-team-presets-list');
  if (!listEl) return;

  const presets = cls.matching.savedPresets || [];
  if (presets.length === 0) {
    listEl.innerHTML = `<div style="color:#64748b; font-size:0.86rem; font-weight:700; padding:8px;">아직 저장된 팀 프리셋이 없습니다. 현재 매칭된 팀 구성을 저장해 보세요!</div>`;
    return;
  }

  listEl.innerHTML = presets
    .map((preset) => {
      const groupCount = Array.isArray(preset.groups) ? preset.groups.length : 0;
      const modeLabel =
        preset.mode === 'pair'
          ? '2인 1조'
          : preset.mode === 'size'
          ? `${preset.groupSize}인 모둠`
          : `${preset.teamCount}개 팀`;
      return `
        <div class="team-preset-item">
          <div>
            <strong style="color:#0f172a; font-size:0.94rem;">📂 ${escapeHtml(preset.name)}</strong>
            <div style="font-size:0.78rem; color:#64748b; font-weight:700; margin-top:2px;">
              ${escapeHtml(modeLabel)} · 총 ${groupCount}개 팀/조 · 저장일시: ${escapeHtml(preset.createdAt || '')}
            </div>
          </div>
          <div class="preset-item-actions">
            <button type="button" class="btn btn-primary btn-compact" data-load-preset-id="${preset.id}">
              📂 불러오기
            </button>
            <button type="button" class="btn btn-danger-outline btn-compact" data-delete-preset-id="${preset.id}">
              🗑️ 삭제
            </button>
          </div>
        </div>
      `;
    })
    .join('');
}

function openTeamPresetModal() {
  const modal = document.getElementById('team-preset-modal');
  if (!modal) return;
  renderTeamPresetModal();
  modal.hidden = false;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
}

function closeTeamPresetModal() {
  const modal = document.getElementById('team-preset-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
}

// ============================================================================
// 8. [탭 3] 고등학교 여학생 학년별·종목별 PAPS 기준표 렌더링 & 학년 연동 등급 판정
// ============================================================================
function evaluateGirlsPapsGrade(metric, value, grade = 1) {
  const num = parseFloat(value);
  if (Number.isNaN(num) || value === '' || value === null || value === undefined) {
    return { grade: null, label: '미입력', css: 'paps-none' };
  }

  const normGrade = getNormalizedGrade(grade);
  const stdTable = GIRLS_PAPS_STANDARDS[normGrade] || GIRLS_PAPS_STANDARDS[1];
  const metricStd = stdTable[metric];
  if (!metricStd) return { grade: null, label: '미입력', css: 'paps-none' };

  const cuts = metricStd.cuts;
  let g = 5;

  if (metric === 'sprint50m') {
    // 50m 달리기는 기록(초)이 낮을수록 상위 등급
    if (num <= cuts[0]) g = 1;
    else if (num <= cuts[1]) g = 2;
    else if (num <= cuts[2]) g = 3;
    else if (num <= cuts[3]) g = 4;
  } else {
    if (num >= cuts[0]) g = 1;
    else if (num >= cuts[1]) g = 2;
    else if (num >= cuts[2]) g = 3;
    else if (num >= cuts[3]) g = 4;
  }

  return { grade: g, label: `${g}등급`, css: `paps-g${g}` };
}

function renderPapsStandardBoard() {
  const cls = getCurrentClass();
  const currentGrade = getNormalizedGrade(cls?.grade || 1);
  const viewMode = state.papsStandardViewGrade || 'all';
  const bodyEl = document.getElementById('paps-standard-body');
  const toggleBtn = document.getElementById('btn-toggle-paps-standard');
  const noticeEl = document.getElementById('paps-current-grade-notice');

  if (!bodyEl) return;

  if (noticeEl) {
    noticeEl.innerHTML = `현재 선택된 <strong>${escapeHtml(cls.name)}</strong>은 <strong>고등학교 ${currentGrade}학년 여학생 기준표</strong>(노란색 강조 행)로 자동 판정됩니다.`;
  }

  document.querySelectorAll('#paps-std-grade-tabs .seg-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.stdGrade === String(viewMode));
  });

  if (toggleBtn) {
    toggleBtn.textContent = state.papsStandardCollapsed ? '▼ 기준표 펼치기' : '▲ 기준표 접기';
  }

  if (state.papsStandardCollapsed) {
    bodyEl.style.display = 'none';
    return;
  }
  bodyEl.style.display = 'block';

  const metricsOrder = ['shuttleRun', 'sitAndReach', 'gripStrength', 'standingLongJump', 'sprint50m'];
  const gradesToShow = viewMode === 'all' ? [1, 2, 3] : [Number(viewMode)];

  const rowsHtml = [];
  metricsOrder.forEach((mKey) => {
    gradesToShow.forEach((gNum, idx) => {
      const item = GIRLS_PAPS_STANDARDS[gNum][mKey];
      const isCurrentClassGrade = gNum === currentGrade;
      rowsHtml.push(`
        <tr class="${isCurrentClassGrade ? 'std-highlight-grade' : ''}">
          ${
            idx === 0
              ? `<td rowspan="${gradesToShow.length}" style="background:#f8fafc; font-weight:900; color:#0f172a;">
                  ${item.name} (${item.unit})<br><small style="color:#64748b;">${item.category}</small>
                </td>`
              : ''
          }
          <td>
            <strong>고${gNum} 여학생</strong>
            ${isCurrentClassGrade ? `<span class="badge-mini present" style="margin-left:4px;">현재학급</span>` : ''}
          </td>
          <td><span class="paps-grade-badge paps-g1" style="margin-right:4px;">1등급</span> ${item.ranges[0]}</td>
          <td><span class="paps-grade-badge paps-g2" style="margin-right:4px;">2등급</span> ${item.ranges[1]}</td>
          <td><span class="paps-grade-badge paps-g3" style="margin-right:4px;">3등급</span> ${item.ranges[2]}</td>
          <td><span class="paps-grade-badge paps-g4" style="margin-right:4px;">4등급</span> ${item.ranges[3]}</td>
          <td><span class="paps-grade-badge paps-g5" style="margin-right:4px;">5등급</span> ${item.ranges[4]}</td>
        </tr>
      `);
    });
  });

  bodyEl.innerHTML = `
    <table class="paps-std-table">
      <thead>
        <tr>
          <th style="width: 180px;">측정 종목 (단위)</th>
          <th style="width: 140px;">대상 학년</th>
          <th>1등급 (아주높음)</th>
          <th>2등급 (높음)</th>
          <th>3등급 (보통)</th>
          <th>4등급 (낮음)</th>
          <th>5등급 (아주낮음)</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml.join('')}
      </tbody>
    </table>
  `;
}

function renderRecordsTab() {
  const cls = getCurrentClass();
  if (!cls) return;

  renderPapsStandardBoard();
  renderAllAssessmentsSubview(cls);

  const selectEl = document.getElementById('select-assessment-event');
  if (selectEl) {
    selectEl.innerHTML = cls.assessmentEvents
      .map(
        (ev) =>
          `<option value="${escapeHtml(ev)}" ${ev === cls.currentEvent ? 'selected' : ''}>🎯 종목: ${escapeHtml(ev)}</option>`
      )
      .join('');
  }

  const untestedCount = cls.students.filter((s) => s.attendance !== '출석').length;
  document.getElementById('untested-count-pill').textContent = `${untestedCount}명`;

  const filterBtn = document.getElementById('btn-filter-untested');
  filterBtn.classList.toggle('active', state.filterUntestedOnly);
  filterBtn.setAttribute('aria-pressed', String(state.filterUntestedOnly));

  const sorted = [...cls.students].sort((a, b) => a.number - b.number);
  const filtered = state.filterUntestedOnly
    ? sorted.filter((s) => s.attendance !== '출석')
    : sorted;

  const assessTbody = document.getElementById('assessment-tbody');
  const eventName = cls.currentEvent;

  if (filtered.length === 0) {
    assessTbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:24px;">조건에 해당하는 학생이 없습니다.</td></tr>`;
  } else {
    assessTbody.innerHTML = filtered
      .map((std) => {
        const isUntested = std.attendance !== '출석';
        const record = (std.assessments && std.assessments[eventName]) || { score: 0, memo: '' };

        return `
          <tr class="${isUntested ? 'row-untested' : ''}">
            <td><strong>${std.number}번</strong></td>
            <td>
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <img class="avatar-circle avatar-sm" src="${std.avatar}" alt="">
                <span>${escapeHtml(std.name)}</span>
                ${renderRoleBadgesHtml(std)}
                ${
                  isUntested
                    ? `<span class="untested-badge">[미응시/결시 · ${std.attendance}]</span>`
                    : `<span class="badge-mini present">출석</span>`
                }
              </div>
            </td>
            <td>
              <div class="counter-box">
                <button type="button" class="btn-counter minus" data-action="score-minus" data-id="${std.id}">-1</button>
                <input
                  type="number"
                  class="counter-input"
                  data-action="score-input"
                  data-id="${std.id}"
                  value="${record.score ?? 0}"
                />
                <button type="button" class="btn-counter plus" data-action="score-plus" data-id="${std.id}">+1</button>
              </div>
            </td>
            <td>
              <input
                type="text"
                class="input-text"
                style="width:100%;"
                placeholder="실기 피드백 / 미응시 사유 메모"
                data-action="assess-memo"
                data-id="${std.id}"
                value="${escapeHtml(record.memo || '')}"
              />
            </td>
          </tr>
        `;
      })
      .join('');
  }

  const papsTbody = document.getElementById('paps-tbody');
  const classGrade = getNormalizedGrade(cls.grade);
  if (filtered.length === 0) {
    papsTbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:24px;">조건에 해당하는 학생이 없습니다.</td></tr>`;
  } else {
    papsTbody.innerHTML = filtered
      .map((std) => {
        const isUntested = std.attendance !== '출석';
        const p = std.paps || {};

        const gShuttle = evaluateGirlsPapsGrade('shuttleRun', p.shuttleRun, classGrade);
        const gFlex = evaluateGirlsPapsGrade('sitAndReach', p.sitAndReach, classGrade);
        const gGrip = evaluateGirlsPapsGrade('gripStrength', p.gripStrength, classGrade);
        const gJump = evaluateGirlsPapsGrade('standingLongJump', p.standingLongJump, classGrade);
        const gSprint = evaluateGirlsPapsGrade('sprint50m', p.sprint50m, classGrade);

        const validGrades = [gShuttle, gFlex, gGrip, gJump]
          .map((item) => item.grade)
          .filter((g) => g !== null);
        const avgGrade =
          validGrades.length > 0
            ? Math.round(validGrades.reduce((a, b) => a + b, 0) / validGrades.length)
            : null;

        return `
          <tr class="${isUntested ? 'row-untested' : ''}">
            <td><strong>${std.number}번</strong></td>
            <td>
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <img class="avatar-circle avatar-sm" src="${std.avatar}" alt="">
                <span>${escapeHtml(std.name)}</span>
                ${isUntested ? `<span class="untested-badge">[미응시/결시]</span>` : ''}
              </div>
            </td>
            <td>
              <div class="paps-cell-wrap">
                <input type="number" step="1" class="paps-input" data-paps="shuttleRun" data-id="${std.id}" value="${p.shuttleRun ?? ''}" />
                <span class="paps-grade-badge ${gShuttle.css}" data-badge="shuttleRun-${std.id}">${gShuttle.label}</span>
              </div>
            </td>
            <td>
              <div class="paps-cell-wrap">
                <input type="number" step="0.1" class="paps-input" data-paps="sitAndReach" data-id="${std.id}" value="${p.sitAndReach ?? ''}" />
                <span class="paps-grade-badge ${gFlex.css}" data-badge="sitAndReach-${std.id}">${gFlex.label}</span>
              </div>
            </td>
            <td>
              <div class="paps-cell-wrap">
                <input type="number" step="0.1" class="paps-input" data-paps="gripStrength" data-id="${std.id}" value="${p.gripStrength ?? ''}" />
                <span class="paps-grade-badge ${gGrip.css}" data-badge="gripStrength-${std.id}">${gGrip.label}</span>
              </div>
            </td>
            <td>
              <div class="paps-cell-wrap">
                <input type="number" step="0.1" class="paps-input" data-paps="standingLongJump" data-id="${std.id}" value="${p.standingLongJump ?? ''}" />
                <span class="paps-grade-badge ${gJump.css}" data-badge="standingLongJump-${std.id}">${gJump.label}</span>
              </div>
            </td>
            <td>
              <div class="paps-cell-wrap">
                <input type="number" step="0.01" class="paps-input" data-paps="sprint50m" data-id="${std.id}" value="${p.sprint50m ?? ''}" />
                <span class="paps-grade-badge ${gSprint.css}" data-badge="sprint50m-${std.id}">${gSprint.label}</span>
              </div>
            </td>
            <td>
              <span class="paps-grade-badge ${avgGrade ? `paps-g${avgGrade}` : 'paps-none'}" data-badge="overall-${std.id}">
                ${avgGrade ? `종합 ${avgGrade}등급` : '미산출'}
              </span>
            </td>
          </tr>
        `;
      })
      .join('');
  }
}

// ============================================================================
// 9. [탭 4] 🎨 캐릭터 공방 & 학생 자기주도 성적·PAPS 조회 키오스크
// ============================================================================
function renderStudentPortalTab() {
  const cls = getCurrentClass();
  const grid = document.getElementById('student-portal-grid');
  if (!grid || !cls) return;

  renderKioskLockState();

  const sorted = [...cls.students].sort((a, b) => a.number - b.number);
  grid.innerHTML = sorted
    .map((std) => {
      const hasPin = Boolean(std.pin && /^\d{4}$/.test(std.pin));
      return `
        <div class="portal-card">
          <div class="portal-card-top">
            <img class="avatar-circle avatar-lg" src="${std.avatar}" alt="${escapeHtml(std.name)}">
            <div>
              <div style="font-size:0.82rem; font-weight:900; color:#475569;">${std.number}번</div>
              <div style="font-size:1.15rem; font-weight:900;">${escapeHtml(std.name)}</div>
              <div class="role-badges-inline" style="margin-top:4px;">${renderRoleBadgesHtml(std)}</div>
            </div>
          </div>
          <div class="portal-privacy-box">
            <span class="portal-pin-badge ${hasPin ? 'pin-set' : 'pin-unset'}">
              ${hasPin ? '🔒 개인 PIN 보호중' : '🆕 첫 방문 · PIN 미설정'}
            </span>
            <span class="portal-privacy-hint">
              ${hasPin ? '본인만 열람 가능' : '터치해 4자리 설정'}
            </span>
          </div>
          <div class="portal-card-actions">
            <button
              type="button"
              class="btn btn-primary"
              style="flex:1; min-height:42px; font-size:0.84rem; background:#40916c; border-color:#1b4332;"
              data-kiosk-student="${std.id}"
            >
              ${hasPin ? '🔐 내 캐릭터 꾸미기 · 내 성적/PAPS 조회' : '🆕 내 PIN 만들고 캐릭터·성적 보기'}
            </button>
          </div>
        </div>
      `;
    })
    .join('');
}

function getNextPapsTargetHint(metricKey, rawValue, gradeNum) {
  const g = getNormalizedGrade(gradeNum);
  const stdDef = GIRLS_PAPS_STANDARDS[g]?.[metricKey];
  if (!stdDef) return '';

  const gInfo = evaluateGirlsPapsGrade(metricKey, rawValue, g);
  if (!gInfo.grade) {
    return `1등급 기준: ${stdDef.ranges[0]}`;
  }
  if (gInfo.grade === 1) {
    return '🌟 최고 등급(1등급) 달성!';
  }
  const nextGrade = gInfo.grade - 1;
  const nextRangeText = stdDef.ranges[nextGrade - 1];
  return `🎯 ${nextGrade}등급 목표: ${nextRangeText}`;
}

function renderModalStudentPapsStandardTable(std, cls) {
  const wrap = document.getElementById('modal-paps-std-table-wrap');
  if (!wrap || !std || !cls) return;

  const myGrade = getNormalizedGrade(cls.grade);
  const targetGrades =
    modalPapsStdGradeMode === 'all'
      ? [1, 2, 3]
      : modalPapsStdGradeMode === 'my'
      ? [myGrade]
      : [Number(modalPapsStdGradeMode)];

  const metricKeys = [
    'shuttleRun',
    'sitAndReach',
    'gripStrength',
    'standingLongJump',
    'sprint50m'
  ];

  const rowsHtml = [];
  metricKeys.forEach((mKey) => {
    const baseDef = GIRLS_PAPS_STANDARDS[myGrade]?.[mKey] || GIRLS_PAPS_STANDARDS[1]?.[mKey];
    if (!baseDef) return;

    const myVal = std.paps?.[mKey];
    targetGrades.forEach((g, idx) => {
      const gData = GIRLS_PAPS_STANDARDS[g]?.[mKey];
      if (!gData) return;
      const isMyClassGrade = g === myGrade;
      const myEval = isMyClassGrade ? evaluateGirlsPapsGrade(mKey, myVal, g) : { grade: null };

      const rangeCells = gData.ranges
        .map((rangeStr, rIdx) => {
          const gradeNum = rIdx + 1;
          const isMyGradeCell = isMyClassGrade && myEval.grade === gradeNum;
          return `
            <td class="std-range-cell ${isMyGradeCell ? 'my-paps-grade-cell' : ''}">
              <span>${escapeHtml(rangeStr)}</span>
              ${isMyGradeCell ? `<span class="my-grade-marker">✨ 내 등급</span>` : ''}
            </td>
          `;
        })
        .join('');

      rowsHtml.push(`
        <tr class="${isMyClassGrade ? 'std-row-current-grade' : ''}">
          ${
            idx === 0
              ? `<td rowspan="${targetGrades.length}" class="std-event-cell">
                  <div style="font-weight:900; color:#0f172a;">${escapeHtml(baseDef.name)}</div>
                  <div class="std-factor-pill">${escapeHtml(baseDef.category)} (${escapeHtml(baseDef.unit)})</div>
                  <div style="margin-top:4px; font-size:0.76rem; color:#0369a1; font-weight:800;">
                    내 기록: ${myVal !== '' && myVal !== null && myVal !== undefined ? `${myVal}${baseDef.unit}` : '미측정'}
                  </div>
                </td>`
              : ''
          }
          <td class="std-grade-label-cell">
            <strong>고${g} 여학생</strong>
            ${isMyClassGrade ? `<span class="std-current-tag">우리 학년</span>` : ''}
          </td>
          ${rangeCells}
        </tr>
      `);
    });
  });

  wrap.innerHTML = `
    <div class="paps-std-table-wrap">
      <table class="paps-std-table">
        <thead>
          <tr>
            <th style="width: 185px;">측정 종목 (체력요인)</th>
            <th style="width: 110px;">대상 학년</th>
            <th class="th-g1">1등급 (매우우수)</th>
            <th class="th-g2">2등급 (우수)</th>
            <th class="th-g3">3등급 (보통)</th>
            <th class="th-g4">4등급 (노력요함)</th>
            <th class="th-g5">5등급 (체력증진)</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml.join('')}
        </tbody>
      </table>
    </div>
  `;
}

function setModalStudentSubtab(tabName) {
  const isRecords = tabName !== 'paps-std';
  const viewRecords = document.getElementById('modal-view-my-records');
  const viewStd = document.getElementById('modal-view-paps-std');
  if (viewRecords) viewRecords.hidden = !isRecords;
  if (viewStd) viewStd.hidden = isRecords;

  document.querySelectorAll('#modal-student-subtabs [data-std-modal-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.stdModalTab === tabName);
  });
}

function openStudentDetailModal(studentId) {
  const cls = getCurrentClass();
  const std = cls.students.find((s) => s.id === studentId);
  if (!std) return;

  activeModalStudentId = studentId;
  const classGrade = getNormalizedGrade(cls.grade);
  const modal = document.getElementById('student-detail-modal');
  document.getElementById('modal-std-avatar').src = std.avatar;
  document.getElementById('modal-std-title').textContent = `${cls.name} · ${std.number}번 ${std.name}`;
  document.getElementById('modal-std-roles').innerHTML = renderRoleBadgesHtml(std);
  document.getElementById('modal-paps-heading').textContent = `⏱️ 내 PAPS 체력 측정 기록 (고${classGrade} 여학생 기준)`;

  setModalStudentSubtab('my-records');

  const builderEl = document.getElementById('modal-avatar-builder');
  renderSequentialAvatarBuilder(builderEl, std, (updatedStd, finished) => {
    document.getElementById('modal-std-avatar').src = updatedStd.avatar;
    saveState();
    renderAll();
    if (finished) {
      modal.hidden = true;
    }
  });

  // 1) 내 수행평가 종목별 기록 (100% 조회 전용 Read-Only)
  const assessContainer = document.getElementById('modal-assessment-inputs');
  assessContainer.innerHTML = cls.assessmentEvents
    .map((ev) => {
      const rec = std.assessments?.[ev] || { score: 0, memo: '' };
      const myScore = Number(rec.score ?? 0);
      const classMax = Math.max(
        20,
        ...cls.students.map((s) => Number(s.assessments?.[ev]?.score || 0))
      );
      const pct = Math.min(100, Math.max(6, Math.round((myScore / classMax) * 100)));

      return `
        <div class="readonly-record-card">
          <div class="readonly-record-top">
            <strong style="font-size:0.94rem; color:#0f172a;">🎯 ${escapeHtml(ev)}</strong>
            <span class="readonly-score-value">${myScore}점(회)</span>
          </div>
          <div class="readonly-progress-track" title="성취도 게이지">
            <div class="readonly-progress-fill" style="width:${pct}%;"></div>
          </div>
          ${
            rec.memo
              ? `<div class="readonly-memo-box">💬 선생님 피드백: ${escapeHtml(rec.memo)}</div>`
              : `<div style="font-size:0.75rem; color:#94a3b8; font-weight:700;">등록된 특이사항/피드백 메모가 없습니다.</div>`
          }
        </div>
      `;
    })
    .join('');

  // 2) 내 PAPS 체력 측정 기록 & 예상 등급 (100% 조회 전용 Read-Only)
  const papsFields = [
    { key: 'shuttleRun', label: '왕복오래달리기', factor: '심폐지구력', unit: '회' },
    { key: 'sitAndReach', label: '앉아윗몸앞으로굽히기', factor: '유연성', unit: 'cm' },
    { key: 'gripStrength', label: '악력', factor: '근력·근지구력', unit: 'kg' },
    { key: 'standingLongJump', label: '제자리멀리뛰기', factor: '순발력', unit: 'cm' },
    { key: 'sprint50m', label: '50m 달리기', factor: '순발력(선택)', unit: '초' }
  ];

  const validGrades = ['shuttleRun', 'sitAndReach', 'gripStrength', 'standingLongJump']
    .map((k) => evaluateGirlsPapsGrade(k, std.paps?.[k], classGrade).grade)
    .filter((g) => g !== null);
  const avgGrade =
    validGrades.length > 0
      ? Math.round(validGrades.reduce((a, b) => a + b, 0) / validGrades.length)
      : null;

  const overallBadge = document.getElementById('modal-paps-overall-badge');
  if (overallBadge) {
    overallBadge.className = `paps-grade-badge ${avgGrade ? `paps-g${avgGrade}` : 'paps-none'}`;
    overallBadge.textContent = avgGrade ? `종합 예상 ${avgGrade}등급` : '종합 미산출';
  }

  const papsContainer = document.getElementById('modal-paps-inputs');
  papsContainer.innerHTML = papsFields
    .map((f) => {
      const val = std.paps?.[f.key];
      const hasVal = val !== '' && val !== null && val !== undefined;
      const gInfo = evaluateGirlsPapsGrade(f.key, val, classGrade);
      const nextHint = getNextPapsTargetHint(f.key, val, classGrade);

      return `
        <div class="paps-readonly-item">
          <div>
            <div style="font-size:0.9rem; font-weight:900; color:#0f172a;">
              ${escapeHtml(f.label)} <small style="color:#64748b; font-weight:700;">(${escapeHtml(f.factor)})</small>
            </div>
            <div style="margin-top:3px;">
              <span class="paps-next-target-hint">${escapeHtml(nextHint)}</span>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="paps-readonly-val">${hasVal ? `${val}${f.unit}` : '측정 전'}</span>
            <span class="paps-grade-badge ${gInfo.css}">${gInfo.label}</span>
          </div>
        </div>
      `;
    })
    .join('');

  // 3) 모달 내 고등학교 여학생 학년별·종목별 PAPS 기준표 렌더링
  renderModalStudentPapsStandardTable(std, cls);

  modal.hidden = false;
}

// ============================================================================
// 10. [탭 5] 학급 설정 · 다중 학급 · 체육부장/교구도우미 다중 설정 · PIN 관리 · 엑셀 입출력
// ============================================================================
function renderSettingsTab() {
  const cls = getCurrentClass();
  if (!cls) return;

  const teacherPinInput = document.getElementById('input-teacher-pin');
  if (teacherPinInput && document.activeElement !== teacherPinInput) {
    teacherPinInput.value = state.teacherPin || '0000';
  }

  const classListEl = document.getElementById('class-manage-list');
  const sortedClasses = [...state.classes].sort((a, b) =>
    a.grade !== b.grade ? a.grade - b.grade : a.classNum - b.classNum
  );

  classListEl.innerHTML = sortedClasses
    .map((item) => {
      const isCurrent = item.id === state.currentClassId;
      return `
        <div class="class-manage-item ${isCurrent ? 'active' : ''}">
          <div>
            <span>🏫 ${escapeHtml(item.name)}</span>
            <small style="margin-left:6px; color:#64748b;">(${item.students.length}명 · 고${getNormalizedGrade(item.grade)} PAPS기준)</small>
          </div>
          <div style="display:flex; gap:6px;">
            ${
              !isCurrent
                ? `<button type="button" class="btn btn-outline" style="min-height:34px; padding:0 10px; font-size:0.8rem;" data-switch-class="${item.id}">선택</button>`
                : `<span class="badge-mini present">현재 수업중</span>`
            }
            ${
              state.classes.length > 1
                ? `<button type="button" class="btn btn-danger-outline" style="min-height:34px; padding:0 10px; font-size:0.8rem;" data-delete-class="${item.id}">삭제</button>`
                : ''
            }
          </div>
        </div>
      `;
    })
    .join('');

  const sortedStudents = [...cls.students].sort((a, b) => a.number - b.number);
  document.getElementById('roster-total-label').textContent = `${cls.name} · 총 ${sortedStudents.length}명`;

  const nextNumInput = document.getElementById('new-std-number');
  if (nextNumInput && !nextNumInput.value) {
    const maxNum = sortedStudents.reduce((max, s) => Math.max(max, s.number), 0);
    nextNumInput.value = maxNum + 1;
  }

  const tbody = document.getElementById('roster-tbody');
  tbody.innerHTML = sortedStudents
    .map((std) => {
      const hasPin = Boolean(std.pin && /^\d{4}$/.test(std.pin));
      return `
        <tr>
          <td><strong>${std.number}번</strong></td>
          <td>
            <div style="display:flex; align-items:center; gap:10px;">
              <img class="avatar-circle avatar-sm" src="${std.avatar}" alt="">
              <span>${escapeHtml(std.name)}</span>
            </div>
          </td>
          <td>
            <input type="text" class="input-text" maxlength="12" data-nickname-id="${std.id}"
              value="${escapeHtml(std.nickname || '')}" placeholder="닉네임" style="width:100%; min-height:34px;">
          </td>
          <td>
            <div class="role-toggle-group">
              <button
                type="button"
                class="btn-role-toggle ${std.isLeader ? 'active-leader' : ''}"
                data-action="toggle-leader"
                data-id="${std.id}"
              >
                👑 체육부장 ${std.isLeader ? '✔' : ''}
              </button>
              <button
                type="button"
                class="btn-role-toggle ${std.isEquipHelper ? 'active-equip' : ''}"
                data-action="toggle-equip"
                data-id="${std.id}"
              >
                🏀 교구 도우미 ${std.isEquipHelper ? '✔' : ''}
              </button>
            </div>
          </td>
          <td>
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <span class="portal-pin-badge ${hasPin ? 'pin-set' : 'pin-unset'}">
                ${hasPin ? '🔒 설정됨' : '⚪ 미설정'}
              </span>
              ${
                hasPin
                  ? `<button
                      type="button"
                      class="btn btn-outline"
                      style="min-height:30px; padding:0 8px; font-size:0.74rem;"
                      data-action="reset-student-pin"
                      data-id="${std.id}"
                      title="비밀번호를 잊어버린 학생의 PIN을 초기화합니다"
                    >🔑 초기화</button>`
                  : ''
              }
            </div>
          </td>
          <td>
            <button
              type="button"
              class="btn btn-outline"
              style="min-height:38px; padding:0 10px; font-size:0.8rem;"
              data-portal-open="${std.id}"
            >✨ 캐릭터 꾸미기</button>
          </td>
          <td>
            <span class="badge-mini ${
              std.attendance === '출석'
                ? 'present'
                : std.attendance === '견학(환자)'
                ? 'patient'
                : 'absent'
            }">${std.attendance}</span>
          </td>
          <td>
            <button
              type="button"
              class="btn btn-danger-outline"
              style="min-height:38px; padding:0 12px; font-size:0.8rem;"
              data-action="delete-student"
              data-id="${std.id}"
            >삭제</button>
          </td>
        </tr>
      `;
    })
    .join('');
}

// ============================================================================
// 11. 학생 명단 파일 일괄 업로드 & 엑셀 파일(.xlsx) 내보내기
// ============================================================================
function applyImportedStudentRows(rows) {
  const cls = getCurrentClass();
  if (!cls || !Array.isArray(rows) || rows.length === 0) {
    showToast('불러올 학생 명단 데이터가 없습니다.');
    return;
  }

  const parsedList = [];
  let autoNum =
    bulkImportMode === 'replace'
      ? 1
      : cls.students.reduce((max, s) => Math.max(max, s.number), 0) + 1;

  rows.forEach((row) => {
    if (!row) return;
    let num = null;
    let name = '';
    let isLeader = false;
    let isEquipHelper = false;

    if (Array.isArray(row)) {
      const cells = row.map((c) => String(c ?? '').trim()).filter(Boolean);
      if (cells.length === 0) return;
      if (cells[0] === '학번' || cells[0] === '번호' || cells[0].includes('이름')) return;

      if (cells.length >= 2 && !Number.isNaN(Number(cells[0]))) {
        num = Number(cells[0]);
        name = cells[1];
        const roleText = cells.slice(2).join(' ');
        if (roleText.includes('체육부장')) isLeader = true;
        if (roleText.includes('교구') || roleText.includes('도우미')) isEquipHelper = true;
      } else {
        name = cells[0];
      }
    } else if (typeof row === 'object') {
      const rawNum = row['학번'] ?? row['번호'] ?? row['number'] ?? row['No'];
      const rawName = row['이름'] ?? row['성명'] ?? row['학생명'] ?? row['name'];
      const rawRole = String(row['역할'] ?? row['비고'] ?? '');
      if (!rawName) return;
      if (rawNum && !Number.isNaN(Number(rawNum))) num = Number(rawNum);
      name = String(rawName).trim();
      if (rawRole.includes('체육부장')) isLeader = true;
      if (rawRole.includes('교구') || rawRole.includes('도우미')) isEquipHelper = true;
    }

    if (!name) return;
    const finalNum = num || autoNum++;
    if (num && num >= autoNum) autoNum = num + 1;

    const assessments = {};
    cls.assessmentEvents.forEach((ev) => {
      assessments[ev] = { score: 0, memo: '' };
    });

    const avatarParts = getDefaultAvatarParts(finalNum + cls.grade + cls.classNum);

    parsedList.push({
      id: `${cls.id}-std-${Date.now()}-${finalNum}-${Math.random().toString(36).slice(2, 6)}`,
      number: finalNum,
      name,
      pin: '',
      attendance: '출석',
      patientNote: '',
      isLeader,
      isEquipHelper,
      avatarParts,
      avatar: buildAvatarSvgFromParts(avatarParts),
      paps: {
        shuttleRun: '',
        sitAndReach: '',
        gripStrength: '',
        standingLongJump: '',
        sprint50m: ''
      },
      assessments
    });
  });

  if (parsedList.length === 0) {
    showToast('유효한 학생 이름을 찾지 못했습니다. 양식을 확인해 주세요.');
    return;
  }

  if (bulkImportMode === 'replace') {
    cls.students = parsedList;
  } else {
    cls.students.push(...parsedList);
  }

  generateMatchingGroupsForClass(cls);
  saveState();
  renderAll();
  showToast(`📂 ${cls.name}에 학생 ${parsedList.length}명이 일괄 등록되었습니다!`);
}

function handleRosterFileUpload(file) {
  if (!file) return;
  const ext = file.name.split('.').pop().toLowerCase();

  if ((ext === 'xlsx' || ext === 'xls') && typeof window.XLSX !== 'undefined') {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = window.XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = window.XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
      applyImportedStudentRows(rows);
    };
    reader.readAsArrayBuffer(file);
  } else {
    const reader = new FileReader();
    reader.onload = (e) => {
      const buffer = e.target.result;
      let text = new TextDecoder('utf-8').decode(buffer);
      if (text.includes('\uFFFD')) {
        text = new TextDecoder('euc-kr').decode(buffer);
      }
      const rows = parseTextLinesToRows(text);
      applyImportedStudentRows(rows);
    };
    reader.readAsArrayBuffer(file);
  }
}

function parseTextLinesToRows(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.includes('\t')) return line.split('\t');
      if (line.includes(',')) return line.split(',');
      const match = line.match(/^(\d+)\s+(.+)$/);
      if (match) return [match[1], match[2]];
      return [line];
    });
}

function buildClassSheetRows(cls) {
  const sorted = [...cls.students].sort((a, b) => a.number - b.number);
  const events = cls.assessmentEvents;
  const classGrade = getNormalizedGrade(cls.grade);

  const headers = [
    '학년반',
    '학번',
    '이름',
    '고정역할(체육부장/교구도우미)',
    '오늘출결상태',
    '견학(환자)사유',
    ...events.flatMap((ev) => [`[${ev}] 점수`, `[${ev}] 메모`]),
    'PAPS_왕복오래달리기(회)',
    'PAPS_앉아윗몸앞으로굽히기(cm)',
    'PAPS_악력(kg)',
    'PAPS_제자리멀리뛰기(cm)',
    'PAPS_50m달리기(초)',
    `PAPS_종합예상등급(고${classGrade}여학생기준)`
  ];

  const dataRows = sorted.map((std) => {
    const roles = [];
    if (std.isLeader) roles.push('체육부장');
    if (std.isEquipHelper) roles.push('교구도우미');

    const p = std.paps || {};
    const validGrades = [
      evaluateGirlsPapsGrade('shuttleRun', p.shuttleRun, classGrade).grade,
      evaluateGirlsPapsGrade('sitAndReach', p.sitAndReach, classGrade).grade,
      evaluateGirlsPapsGrade('gripStrength', p.gripStrength, classGrade).grade,
      evaluateGirlsPapsGrade('standingLongJump', p.standingLongJump, classGrade).grade
    ].filter((g) => g !== null);

    const avgGrade =
      validGrades.length > 0
        ? `${Math.round(validGrades.reduce((a, b) => a + b, 0) / validGrades.length)}등급`
        : '미산출';

    const eventCells = events.flatMap((ev) => {
      const rec = (std.assessments && std.assessments[ev]) || { score: 0, memo: '' };
      return [rec.score ?? 0, rec.memo || ''];
    });

    return [
      cls.name,
      std.number,
      std.name,
      roles.join(', '),
      std.attendance,
      std.patientNote || '',
      ...eventCells,
      p.shuttleRun ?? '',
      p.sitAndReach ?? '',
      p.gripStrength ?? '',
      p.standingLongJump ?? '',
      p.sprint50m ?? '',
      avgGrade
    ];
  });

  return [headers, ...dataRows];
}

function exportExcelFile(allClasses = false) {
  const today = new Date().toISOString().slice(0, 10);
  const targetClasses = allClasses ? state.classes : [getCurrentClass()];
  const fileName = allClasses
    ? `체육수업_전학년전학급_통합기록_${today}.xlsx`
    : `체육수업_${getCurrentClass().name}_기록_${today}.xlsx`;

  if (typeof window.XLSX !== 'undefined') {
    const wb = window.XLSX.utils.book_new();
    targetClasses.forEach((cls) => {
      const aoa = buildClassSheetRows(cls);
      const ws = window.XLSX.utils.aoa_to_sheet(aoa);
      ws['!cols'] = aoa[0].map(() => ({ wch: 16 }));
      const sheetName = cls.name.replace(/[\\/?*[\]]/g, '').slice(0, 31);
      window.XLSX.utils.book_append_sheet(wb, ws, sheetName);
    });
    window.XLSX.writeFile(wb, fileName);
    showToast(`📊 엑셀 파일(${fileName})이 다운로드되었습니다!`);
    return;
  }

  const sheetsHtml = targetClasses
    .map((cls) => {
      const rows = buildClassSheetRows(cls);
      const trs = rows
        .map(
          (r, idx) =>
            `<tr>${r
              .map((cell) =>
                idx === 0
                  ? `<th style="background:#1e293b;color:#fff;border:1px solid #94a3b8;padding:6px;">${escapeHtml(cell)}</th>`
                  : `<td style="border:1px solid #cbd5e1;padding:6px;">${escapeHtml(cell)}</td>`
              )
              .join('')}</tr>`
        )
        .join('');
      return `<h3>${escapeHtml(cls.name)}</h3><table>${trs}</table><br/>`;
    })
    .join('');

  const excelHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="UTF-8"></head><body>${sheetsHtml}</body></html>`;
  const blob = new Blob(['\uFEFF' + excelHtml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName.replace('.xlsx', '.xls');
  a.click();
  URL.revokeObjectURL(url);
  showToast('📊 엑셀 파일이 다운로드되었습니다!');
}

function downloadRosterTemplate() {
  const sampleRows = [
    ['학번', '이름', '역할(선택: 체육부장/교구도우미)'],
    [1, '학생01', '체육부장'],
    [2, '학생02', ''],
    [3, '학생03', '교구도우미'],
    [4, '학생04', '']
  ];

  if (typeof window.XLSX !== 'undefined') {
    const wb = window.XLSX.utils.book_new();
    const ws = window.XLSX.utils.aoa_to_sheet(sampleRows);
    ws['!cols'] = [{ wch: 10 }, { wch: 16 }, { wch: 28 }];
    window.XLSX.utils.book_append_sheet(wb, ws, '학생명단양식');
    window.XLSX.writeFile(wb, '학생명단_일괄업로드_양식.xlsx');
  } else {
    const csv = '\uFEFF' + sampleRows.map((r) => r.join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '학생명단_일괄업로드_양식.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
  showToast('📄 학생 명단 업로드 양식이 다운로드되었습니다.');
}

// ============================================================================
// 11-2. [탭 2] 📊 전체 수행평가 한눈에 조회
// ============================================================================
function renderAllAssessmentsSubview(cls) {
  const theadEl = document.getElementById('all-assessments-thead');
  const tbodyEl = document.getElementById('all-assessments-tbody');
  if (!cls || !theadEl || !tbodyEl) return;

  const events = cls.assessmentEvents || [];
  const badge = document.getElementById('all-eval-event-count-badge');
  if (badge) badge.textContent = `총 ${events.length}종목`;

  theadEl.innerHTML = `
    <tr>
      <th style="width:70px;">학번</th>
      <th style="width:210px;">캐릭터 / 이름 / 출결</th>
      ${events.map((ev) => `<th>${escapeHtml(ev)}</th>`).join('')}
      <th style="width:90px;">총점(합계)</th>
      <th style="width:90px;">종목 평균</th>
      <th>평가 메모 요약</th>
    </tr>
  `;

  const sorted = [...cls.students].sort((a, b) => a.number - b.number);
  if (sorted.length === 0) {
    tbodyEl.innerHTML = `<tr><td colspan="${events.length + 5}" style="text-align:center; padding:24px;">등록된 학생이 없습니다.</td></tr>`;
    return;
  }

  tbodyEl.innerHTML = sorted
    .map((std) => {
      const isAbsentLike = std.attendance !== '출석';
      let total = 0;
      const memos = [];
      const cells = events
        .map((ev) => {
          const rec = std.assessments?.[ev] || { score: 0, memo: '' };
          const sc = Number(rec.score || 0);
          total += sc;
          if (rec.memo) memos.push(`[${ev}] ${rec.memo}`);
          const untested = isAbsentLike && sc === 0;
          return `<td><span class="eval-score-pill ${untested ? 'untested' : ''}">${untested ? '미응시' : sc}</span></td>`;
        })
        .join('');
      const avg = events.length > 0 ? (total / events.length).toFixed(1) : '0.0';
      const memoText = memos.join(' / ');

      return `
        <tr class="${isAbsentLike ? 'row-untested' : ''}">
          <td><strong>${std.number}번</strong></td>
          <td>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <img class="avatar-circle avatar-sm" src="${std.avatar}" alt="">
              <span>${escapeHtml(std.name)}</span>
              ${isAbsentLike ? `<span class="untested-badge">[${escapeHtml(std.attendance)}]</span>` : ''}
            </div>
          </td>
          ${cells}
          <td class="eval-total-cell">${total}</td>
          <td><strong>${avg}</strong></td>
          <td style="text-align:left; font-size:0.8rem; color:#475569; max-width:260px;">
            ${memoText ? escapeHtml(memoText.length > 80 ? `${memoText.slice(0, 80)}…` : memoText) : '<span style="color:#94a3b8;">-</span>'}
          </td>
        </tr>
      `;
    })
    .join('');
}

// ============================================================================
// 11-3. [탭 5] 🏆 리그전 · 대회 운영 (풀리그 / 토너먼트, 팀별 / 개인별)
// ============================================================================
const LEAGUE_COLORS = [
  '#f43f5e', '#0284c7', '#059669', '#d97706', '#7c3aed', '#db2777',
  '#0d9488', '#4f46e5', '#ea580c', '#65a30d', '#e11d48', '#475569'
];

const LEAGUE_FORMAT_LABELS = {
  team_league: '🚩 팀별 풀리그전',
  indiv_league: '🎾 개인별 풀리그전',
  team_tournament: '👑 팀별 토너먼트',
  indiv_tournament: '🏅 개인별 토너먼트'
};

let leaguePlayersDraft = new Set();

function isTournamentFormat(format) {
  return format === 'team_tournament' || format === 'indiv_tournament';
}

function isTeamLeagueFormat(format) {
  return format === 'team_league' || format === 'team_tournament';
}

function getLeagueTeamSourceGroups(cls, sourceId) {
  if (sourceId && sourceId !== 'current') {
    const preset = (cls.matching.savedPresets || []).find((p) => p.id === sourceId);
    if (preset && Array.isArray(preset.groups)) return preset.groups;
  }
  return cls.matching.groups || [];
}

function buildLeagueEntries(cls, format, sourceId) {
  const studentMap = new Map(cls.students.map((s) => [s.id, s]));

  if (isTeamLeagueFormat(format)) {
    return getLeagueTeamSourceGroups(cls, sourceId)
      .map((g, idx) => {
        const members = (g.studentIds || []).map((id) => studentMap.get(id)).filter(Boolean);
        return {
          id: `t${idx + 1}`,
          name: g.title || `${idx + 1}팀`,
          colorIdx: idx % LEAGUE_COLORS.length,
          sub: members.map((m) => m.name).join(', '),
          avatars: members.slice(0, 3).map((m) => m.avatar)
        };
      })
      .filter((e) => e.sub !== '');
  }

  let players = (cls.selectedLeaguePlayerIds || [])
    .map((id) => studentMap.get(id))
    .filter(Boolean);
  if (players.length === 0) {
    players = cls.students.filter((s) => s.attendance === '출석');
  }
  return players.map((s, idx) => ({
    id: s.id,
    name: `${s.number}번 ${s.name}`,
    colorIdx: idx % LEAGUE_COLORS.length,
    sub: '',
    avatars: [s.avatar]
  }));
}

function createRoundRobinMatches(entries) {
  const ids = entries.map((e) => e.id);
  if (ids.length < 2) return [];
  const list = [...ids];
  if (list.length % 2 === 1) list.push(null);
  const n = list.length;
  const matches = [];
  let seq = 1;
  for (let r = 0; r < n - 1; r++) {
    for (let i = 0; i < n / 2; i++) {
      const a = list[i];
      const b = list[n - 1 - i];
      if (a && b) {
        matches.push({
          id: `m${seq++}`,
          round: r + 1,
          roundLabel: `${r + 1}라운드`,
          homeId: a,
          awayId: b,
          homeScore: 0,
          awayScore: 0,
          finished: false
        });
      }
    }
    list.splice(1, 0, list.pop());
  }
  return matches;
}

function buildSeedOrder(size) {
  let arr = [1];
  while (arr.length < size) {
    const n = arr.length * 2;
    arr = arr.flatMap((s) => [s, n + 1 - s]);
  }
  return arr;
}

function getTournamentRoundLabel(playersLeft) {
  if (playersLeft <= 2) return '결승';
  return `${playersLeft}강`;
}

function createTournamentMatches(entries) {
  // 부전승·대진 위치가 번호/팀 순서에 쏠리지 않도록 참가자를 무작위로 섞어 시드 배정
  const ids = shuffleArray(entries.map((e) => e.id));
  if (ids.length < 2) return [];
  let size = 2;
  while (size < ids.length) size *= 2;
  const totalRounds = Math.log2(size);

  const slots = buildSeedOrder(size).map((seed) => (seed <= ids.length ? ids[seed - 1] : null));

  const matches = [];
  for (let r = 1; r <= totalRounds; r++) {
    const count = size / Math.pow(2, r);
    const playersLeft = size / Math.pow(2, r - 1);
    for (let i = 0; i < count; i++) {
      matches.push({
        id: `r${r}m${i}`,
        round: r,
        roundLabel: getTournamentRoundLabel(playersLeft),
        homeId: r === 1 ? slots[i * 2] : null,
        awayId: r === 1 ? slots[i * 2 + 1] : null,
        homeScore: 0,
        awayScore: 0,
        finished: false,
        bye: false,
        nextId: r < totalRounds ? `r${r + 1}m${Math.floor(i / 2)}` : null,
        nextSlot: i % 2 === 0 ? 'home' : 'away'
      });
    }
  }

  // 부전승(BYE) 자동 진출
  matches
    .filter((m) => m.round === 1 && (!m.homeId || !m.awayId))
    .forEach((m) => {
      const winnerId = m.homeId || m.awayId;
      if (!winnerId) return;
      m.bye = true;
      m.finished = true;
      advanceTournamentWinner(matches, m, winnerId);
    });

  return matches;
}

function advanceTournamentWinner(matches, match, winnerId) {
  if (!match.nextId) return;
  const next = matches.find((m) => m.id === match.nextId);
  if (!next) return;
  if (match.nextSlot === 'home') next.homeId = winnerId;
  else next.awayId = winnerId;
}

function clearTournamentDownstream(matches, match) {
  if (!match.nextId) return;
  const next = matches.find((m) => m.id === match.nextId);
  if (!next) return;
  if (match.nextSlot === 'home') next.homeId = null;
  else next.awayId = null;
  if (next.finished && !next.bye) {
    next.finished = false;
    next.homeScore = 0;
    next.awayScore = 0;
  }
  clearTournamentDownstream(matches, next);
}

function getMatchWinnerId(m) {
  if (!m || !m.finished) return null;
  if (m.bye) return m.homeId || m.awayId;
  if (m.homeScore > m.awayScore) return m.homeId;
  if (m.awayScore > m.homeScore) return m.awayId;
  return null;
}

function createLeagueObject(cls, { title, format, sourceId }) {
  const entries = buildLeagueEntries(cls, format, sourceId);
  const matches = isTournamentFormat(format)
    ? createTournamentMatches(entries)
    : createRoundRobinMatches(entries);
  return {
    id: `lg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: title || `${cls.name} ${LEAGUE_FORMAT_LABELS[format] || '대회'}`,
    format,
    entries,
    matches,
    createdAt: new Date().toISOString().slice(0, 10)
  };
}

function createSampleLeagueForClass(cls) {
  const hasTeams = Array.isArray(cls?.matching?.groups) && cls.matching.groups.length >= 2;
  const format = hasTeams ? 'team_league' : 'indiv_league';
  return createLeagueObject(cls, {
    title: `${cls.name} 학급 리그전 (예시)`,
    format,
    sourceId: 'current'
  });
}

function computeLeagueStats(league) {
  const stats = new Map();
  league.entries.forEach((e) => {
    stats.set(e.id, { entry: e, played: 0, win: 0, draw: 0, loss: 0, gf: 0, ga: 0, pts: 0, reached: 0 });
  });

  league.matches.forEach((m) => {
    [m.homeId, m.awayId].forEach((id) => {
      const s = id && stats.get(id);
      if (s) s.reached = Math.max(s.reached, m.round);
    });
    if (!m.finished || m.bye) return;
    const h = stats.get(m.homeId);
    const a = stats.get(m.awayId);
    if (!h || !a) return;
    h.played++;
    a.played++;
    h.gf += m.homeScore;
    h.ga += m.awayScore;
    a.gf += m.awayScore;
    a.ga += m.homeScore;
    if (m.homeScore > m.awayScore) {
      h.win++;
      a.loss++;
      h.pts += 3;
    } else if (m.homeScore < m.awayScore) {
      a.win++;
      h.loss++;
      a.pts += 3;
    } else {
      h.draw++;
      a.draw++;
      h.pts += 1;
      a.pts += 1;
    }
  });
  return [...stats.values()];
}

function getTournamentChampionId(league) {
  if (!isTournamentFormat(league.format) || league.matches.length === 0) return null;
  const maxRound = Math.max(...league.matches.map((m) => m.round));
  const finalMatch = league.matches.find((m) => m.round === maxRound);
  return getMatchWinnerId(finalMatch);
}

function getActiveLeague(cls) {
  return (cls.leagues || []).find((l) => l.id === cls.activeLeagueId) || null;
}

function renderLeagueEntryLabel(entry, colorHex) {
  if (!entry) return `<span style="color:#94a3b8; font-weight:800;">대기중 (이전 경기 승자)</span>`;
  const avatars = (entry.avatars || [])
    .map((src) => `<img class="avatar-circle avatar-sm" src="${src}" alt="" style="margin-left:-6px;">`)
    .join('');
  return `
    <span style="display:inline-flex; align-items:center; gap:6px; min-width:0;">
      <span style="display:inline-flex; padding-left:6px;">${avatars}</span>
      <span style="min-width:0;">
        <span style="display:block; color:${colorHex};">${escapeHtml(entry.name)}</span>
        ${entry.sub ? `<small style="display:block; color:#64748b; font-weight:700; font-size:0.7rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:150px;">${escapeHtml(entry.sub)}</small>` : ''}
      </span>
    </span>
  `;
}

function renderLeagueMatchCard(m, entryMap) {
  const home = entryMap.get(m.homeId);
  const away = entryMap.get(m.awayId);
  const winnerId = getMatchWinnerId(m);
  const disabled = m.finished ? 'disabled' : '';

  const competitor = (entry, side, score) => {
    const color = entry ? LEAGUE_COLORS[entry.colorIdx % LEAGUE_COLORS.length] : '#cbd5e1';
    const isWinner = m.finished && entry && winnerId === entry.id;
    const canScore = entry && !m.bye;
    return `
      <div class="match-competitor ${isWinner ? 'is-winner' : ''}" style="border-left:6px solid ${color};">
        ${renderLeagueEntryLabel(entry, color)}
        ${
          canScore
            ? `<div style="display:inline-flex; align-items:center; gap:4px; flex-shrink:0;">
                <button type="button" class="btn-counter minus" data-league-score-delta="-1" data-match-id="${m.id}" data-side="${side}" ${disabled}>-1</button>
                <input type="number" min="0" class="match-score-input" data-league-score-input data-match-id="${m.id}" data-side="${side}" value="${score}" ${disabled}>
                <button type="button" class="btn-counter plus" data-league-score-delta="1" data-match-id="${m.id}" data-side="${side}" ${disabled}>+1</button>
              </div>`
            : ''
        }
      </div>
    `;
  };

  return `
    <div class="league-match-card ${m.finished ? 'completed' : ''}">
      <span class="match-round-badge">${escapeHtml(m.roundLabel)}</span>
      <div class="match-versus-row">
        ${competitor(home, 'home', m.homeScore)}
        <span class="match-vs-label">VS</span>
        ${
          m.bye
            ? `<div class="match-competitor"><span style="color:#64748b;">부전승 (BYE)</span></div>`
            : competitor(away, 'away', m.awayScore)
        }
      </div>
      ${
        m.bye
          ? `<span class="badge-mini present">자동 진출</span>`
          : `<button type="button" class="btn ${m.finished ? 'btn-outline' : 'btn-primary'} btn-compact" data-league-match-done="${m.id}">
              ${m.finished ? '✅ 종료됨 (수정하기)' : '▶ 경기 종료 (결과 확정)'}
            </button>`
      }
    </div>
  `;
}

function renderLeagueStandings(league) {
  const bannerEl = document.getElementById('league-champion-banner');
  const containerEl = document.getElementById('league-standings-container');
  if (!bannerEl || !containerEl) return;

  if (!league) {
    bannerEl.innerHTML = '';
    containerEl.innerHTML = '';
    return;
  }

  const stats = computeLeagueStats(league);
  const isTour = isTournamentFormat(league.format);
  const playable = league.matches.filter((m) => !m.bye);
  const allDone = playable.length > 0 && playable.every((m) => m.finished);
  const anyDone = playable.some((m) => m.finished);

  let rows;
  if (isTour) {
    const championId = getTournamentChampionId(league);
    const eliminated = new Set();
    league.matches.forEach((m) => {
      if (!m.finished || m.bye) return;
      const w = getMatchWinnerId(m);
      const loser = w === m.homeId ? m.awayId : m.homeId;
      if (loser) eliminated.add(loser);
    });
    rows = stats
      .map((s) => ({
        ...s,
        status: s.entry.id === championId ? 'champion' : eliminated.has(s.entry.id) ? 'out' : 'alive'
      }))
      .sort((a, b) => {
        const rank = (x) => (x.status === 'champion' ? 2 : x.status === 'alive' ? 1 : 0);
        return rank(b) - rank(a) || b.reached - a.reached || b.win - a.win || (b.gf - b.ga) - (a.gf - a.ga);
      });

    const champ = rows.find((r) => r.status === 'champion');
    bannerEl.innerHTML = champ
      ? `<span>👑 최종 우승: ${escapeHtml(champ.entry.name)}</span><span>🎉 축하합니다!</span>`
      : '';
  } else {
    rows = stats.sort(
      (a, b) =>
        b.pts - a.pts ||
        (b.gf - b.ga) - (a.gf - a.ga) ||
        b.gf - a.gf ||
        a.entry.name.localeCompare(b.entry.name, 'ko')
    );
    const leader = rows[0];
    bannerEl.innerHTML =
      leader && anyDone
        ? `<span>${allDone ? '🏆 최종 우승' : '🥇 현재 선두'}: ${escapeHtml(leader.entry.name)}</span><span>승점 ${leader.pts}</span>`
        : '';
  }

  if (rows.length === 0) {
    containerEl.innerHTML = `<div style="padding:14px; color:#64748b; font-weight:700;">참가 팀/선수가 없습니다.</div>`;
    return;
  }

  const medal = (idx) => {
    const cls = idx < 3 ? `rank-${idx + 1}` : '';
    const label = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : String(idx + 1);
    return `<span class="rank-medal-badge ${cls}">${label}</span>`;
  };

  const nameCell = (e) =>
    `<span style="display:inline-flex; align-items:center; gap:6px; font-weight:900; color:${LEAGUE_COLORS[e.colorIdx % LEAGUE_COLORS.length]};">${escapeHtml(e.name)}</span>`;

  if (isTour) {
    const statusLabel = { champion: '👑 우승', alive: '⚔️ 진행중', out: '탈락' };
    containerEl.innerHTML = `
      <table class="data-table">
        <thead><tr><th>순위</th><th style="text-align:left;">팀/선수</th><th>도달 라운드</th><th>승</th><th>패</th><th>득점</th><th>실점</th><th>상태</th></tr></thead>
        <tbody>
          ${rows
            .map((r, idx) => {
              const roundLabel =
                league.matches.find((m) => m.round === r.reached)?.roundLabel || '-';
              return `<tr>
                <td>${medal(idx)}</td>
                <td style="text-align:left;">${nameCell(r.entry)}</td>
                <td>${escapeHtml(roundLabel)}</td>
                <td>${r.win}</td><td>${r.loss}</td><td>${r.gf}</td><td>${r.ga}</td>
                <td><strong>${statusLabel[r.status]}</strong></td>
              </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    `;
    return;
  }

  containerEl.innerHTML = `
    <table class="data-table">
      <thead><tr><th>순위</th><th style="text-align:left;">팀/선수</th><th>경기</th><th>승</th><th>무</th><th>패</th><th>득점</th><th>실점</th><th>득실차</th><th>승점</th></tr></thead>
      <tbody>
        ${rows
          .map((r, idx) => {
            const gd = r.gf - r.ga;
            return `<tr>
              <td>${medal(idx)}</td>
              <td style="text-align:left;">${nameCell(r.entry)}</td>
              <td>${r.played}</td><td>${r.win}</td><td>${r.draw}</td><td>${r.loss}</td>
              <td>${r.gf}</td><td>${r.ga}</td>
              <td>${gd > 0 ? `+${gd}` : gd}</td>
              <td><strong>${r.pts}</strong></td>
            </tr>`;
          })
          .join('')}
      </tbody>
    </table>
    <p style="margin-top:8px; font-size:0.78rem; color:#64748b; font-weight:700;">승점 규칙: 승 3점 · 무 1점 · 패 0점 / 승점 → 득실차 → 득점 순으로 순위가 결정됩니다.</p>
  `;
}

function updateLeagueToolbarVisibility() {
  const formatSel = document.getElementById('select-league-format');
  const format = formatSel?.value || 'team_league';
  const teamSrc = document.getElementById('select-league-team-source');
  const playersBtn = document.getElementById('btn-select-league-players');
  if (teamSrc) teamSrc.style.display = isTeamLeagueFormat(format) ? '' : 'none';
  if (playersBtn) playersBtn.style.display = isTeamLeagueFormat(format) ? 'none' : '';
}

function renderLeagueTab() {
  const cls = getCurrentClass();
  if (!cls) return;
  ensureClassV5Defaults(cls);

  // 저장된 대회 드롭다운
  const savedSel = document.getElementById('select-saved-league');
  if (savedSel) {
    savedSel.innerHTML =
      cls.leagues.length === 0
        ? `<option value="">저장된 대회 없음</option>`
        : cls.leagues
            .map(
              (l) =>
                `<option value="${l.id}" ${l.id === cls.activeLeagueId ? 'selected' : ''}>${escapeHtml(l.title)} (${escapeHtml(l.createdAt || '')})</option>`
            )
            .join('');
  }

  // 팀 소스 드롭다운 (선택값 유지)
  const srcSel = document.getElementById('select-league-team-source');
  if (srcSel) {
    const prev = srcSel.value || 'current';
    srcSel.innerHTML =
      `<option value="current">현재 매칭된 팀 사용</option>` +
      (cls.matching.savedPresets || [])
        .map((p) => `<option value="${p.id}">📂 저장된 팀: ${escapeHtml(p.name)}</option>`)
        .join('');
    srcSel.value = [...srcSel.options].some((o) => o.value === prev) ? prev : 'current';
  }

  const playerCountEl = document.getElementById('league-player-count');
  if (playerCountEl) {
    const n = (cls.selectedLeaguePlayerIds || []).length;
    playerCountEl.textContent = n > 0 ? `${n}명` : '전체';
  }
  updateLeagueToolbarVisibility();

  const league = getActiveLeague(cls);
  const titleEl = document.getElementById('league-active-title');
  const progressEl = document.getElementById('league-progress-badge');
  const container = document.getElementById('league-matches-container');
  if (!container) return;

  if (!league) {
    if (titleEl) titleEl.textContent = '🏆 진행중인 대회가 없습니다';
    if (progressEl) progressEl.textContent = '0 / 0 경기 완료';
    container.innerHTML = `<div class="panel-card"><p style="font-weight:800; color:#475569;">상단에서 대회 방식을 선택하고 [🏆 새 대회 대진표 생성] 버튼을 눌러 시작하세요.</p></div>`;
    renderLeagueStandings(null);
    return;
  }

  const playable = league.matches.filter((m) => !m.bye);
  const doneCount = playable.filter((m) => m.finished).length;
  if (titleEl) titleEl.textContent = `🏆 ${league.title} · ${LEAGUE_FORMAT_LABELS[league.format] || ''}`;
  if (progressEl) progressEl.textContent = `${doneCount} / ${playable.length} 경기 완료`;

  const entryMap = new Map(league.entries.map((e) => [e.id, e]));

  if (league.matches.length === 0) {
    container.innerHTML = `<div class="panel-card"><p style="font-weight:800; color:#475569;">참가 팀/선수가 2개 미만이라 대진표가 없습니다. 팀을 먼저 구성하거나 참가 학생을 선택해 주세요.</p></div>`;
  } else if (isTournamentFormat(league.format)) {
    const maxRound = Math.max(...league.matches.map((m) => m.round));
    const cols = [];
    for (let r = 1; r <= maxRound; r++) {
      const ms = league.matches.filter((m) => m.round === r);
      cols.push(`
        <div class="tournament-round-col">
          <div class="tournament-round-title">${escapeHtml(ms[0]?.roundLabel || `${r}라운드`)}</div>
          ${ms.map((m) => renderLeagueMatchCard(m, entryMap)).join('')}
        </div>
      `);
    }
    container.innerHTML = `<div class="tournament-bracket-wrap">${cols.join('')}</div>`;
  } else {
    container.innerHTML = league.matches.map((m) => renderLeagueMatchCard(m, entryMap)).join('');
  }

  renderLeagueStandings(league);
}

function openLeaguePlayersModal() {
  const cls = getCurrentClass();
  const modal = document.getElementById('league-players-modal');
  if (!cls || !modal) return;
  leaguePlayersDraft = new Set(cls.selectedLeaguePlayerIds || []);
  renderLeaguePlayersPicker();
  modal.hidden = false;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
}

function closeLeaguePlayersModal() {
  const modal = document.getElementById('league-players-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
}

function renderLeaguePlayersPicker() {
  const cls = getCurrentClass();
  const picker = document.getElementById('league-players-picker');
  if (!cls || !picker) return;
  picker.innerHTML = [...cls.students]
    .sort((a, b) => a.number - b.number)
    .map(
      (s) =>
        `<button type="button" class="student-pick-chip ${leaguePlayersDraft.has(s.id) ? 'selected' : ''}" data-league-player-id="${s.id}">${s.number}번 ${escapeHtml(s.name)}</button>`
    )
    .join('');
}

function bindLeagueEvents() {
  const on = (id, evt, fn) => document.getElementById(id)?.addEventListener(evt, fn);

  on('select-league-format', 'change', updateLeagueToolbarVisibility);

  on('btn-create-league', 'click', () => {
    const cls = getCurrentClass();
    if (!cls) return;
    const format = document.getElementById('select-league-format')?.value || 'team_league';
    const sourceId = document.getElementById('select-league-team-source')?.value || 'current';
    const titleInput = document.getElementById('input-league-title');
    const league = createLeagueObject(cls, {
      title: titleInput?.value.trim() || '',
      format,
      sourceId
    });
    if (league.entries.length < 2) {
      showToast(
        isTeamLeagueFormat(format)
          ? '⚠️ 팀이 2개 이상 필요합니다. [출결 · 팀 매칭] 탭에서 팀을 먼저 구성해 주세요.'
          : '⚠️ 참가 학생을 2명 이상 선택해 주세요.'
      );
      return;
    }
    cls.leagues.push(league);
    cls.activeLeagueId = league.id;
    if (titleInput) titleInput.value = '';
    saveState();
    renderLeagueTab();
    showToast(`🏆 '${league.title}' 대진표가 생성되었습니다! (총 ${league.matches.filter((m) => !m.bye).length}경기)`);
  });

  on('select-saved-league', 'change', (e) => {
    const cls = getCurrentClass();
    if (!cls || !e.target.value) return;
    cls.activeLeagueId = e.target.value;
    saveState();
    renderLeagueTab();
  });

  on('btn-delete-league', 'click', () => {
    const cls = getCurrentClass();
    const league = cls && getActiveLeague(cls);
    if (!league) {
      showToast('삭제할 대회가 없습니다.');
      return;
    }
    openConfirmModal({
      icon: '🏆',
      title: `'${league.title}' 대회를 삭제하시겠습니까?`,
      desc: '대진표와 입력된 모든 경기 결과가 삭제되며 되돌릴 수 없습니다.',
      okText: '확인 (삭제)',
      onConfirm: () => {
        cls.leagues = cls.leagues.filter((l) => l.id !== league.id);
        cls.activeLeagueId = cls.leagues[0]?.id || null;
        saveState();
        renderLeagueTab();
        showToast('🗑️ 대회가 삭제되었습니다.');
      }
    });
  });

  const matchesEl = document.getElementById('league-matches-container');
  if (matchesEl) {
    matchesEl.addEventListener('click', (e) => {
      const cls = getCurrentClass();
      const league = cls && getActiveLeague(cls);
      if (!league) return;

      const deltaBtn = e.target.closest('[data-league-score-delta]');
      if (deltaBtn && !deltaBtn.disabled) {
        const m = league.matches.find((x) => x.id === deltaBtn.dataset.matchId);
        if (!m || m.finished) return;
        const key = deltaBtn.dataset.side === 'home' ? 'homeScore' : 'awayScore';
        m[key] = Math.max(0, Number(m[key] || 0) + Number(deltaBtn.dataset.leagueScoreDelta));
        saveState();
        renderLeagueTab();
        return;
      }

      const doneBtn = e.target.closest('[data-league-match-done]');
      if (doneBtn) {
        const m = league.matches.find((x) => x.id === doneBtn.dataset.leagueMatchDone);
        if (!m || m.bye) return;
        const isTour = isTournamentFormat(league.format);

        if (m.finished) {
          m.finished = false;
          if (isTour) clearTournamentDownstream(league.matches, m);
        } else {
          if (!m.homeId || !m.awayId) {
            showToast('⚠️ 상대가 아직 정해지지 않았습니다. 이전 라운드를 먼저 끝내 주세요.');
            return;
          }
          if (isTour && m.homeScore === m.awayScore) {
            showToast('⚠️ 토너먼트는 무승부 없이 승패가 갈려야 합니다. 점수를 확인해 주세요.');
            return;
          }
          m.finished = true;
          if (isTour) advanceTournamentWinner(league.matches, m, getMatchWinnerId(m));
        }
        saveState();
        renderLeagueTab();
      }
    });

    matchesEl.addEventListener('input', (e) => {
      const input = e.target.closest('[data-league-score-input]');
      if (!input) return;
      const cls = getCurrentClass();
      const league = cls && getActiveLeague(cls);
      const m = league?.matches.find((x) => x.id === input.dataset.matchId);
      if (!m || m.finished) return;
      const key = input.dataset.side === 'home' ? 'homeScore' : 'awayScore';
      m[key] = Math.max(0, Math.floor(Number(input.value) || 0));
      saveState();
    });
  }

  // 개인전 참가 학생 선택 모달
  on('btn-select-league-players', 'click', openLeaguePlayersModal);
  on('btn-league-players-close', 'click', closeLeaguePlayersModal);
  on('league-players-modal', 'click', (e) => {
    if (e.target.id === 'league-players-modal') closeLeaguePlayersModal();
  });
  on('league-players-picker', 'click', (e) => {
    const chip = e.target.closest('[data-league-player-id]');
    if (!chip) return;
    const id = chip.dataset.leaguePlayerId;
    if (leaguePlayersDraft.has(id)) leaguePlayersDraft.delete(id);
    else leaguePlayersDraft.add(id);
    chip.classList.toggle('selected', leaguePlayersDraft.has(id));
  });
  on('btn-league-players-all', 'click', () => {
    const cls = getCurrentClass();
    if (!cls) return;
    if (leaguePlayersDraft.size === cls.students.length) leaguePlayersDraft.clear();
    else leaguePlayersDraft = new Set(cls.students.map((s) => s.id));
    renderLeaguePlayersPicker();
  });
  on('btn-league-players-apply', 'click', () => {
    const cls = getCurrentClass();
    if (!cls) return;
    if (leaguePlayersDraft.size < 2) {
      showToast('⚠️ 참가 학생을 2명 이상 선택해 주세요.');
      return;
    }
    cls.selectedLeaguePlayerIds = [...leaguePlayersDraft];
    saveState();
    closeLeaguePlayersModal();
    renderLeagueTab();
    showToast(`👥 개인전 참가 학생 ${cls.selectedLeaguePlayerIds.length}명이 선택되었습니다.`);
  });
}

// ============================================================================
// 12. 전체 렌더링 및 이벤트 바인딩
// ============================================================================
function renderAll() {
  renderClassSelector();
  renderAttendanceTab();
  renderMatchingTab();
  renderRecordsTab();
  renderStudentPortalTab();
  renderSettingsTab();
  renderLeagueTab();
}

function requestDeleteClass(classId) {
  if (state.classes.length <= 1) {
    showToast('⚠️ 최소 1개 이상의 학급은 유지되어야 합니다.');
    return;
  }
  const target = state.classes.find((c) => c.id === classId);
  if (!target) return;

  openPinAuthModal({
    mode: 'teacher_confirm_action',
    customTitle: `'${target.name}' 학급 삭제 – 교사 PIN 입력`,
    customDesc: `${target.name} (${target.students.length}명)의 학생 명단, 출결, 수행평가, PAPS 기록이 모두 삭제되며 되돌릴 수 없습니다. 교사 4자리 PIN을 입력하면 삭제됩니다.`,
    onSuccess: () => {
      state.classes = state.classes.filter((c) => c.id !== classId);
      if (state.currentClassId === classId) {
        state.currentClassId = state.classes[0].id;
      }
      saveState();
      renderAll();
      showToast(`🗑️ ${target.name}이 삭제되었습니다.`);
    }
  });
}

function requestDeleteEvalEvent(eventName) {
  const cls = getCurrentClass();
  if (!cls || !eventName) return;
  if (cls.assessmentEvents.length <= 1) {
    showToast('⚠️ 최소 1개 이상의 수행평가 종목은 유지되어야 합니다.');
    return;
  }

  openConfirmModal({
    icon: '🎯',
    title: `'${eventName}' 수행평가 종목을 삭제하시겠습니까?`,
    desc: `${cls.name}의 '${eventName}' 종목과 학생별 입력 점수가 삭제됩니다. (되돌릴 수 없습니다)`,
    okText: '확인 (삭제)',
    onConfirm: () => {
      cls.assessmentEvents = cls.assessmentEvents.filter((ev) => ev !== eventName);
      cls.students.forEach((std) => {
        if (std.assessments && eventName in std.assessments) {
          delete std.assessments[eventName];
        }
      });
      if (cls.currentEvent === eventName) {
        cls.currentEvent = cls.assessmentEvents[0] || DEFAULT_EVENTS[0];
      }
      if (cls.matching?.strategy === 'balance') {
        generateMatchingGroupsForClass(cls);
      }
      saveState();
      renderAll();
      showToast(`🗑️ '${eventName}' 종목이 삭제되었습니다.`);
    }
  });
}

function bindTeacherEvents() {
  // 공통 컨펌 모달 이벤트 바인딩 (취소 / 확인 / 배경 클릭 / Escape 키)
  const confirmModal = document.getElementById('confirm-modal');
  const btnConfirmCancel = document.getElementById('btn-confirm-cancel');
  const btnConfirmOk = document.getElementById('btn-confirm-ok');

  if (btnConfirmCancel) {
    btnConfirmCancel.addEventListener('click', () => {
      closeConfirmModal();
    });
  }

  if (btnConfirmOk) {
    btnConfirmOk.addEventListener('click', () => {
      const callback = pendingConfirmCallback;
      closeConfirmModal();
      if (typeof callback === 'function') {
        callback();
      }
    });
  }

  if (confirmModal) {
    confirmModal.addEventListener('click', (e) => {
      if (e.target === confirmModal) {
        closeConfirmModal();
      }
    });
  }

  // 4자리 PIN 인증 키패드 모달 이벤트 바인딩
  const pinModal = document.getElementById('pin-auth-modal');
  const pinKeypad = document.getElementById('pin-keypad');
  const btnPinCancel = document.getElementById('btn-pin-cancel');
  const btnPinSubmit = document.getElementById('btn-pin-submit');

  if (pinKeypad) {
    pinKeypad.addEventListener('click', (e) => {
      const keyBtn = e.target.closest('[data-pin-key]');
      if (keyBtn) {
        handlePinKeyInput(keyBtn.dataset.pinKey, false);
        return;
      }
      const actionBtn = e.target.closest('[data-pin-action]');
      if (actionBtn) {
        handlePinKeyInput(actionBtn.dataset.pinAction, true);
      }
    });
  }

  if (btnPinCancel) {
    btnPinCancel.addEventListener('click', () => {
      closePinAuthModal();
    });
  }

  if (btnPinSubmit) {
    btnPinSubmit.addEventListener('click', () => {
      handlePinSubmit();
    });
  }

  if (pinModal) {
    pinModal.addEventListener('click', (e) => {
      if (e.target === pinModal) {
        closePinAuthModal();
      }
    });
  }

  // 키오스크 잠금 모드 토글 버튼 (헤더 & 탭 4 배너)
  const btnHeaderKioskLock = document.getElementById('btn-header-kiosk-lock');
  if (btnHeaderKioskLock) {
    btnHeaderKioskLock.addEventListener('click', () => {
      requestToggleKioskLock();
    });
  }

  const btnBannerKioskLock = document.getElementById('btn-kiosk-lock-banner');
  if (btnBannerKioskLock) {
    btnBannerKioskLock.addEventListener('click', () => {
      requestToggleKioskLock();
    });
  }

  document.addEventListener('keydown', (e) => {
    // PIN 모달이 열려 있을 때 숫자 키보드 지원
    if (pinModal && !pinModal.classList.contains('hidden')) {
      if (e.key === 'Escape') {
        closePinAuthModal();
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        handlePinKeyInput('backspace', true);
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        handlePinSubmit();
        return;
      }
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        handlePinKeyInput(e.key, false);
        return;
      }
    }

    if (e.key === 'Escape') {
      if (confirmModal && !confirmModal.classList.contains('hidden')) {
        closeConfirmModal();
        return;
      }
      const stdModal = document.getElementById('student-detail-modal');
      if (stdModal && !stdModal.hidden) {
        stdModal.hidden = true;
      }
    }
  });

  // 수행평가 종목 삭제 동적 트리거 ([data-delete-eval]) 위임 처리
  document.addEventListener('click', (e) => {
    const delEvalBtn = e.target.closest('[data-delete-eval]');
    if (!delEvalBtn) return;
    const evName = delEvalBtn.dataset.deleteEval || getCurrentClass()?.currentEvent;
    requestDeleteEvalEvent(evName);
  });

  document.getElementById('header-class-select').addEventListener('change', (e) => {
    if (state.kioskLocked) {
      e.target.value = state.currentClassId;
      openPinAuthModal({ mode: 'teacher_unlock' });
      return;
    }
    state.currentClassId = e.target.value;
    saveState();
    renderAll();
    const cls = getCurrentClass();
    showToast(`🏫 ${cls.name} (고${getNormalizedGrade(cls.grade)} 여학생 PAPS 기준)으로 전환되었습니다.`);
  });

  document.querySelectorAll('.nav-tab').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      const targetId = tabBtn.dataset.tab;
      if (state.kioskLocked && targetId !== 'tab-student-portal') {
        openPinAuthModal({ mode: 'teacher_unlock' });
        return;
      }
      activateTabById(targetId);
    });
  });

  const attendanceGrid = document.getElementById('attendance-grid');
  attendanceGrid.addEventListener('click', (e) => {
    if (e.target.closest('.patient-note-input')) return;
    const avatarTrigger = e.target.closest('[data-avatar-id]');
    if (avatarTrigger) {
      e.stopPropagation();
      openStudentDetailModal(avatarTrigger.dataset.avatarId);
      return;
    }
    const card = e.target.closest('.student-card');
    if (!card) return;
    toggleStudentAttendance(card.dataset.id);
  });

  attendanceGrid.addEventListener('input', (e) => {
    const noteInput = e.target.closest('.patient-note-input');
    if (!noteInput) return;
    const cls = getCurrentClass();
    const std = cls.students.find((s) => s.id === noteInput.dataset.noteId);
    if (std) {
      std.patientNote = noteInput.value;
      saveState();
      renderMatchingTab();
    }
  });

  document.getElementById('match-mode-group').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const cls = getCurrentClass();
    cls.matching.mode = btn.dataset.mode;
    generateMatchingGroupsForClass(cls);
    saveState();
    renderMatchingTab();
  });

  document.getElementById('group-size-buttons').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const cls = getCurrentClass();
    cls.matching.groupSize = Number(btn.dataset.size);
    generateMatchingGroupsForClass(cls);
    saveState();
    renderMatchingTab();
  });

  document.getElementById('team-count-buttons').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const cls = getCurrentClass();
    cls.matching.teamCount = Number(btn.dataset.count);
    generateMatchingGroupsForClass(cls);
    saveState();
    renderMatchingTab();
  });

  // 밸런스 매칭 기준 선택 변경
  const balanceCriteriaSelect = document.getElementById('balance-criteria-select');
  if (balanceCriteriaSelect) {
    balanceCriteriaSelect.addEventListener('change', (e) => {
      const cls = getCurrentClass();
      const newCriteria = e.target.value;
      cls.matching.balanceCriteria = newCriteria;
      if (cls.matching.strategy === 'balance') {
        generateMatchingGroupsForClass(cls, {
          strategy: 'balance',
          balanceCriteria: newCriteria
        });
        showToast(`⚖️ '${getBalanceCriteriaLabel(newCriteria)}' 기준으로 실력 밸런스 재매칭이 완료되었습니다!`);
      }
      saveState();
      renderMatchingTab();
    });
  }

  // 실력 밸런스 매칭 실행 버튼
  const btnBalanceMatch = document.getElementById('btn-balance-match');
  if (btnBalanceMatch) {
    btnBalanceMatch.addEventListener('click', () => {
      const cls = getCurrentClass();
      const selectedCriteria =
        balanceCriteriaSelect?.value || cls.matching.balanceCriteria || 'paps_total';
      cls.matching.strategy = 'balance';
      cls.matching.balanceCriteria = selectedCriteria;
      generateMatchingGroupsForClass(cls, {
        strategy: 'balance',
        balanceCriteria: selectedCriteria
      });
      saveState();
      renderMatchingTab();
      showToast('⚖️ 실력 밸런스 매칭이 완료되었습니다!');
    });
  }

  // 랜덤 매칭 실행 버튼
  document.getElementById('btn-run-match').addEventListener('click', () => {
    const cls = getCurrentClass();
    cls.matching.strategy = 'random';
    generateMatchingGroupsForClass(cls, { strategy: 'random' });
    saveState();
    renderMatchingTab();
    showToast('🎲 출석 학생 기준으로 새로운 랜덤 매칭이 완료되었습니다!');
  });

  const matchingBoard = document.getElementById('matching-board');
  let draggedPlayerId = null;

  matchingBoard.addEventListener('click', (e) => {
    const slot = e.target.closest('.player-slot');
    if (!slot) return;
    const cls = getCurrentClass();
    const clickedId = slot.dataset.playerId;

    if (!cls.matching.selectedSwapId) {
      cls.matching.selectedSwapId = clickedId;
      renderMatchingTab();
    } else if (cls.matching.selectedSwapId === clickedId) {
      cls.matching.selectedSwapId = null;
      renderMatchingTab();
    } else {
      swapMatchedStudents(cls.matching.selectedSwapId, clickedId);
    }
  });

  matchingBoard.addEventListener('dragstart', (e) => {
    const slot = e.target.closest('.player-slot');
    if (!slot) return;
    draggedPlayerId = slot.dataset.playerId;
    e.dataTransfer.effectAllowed = 'move';
  });

  matchingBoard.addEventListener('dragover', (e) => {
    const slot = e.target.closest('.player-slot');
    if (!slot) return;
    e.preventDefault();
    slot.classList.add('drag-over');
  });

  matchingBoard.addEventListener('dragleave', (e) => {
    const slot = e.target.closest('.player-slot');
    if (slot) slot.classList.remove('drag-over');
  });

  matchingBoard.addEventListener('drop', (e) => {
    const slot = e.target.closest('.player-slot');
    if (!slot) return;
    e.preventDefault();
    slot.classList.remove('drag-over');
    const targetPlayerId = slot.dataset.playerId;
    if (draggedPlayerId && targetPlayerId && draggedPlayerId !== targetPlayerId) {
      swapMatchedStudents(draggedPlayerId, targetPlayerId);
    }
    draggedPlayerId = null;
  });

  document.getElementById('record-subtab-group').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const subtab = btn.dataset.subtab;

    document.querySelectorAll('#record-subtab-group .seg-btn').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });

    document.getElementById('subview-assessment').classList.toggle('active', subtab === 'assessment');
    document.getElementById('subview-all-assessments')?.classList.toggle('active', subtab === 'all-assessments');
    document.getElementById('subview-paps').classList.toggle('active', subtab === 'paps');
    document.getElementById('assessment-controls').style.display =
      subtab === 'assessment' ? 'flex' : 'none';
    if (subtab === 'all-assessments') renderAllAssessmentsSubview(getCurrentClass());
  });

  // PAPS 기준표 학년 탭 전환 및 접기/펼치기
  document.getElementById('paps-std-grade-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-std-grade]');
    if (!btn) return;
    state.papsStandardViewGrade = btn.dataset.stdGrade;
    state.papsStandardCollapsed = false;
    saveState();
    renderPapsStandardBoard();
  });

  document.getElementById('btn-toggle-paps-standard').addEventListener('click', () => {
    state.papsStandardCollapsed = !state.papsStandardCollapsed;
    saveState();
    renderPapsStandardBoard();
  });

  document.getElementById('select-assessment-event').addEventListener('change', (e) => {
    const cls = getCurrentClass();
    cls.currentEvent = e.target.value;
    saveState();
    renderRecordsTab();
    renderMatchingTab();
  });

  document.getElementById('btn-add-event').addEventListener('click', () => {
    const cls = getCurrentClass();
    const input = document.getElementById('input-new-event');
    const name = input.value.trim();
    if (!name) {
      showToast('추가할 수행평가 종목명을 입력해 주세요.');
      return;
    }
    if (!cls.assessmentEvents.includes(name)) {
      cls.assessmentEvents.push(name);
      cls.students.forEach((std) => {
        if (!std.assessments[name]) {
          std.assessments[name] = { score: 0, memo: '' };
        }
      });
    }
    cls.currentEvent = name;
    input.value = '';
    saveState();
    renderAll();
    showToast(`'${name}' 종목이 추가되었습니다.`);
  });

  document.getElementById('btn-filter-untested').addEventListener('click', () => {
    state.filterUntestedOnly = !state.filterUntestedOnly;
    saveState();
    renderRecordsTab();
  });

  const assessTbody = document.getElementById('assessment-tbody');
  assessTbody.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const cls = getCurrentClass();
    const action = btn.dataset.action;
    const std = cls.students.find((s) => s.id === btn.dataset.id);
    if (!std) return;

    const ev = cls.currentEvent;
    if (!std.assessments[ev]) std.assessments[ev] = { score: 0, memo: '' };

    if (action === 'score-plus') {
      std.assessments[ev].score = Number(std.assessments[ev].score || 0) + 1;
      saveState();
      renderRecordsTab();
      renderMatchingTab();
      renderStudentPortalTab();
    } else if (action === 'score-minus') {
      std.assessments[ev].score = Math.max(0, Number(std.assessments[ev].score || 0) - 1);
      saveState();
      renderRecordsTab();
      renderMatchingTab();
      renderStudentPortalTab();
    }
  });

  assessTbody.addEventListener('input', (e) => {
    const target = e.target;
    const cls = getCurrentClass();
    const std = cls.students.find((s) => s.id === target.dataset.id);
    if (!std) return;

    const ev = cls.currentEvent;
    if (!std.assessments[ev]) std.assessments[ev] = { score: 0, memo: '' };

    if (target.dataset.action === 'score-input') {
      std.assessments[ev].score = Number(target.value || 0);
      saveState();
      renderMatchingTab();
      renderStudentPortalTab();
    } else if (target.dataset.action === 'assess-memo') {
      std.assessments[ev].memo = target.value;
      saveState();
    }
  });

  const papsTbody = document.getElementById('paps-tbody');
  papsTbody.addEventListener('input', (e) => {
    const input = e.target.closest('.paps-input');
    if (!input) return;

    const cls = getCurrentClass();
    const classGrade = getNormalizedGrade(cls.grade);
    const metric = input.dataset.paps;
    const std = cls.students.find((s) => s.id === input.dataset.id);
    if (!std) return;

    std.paps[metric] = input.value === '' ? '' : Number(input.value);
    saveState();

    const badgeEl = papsTbody.querySelector(`[data-badge="${metric}-${std.id}"]`);
    const result = evaluateGirlsPapsGrade(metric, std.paps[metric], classGrade);
    if (badgeEl) {
      badgeEl.className = `paps-grade-badge ${result.css}`;
      badgeEl.textContent = result.label;
    }

    const overallEl = papsTbody.querySelector(`[data-badge="overall-${std.id}"]`);
    if (overallEl) {
      const validGrades = ['shuttleRun', 'sitAndReach', 'gripStrength', 'standingLongJump']
        .map((m) => evaluateGirlsPapsGrade(m, std.paps[m], classGrade).grade)
        .filter((g) => g !== null);
      const avg =
        validGrades.length > 0
          ? Math.round(validGrades.reduce((a, b) => a + b, 0) / validGrades.length)
          : null;
      overallEl.className = `paps-grade-badge ${avg ? `paps-g${avg}` : 'paps-none'}`;
      overallEl.textContent = avg ? `종합 ${avg}등급` : '미산출';
    }

    renderMatchingTab();
  });

  document.getElementById('student-portal-grid').addEventListener('click', (e) => {
    const kioskBtn = e.target.closest('[data-kiosk-student]');
    if (kioskBtn) {
      requestOpenStudentKiosk(kioskBtn.dataset.kioskStudent);
      return;
    }
    const btn = e.target.closest('[data-portal-open]');
    if (btn) {
      requestOpenStudentKiosk(btn.dataset.portalOpen);
    }
  });

  document.getElementById('btn-randomize-all-avatars').addEventListener('click', () => {
    if (state.kioskLocked) {
      openPinAuthModal({ mode: 'teacher_unlock' });
      return;
    }
    const cls = getCurrentClass();
    cls.students.forEach((std) => {
      std.avatarParts = {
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
      std.avatar = buildAvatarSvgFromParts(std.avatarParts);
    });
    saveState();
    renderAll();
    showToast('✨ 우리 반 전체 학생 캐릭터가 개성 만점 스타일로 리프레시되었습니다!');
  });

  document.getElementById('btn-close-student-modal').addEventListener('click', () => {
    document.getElementById('student-detail-modal').hidden = true;
    activeModalStudentId = null;
  });

  document.getElementById('student-detail-modal').addEventListener('click', (e) => {
    if (e.target.id === 'student-detail-modal') {
      document.getElementById('student-detail-modal').hidden = true;
      activeModalStudentId = null;
    }
  });

  const btnChangeMyPin = document.getElementById('btn-change-my-pin');
  if (btnChangeMyPin) {
    btnChangeMyPin.addEventListener('click', () => {
      if (!activeModalStudentId) return;
      openPinAuthModal({ mode: 'student_change', studentId: activeModalStudentId });
    });
  }

  const modalStudentSubtabs = document.getElementById('modal-student-subtabs');
  if (modalStudentSubtabs) {
    modalStudentSubtabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-std-modal-tab]');
      if (!btn) return;
      setModalStudentSubtab(btn.dataset.stdModalTab);
    });
  }

  const modalPapsStdGradeTabs = document.getElementById('modal-paps-std-grade-tabs');
  if (modalPapsStdGradeTabs) {
    modalPapsStdGradeTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-modal-std-grade]');
      if (!btn || !activeModalStudentId) return;
      modalPapsStdGradeMode = btn.dataset.modalStdGrade;
      modalPapsStdGradeTabs.querySelectorAll('[data-modal-std-grade]').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      const cls = getCurrentClass();
      const std = cls?.students.find((s) => s.id === activeModalStudentId);
      if (std && cls) {
        renderModalStudentPapsStandardTable(std, cls);
      }
    });
  }

  // 탭 5: 교사용 잠금 해제 PIN 저장 및 학생 PIN 전체 초기화
  const btnSaveTeacherPin = document.getElementById('btn-save-teacher-pin');
  if (btnSaveTeacherPin) {
    btnSaveTeacherPin.addEventListener('click', () => {
      const input = document.getElementById('input-teacher-pin');
      const val = String(input?.value || '').trim();
      if (!/^\d{4}$/.test(val)) {
        showToast('⚠️ 교사용 잠금 해제 PIN은 4자리 숫자로 입력해 주세요. (예: 0000)');
        return;
      }
      state.teacherPin = val;
      saveState();
      showToast(`🔐 교사용 키오스크 잠금 해제 PIN이 [${val}]로 저장되었습니다.`);
    });
  }

  const btnResetAllStudentPins = document.getElementById('btn-reset-all-student-pins');
  if (btnResetAllStudentPins) {
    btnResetAllStudentPins.addEventListener('click', () => {
      const cls = getCurrentClass();
      if (!cls) return;
      openConfirmModal({
        icon: '🔑',
        title: `${cls.name} 전체 학생의 PIN을 초기화하시겠습니까?`,
        desc: '초기화하면 모든 학생이 다음 키오스크 접속 시 본인의 4자리 비밀번호(PIN)를 새로 설정할 수 있습니다.',
        okText: '확인 (전체 PIN 초기화)',
        onConfirm: () => {
          cls.students.forEach((s) => {
            s.pin = '';
          });
          saveState();
          renderAll();
          showToast(`🔑 ${cls.name} 전체 학생의 개인 PIN이 초기화되었습니다.`);
        }
      });
    });
  }

  document.getElementById('form-add-class').addEventListener('submit', (e) => {
    e.preventDefault();
    const grade = Number(document.getElementById('new-class-grade').value);
    const classNum = Number(document.getElementById('new-class-num').value);
    if (!grade || Number.isNaN(classNum)) return; // 반 0 = 반 번호 없는 선택과목(체육탐구)

    const classId = `cls-${grade}-${classNum}-${Date.now()}`;
    const newCls = createSampleClassData(classId, grade, classNum, GIRLS_NAMES_POOL_1);
    generateMatchingGroupsForClass(newCls);
    state.classes.push(newCls);
    state.currentClassId = newCls.id;

    document.getElementById('new-class-num').value = '';
    saveState();
    renderAll();
    showToast(`🏫 ${newCls.name} (고${getNormalizedGrade(grade)} 여학생 PAPS 기준)이 생성되었습니다!`);
  });

  document.getElementById('class-manage-list').addEventListener('click', (e) => {
    const switchBtn = e.target.closest('[data-switch-class]');
    if (switchBtn) {
      state.currentClassId = switchBtn.dataset.switchClass;
      saveState();
      renderAll();
      showToast(`🏫 ${getCurrentClass().name}으로 전환되었습니다.`);
      return;
    }
    const delBtn = e.target.closest('[data-delete-class]');
    if (delBtn) {
      requestDeleteClass(delBtn.dataset.deleteClass);
    }
  });

  const btnDeleteCurrentClass = document.getElementById('btn-delete-class');
  if (btnDeleteCurrentClass) {
    btnDeleteCurrentClass.addEventListener('click', () => {
      requestDeleteClass(state.currentClassId);
    });
  }

  document.getElementById('bulk-import-mode').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    bulkImportMode = btn.dataset.mode;
    document.querySelectorAll('#bulk-import-mode .seg-btn').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
  });

  document.getElementById('input-roster-file').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleRosterFileUpload(file);
      e.target.value = '';
    }
  });

  document.getElementById('btn-download-template').addEventListener('click', downloadRosterTemplate);

  document.getElementById('btn-parse-textarea').addEventListener('click', () => {
    const textarea = document.getElementById('textarea-bulk-roster');
    const rows = parseTextLinesToRows(textarea.value);
    applyImportedStudentRows(rows);
    textarea.value = '';
  });

  document.getElementById('form-add-student').addEventListener('submit', (e) => {
    e.preventDefault();
    const cls = getCurrentClass();
    const numInput = document.getElementById('new-std-number');
    const nameInput = document.getElementById('new-std-name');
    const number = Number(numInput.value);
    const name = nameInput.value.trim();
    if (!number || !name) return;

    const assessments = {};
    cls.assessmentEvents.forEach((ev) => {
      assessments[ev] = { score: 0, memo: '' };
    });

    const avatarParts = getDefaultAvatarParts(number);
    cls.students.push({
      id: `${cls.id}-std-${Date.now()}`,
      number,
      name,
      pin: '',
      attendance: '출석',
      patientNote: '',
      isLeader: false,
      isEquipHelper: false,
      avatarParts,
      avatar: buildAvatarSvgFromParts(avatarParts),
      paps: { shuttleRun: '', sitAndReach: '', gripStrength: '', standingLongJump: '', sprint50m: '' },
      assessments
    });

    nameInput.value = '';
    numInput.value = number + 1;
    generateMatchingGroupsForClass(cls);
    saveState();
    renderAll();
    showToast(`${number}번 ${name} 학생이 추가되었습니다.`);
  });

  document.getElementById('roster-tbody').addEventListener('change', (e) => {
    const input = e.target.closest('[data-nickname-id]');
    if (!input) return;
    const cls = getCurrentClass();
    const std = cls.students.find((s) => s.id === input.dataset.nicknameId);
    if (!std) return;
    const nick = input.value.trim().slice(0, 12);
    if (nick && cls.students.some((s) => s.id !== std.id && (s.nickname || '') === nick)) {
      showToast(`⚠️ '${nick}' 닉네임은 이미 사용 중입니다.`);
      input.value = std.nickname || '';
      return;
    }
    std.nickname = nick;
    saveState();
    showToast(nick ? `${std.number}번 닉네임: ${nick}` : `${std.number}번 닉네임을 비웠습니다.`);
    scheduleSheetSync(cls.id);
  });

  document.getElementById('roster-tbody').addEventListener('click', (e) => {
    const portalBtn = e.target.closest('[data-portal-open]');
    if (portalBtn) {
      openStudentDetailModal(portalBtn.dataset.portalOpen);
      return;
    }

    const btn = e.target.closest('button');
    if (!btn) return;
    const cls = getCurrentClass();
    const action = btn.dataset.action;
    const std = cls.students.find((s) => s.id === btn.dataset.id);
    if (!std) return;

    if (action === 'toggle-leader') {
      std.isLeader = !std.isLeader;
      saveState();
      renderAll();
      showToast(
        std.isLeader
          ? `👑 ${std.name} 학생이 체육부장으로 지정되었습니다.`
          : `${std.name} 학생의 체육부장 지정이 해제되었습니다.`
      );
    } else if (action === 'toggle-equip') {
      std.isEquipHelper = !std.isEquipHelper;
      saveState();
      renderAll();
      showToast(
        std.isEquipHelper
          ? `🏀 ${std.name} 학생이 교구 도우미로 지정되었습니다.`
          : `${std.name} 학생의 교구 도우미 지정이 해제되었습니다.`
      );
    } else if (action === 'reset-student-pin') {
      const targetStd = std;
      openConfirmModal({
        icon: '🔑',
        title: `${targetStd.number}번 ${targetStd.name} 학생의 PIN을 초기화할까요?`,
        desc: `'${targetStd.name}' 학생의 개인 비밀번호가 초기화되어, 학생 키오스크에서 다시 새 4자리 PIN을 설정할 수 있습니다.`,
        okText: '확인 (PIN 초기화)',
        onConfirm: () => {
          targetStd.pin = '';
          saveState();
          renderAll();
          showToast(`🔑 ${targetStd.name} 학생의 PIN 번호가 초기화되었습니다.`);
        }
      });
    } else if (action === 'delete-student') {
      const targetClass = cls;
      const targetStd = std;
      openConfirmModal({
        icon: '🗑️',
        title: `${targetStd.number}번 ${targetStd.name} 학생을 삭제하시겠습니까?`,
        desc: `${targetClass.name} 명단에서 '${targetStd.name}' 학생의 출결·수행평가·PAPS 기록이 모두 삭제됩니다. (되돌릴 수 없습니다)`,
        okText: '확인 (삭제)',
        onConfirm: () => {
          targetClass.students = targetClass.students.filter((s) => s.id !== targetStd.id);
          generateMatchingGroupsForClass(targetClass);
          saveState();
          renderAll();
          showToast(`🗑️ ${targetStd.name} 학생이 명단에서 삭제되었습니다.`);
        }
      });
    }
  });

  document.getElementById('btn-export-excel-current').addEventListener('click', () => {
    exportExcelFile(false);
  });

  document.getElementById('btn-export-excel-all').addEventListener('click', () => {
    exportExcelFile(true);
  });

  document.getElementById('btn-backup-export')?.addEventListener('click', exportBackupFile);
  document.getElementById('btn-backup-import')?.addEventListener('click', () => {
    document.getElementById('input-backup-file')?.click();
  });
  document.getElementById('input-backup-file')?.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleBackupFileSelected(file);
    e.target.value = '';
  });

  document.getElementById('btn-reset-data').addEventListener('click', () => {
    openPinAuthModal({
      mode: 'teacher_confirm_action',
      customTitle: '전체 초기화 – 교사 PIN 입력',
      customDesc:
        '전 학급의 학생 명단, 출결, 수행평가, PAPS 기록, 팀 구성, 대회 기록 및 캐릭터 코디가 모두 초기 샘플 데이터로 복원됩니다. (되돌릴 수 없습니다) 교사 4자리 PIN을 입력해 주세요.',
      onSuccess: () => {
        const keepPin = state.teacherPin;
        state = createInitialAppState();
        state.teacherPin = keepPin || '0000';
        saveState();
        renderAll();
        showToast('🔄 전 학급 초기 여고생 샘플 데이터로 복원되었습니다.');
      }
    });
  });
}

function bindV5Events() {
  const on = (id, evt, fn) => document.getElementById(id)?.addEventListener(evt, fn);
  const closeOverlay = (id) => {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.add('hidden');
    m.setAttribute('aria-hidden', 'true');
  };

  // 탭 1: 출결 ↔ 팀 매칭 뷰 전환
  on('tab1-view-switch', 'click', (e) => {
    const btn = e.target.closest('[data-tab1-view]');
    if (!btn) return;
    state.tab1View = btn.dataset.tab1View === 'matching' ? 'matching' : 'attendance';
    saveState(false);
    renderTab1ViewSwitch();
    if (state.tab1View === 'matching') renderMatchingTab();
  });

  // ---- 다중 종목 배정 기준 선택 모달 ----
  on('btn-open-criteria-modal', 'click', openCriteriaSelectModal);
  on('btn-criteria-cancel', 'click', closeCriteriaSelectModal);
  on('criteria-select-modal', 'click', (e) => {
    if (e.target.id === 'criteria-select-modal') closeCriteriaSelectModal();
  });
  const setAllCriteria = (checked) => {
    document
      .querySelectorAll('#criteria-eval-list input[type="checkbox"], #criteria-paps-list input[type="checkbox"]')
      .forEach((cb) => {
        cb.checked = checked;
      });
  };
  on('btn-criteria-select-all', 'click', () => setAllCriteria(true));
  on('btn-criteria-deselect-all', 'click', () => setAllCriteria(false));
  on('btn-criteria-apply', 'click', () => {
    const cls = getCurrentClass();
    if (!cls) return;
    const keys = [
      ...document.querySelectorAll(
        '#criteria-eval-list input:checked, #criteria-paps-list input:checked'
      )
    ].map((cb) => cb.value);
    if (keys.length === 0) {
      showToast('⚠️ 배정 기준을 1개 이상 선택해 주세요.');
      return;
    }
    cls.matching.selectedCriteriaKeys = keys;
    cls.matching.strategy = 'balance';
    generateMatchingGroupsForClass(cls, { strategy: 'balance' });
    saveState();
    closeCriteriaSelectModal();
    renderMatchingTab();
    showToast(`⚖️ 선택한 ${keys.length}개 기준으로 밸런스 팀 배정이 완료되었습니다!`);
  });

  // ---- 팀 분리 학생 모달 ----
  on('btn-open-separate-modal', 'click', openSeparateStudentsModal);
  on('btn-close-separate-modal', 'click', closeSeparateStudentsModal);
  on('separate-students-modal', 'click', (e) => {
    if (e.target.id === 'separate-students-modal') closeSeparateStudentsModal();
  });
  on('separate-student-picker', 'click', (e) => {
    const chip = e.target.closest('[data-pick-sep-id]');
    if (chip) chip.classList.toggle('selected');
  });
  on('btn-add-separate-pair', 'click', () => {
    const cls = getCurrentClass();
    if (!cls) return;
    const ids = [...document.querySelectorAll('#separate-student-picker .selected')].map(
      (c) => c.dataset.pickSepId
    );
    if (ids.length < 2) {
      showToast('⚠️ 같은 팀이 되면 안 되는 학생을 2명 이상 선택해 주세요.');
      return;
    }
    const sig = [...ids].sort().join('|');
    const exists = cls.matching.separateGroups.some((g) => [...g].sort().join('|') === sig);
    if (exists) {
      showToast('이미 등록된 분리 그룹입니다.');
      return;
    }
    cls.matching.separateGroups.push(ids);
    saveState();
    renderSeparateStudentsModal();
    renderMatchingTab();
    showToast('🚫 분리 그룹이 추가되었습니다. 다음 매칭 실행부터 서로 다른 팀으로 배정됩니다.');
  });
  on('separate-pairs-list', 'click', (e) => {
    const btn = e.target.closest('[data-delete-sep-idx]');
    if (!btn) return;
    const cls = getCurrentClass();
    if (!cls) return;
    cls.matching.separateGroups.splice(Number(btn.dataset.deleteSepIdx), 1);
    saveState();
    renderSeparateStudentsModal();
    renderMatchingTab();
  });

  // ---- 팀 구성 저장 / 불러오기 모달 ----
  on('btn-save-team-preset', 'click', openTeamPresetModal);
  on('btn-load-team-preset', 'click', openTeamPresetModal);
  on('btn-close-preset-modal', 'click', closeTeamPresetModal);
  on('team-preset-modal', 'click', (e) => {
    if (e.target.id === 'team-preset-modal') closeTeamPresetModal();
  });
  on('btn-confirm-save-preset', 'click', () => {
    const cls = getCurrentClass();
    if (!cls) return;
    if (!cls.matching.groups || cls.matching.groups.length === 0) {
      showToast('⚠️ 저장할 팀 구성이 없습니다. 먼저 팀 매칭을 실행해 주세요.');
      return;
    }
    const input = document.getElementById('input-team-preset-name');
    const name =
      input?.value.trim() || `${cls.name} 팀구성 ${cls.matching.savedPresets.length + 1}`;
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    cls.matching.savedPresets.push({
      id: `preset-${Date.now()}`,
      name,
      createdAt: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`,
      mode: cls.matching.mode,
      groupSize: cls.matching.groupSize,
      teamCount: cls.matching.teamCount,
      strategy: cls.matching.strategy,
      groups: JSON.parse(JSON.stringify(cls.matching.groups))
    });
    if (input) input.value = '';
    saveState();
    renderTeamPresetModal();
    renderMatchingTab();
    renderLeagueTab();
    showToast(`💾 '${name}' 팀 구성이 저장되었습니다.`);
  });
  on('saved-team-presets-list', 'click', (e) => {
    const cls = getCurrentClass();
    if (!cls) return;

    const loadBtn = e.target.closest('[data-load-preset-id]');
    if (loadBtn) {
      const preset = cls.matching.savedPresets.find((p) => p.id === loadBtn.dataset.loadPresetId);
      if (!preset) return;
      const validIds = new Set(cls.students.map((s) => s.id));
      const groups = JSON.parse(JSON.stringify(preset.groups || []))
        .map((g) => ({ ...g, studentIds: (g.studentIds || []).filter((id) => validIds.has(id)) }))
        .filter((g) => g.studentIds.length > 0);
      cls.matching.mode = preset.mode || cls.matching.mode;
      cls.matching.groupSize = preset.groupSize || cls.matching.groupSize;
      cls.matching.teamCount = preset.teamCount || cls.matching.teamCount;
      cls.matching.strategy = preset.strategy || cls.matching.strategy;
      cls.matching.groups = groups;
      cls.matching.selectedSwapId = null;
      saveState();
      closeTeamPresetModal();
      state.tab1View = 'matching';
      renderAll();
      showToast(`📂 '${preset.name}' 팀 구성을 불러왔습니다.`);
      return;
    }

    const delBtn = e.target.closest('[data-delete-preset-id]');
    if (delBtn) {
      cls.matching.savedPresets = cls.matching.savedPresets.filter(
        (p) => p.id !== delBtn.dataset.deletePresetId
      );
      saveState();
      renderTeamPresetModal();
      renderMatchingTab();
      renderLeagueTab();
      showToast('🗑️ 저장된 팀 구성이 삭제되었습니다.');
    }
  });
}

function syncHeaderHeightVar() {
  const header = document.querySelector('.app-header');
  if (!header) return;
  // app-main 상·하 패딩(8px + 12px)을 포함해 무스크롤 패널이 쓸 수 있는 높이를 계산
  const h = Math.ceil(header.getBoundingClientRect().height) + 20;
  document.documentElement.style.setProperty('--header-h', `${h}px`);
}

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  bindTeacherEvents();
  bindV5Events();
  bindLeagueEvents();
  bindSheetSyncEvents();
  bindSettingsTransferEvents();
  bindTimetableEvents();
  renderAll();
  refreshBackupLabel();
  syncHeaderHeightVar();
  window.addEventListener('resize', syncHeaderHeightVar);

  // 7일 이상 백업하지 않았다면 한 번 알려줌
  const last = getLastBackupTime();
  const stale = !last || Date.now() - new Date(last).getTime() > 7 * 86400000;
  if (stale) setTimeout(() => showToast('💾 백업한 지 오래되었습니다. 설정 탭에서 전체 백업을 받아 두세요.'), 1200);
});
