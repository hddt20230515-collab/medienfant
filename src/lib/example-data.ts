import { buildResult } from "./build-result";
import type { MediMapResult, ModelOutput } from "./types";

/**
 * 첫 화면에 바로 보여 주는 기본 예시 데이터.
 * API 키가 없거나 아직 검색하지 않았어도 빈 화면이 나오지 않도록 한다.
 */
export const EXAMPLE_QUERY = "돌발성 난청";

/** 추천 검색 칩 (첫 화면) */
export const POPULAR_QUERIES = [
  "돌발성 난청",
  "역류성 식도염",
  "대상포진",
  "족저근막염",
  "이석증",
] as const;

const EXAMPLE_GENERATED_AT = "2026-12-19T00:00:00.000Z";

const EXAMPLE_MODEL_OUTPUT: ModelOutput = {
  recognized: true,
  koreanName: "돌발성 난청",
  englishTerm: "Sudden Sensorineural Hearing Loss",
  abbreviation: "SSNHL",
  pronunciation: "설든 센서리뉴럴 히어링 로스",
  abbreviationPronunciation: "에스에스엔에이치엘",
  ipa: "/ˈsʌdən ˌsɛnsəriˈnjʊərəl ˈhɪərɪŋ lɔːs/",
  oneLiner:
    "72시간 이내에 갑자기 생기는 감각신경성 청력 저하 — 즉시 진료가 필요한 귀 응급질환",
  summary: {
    emergencyWarning:
      "72시간 이내 초기 평가가 가장 중요해요. 갑자기 한쪽 귀가 안 들리거나 이명·어지럼증·구토가 함께 오면 오늘 바로 이비인후과를 찾으세요.",
    symptoms: [
      "한쪽 귀가 갑자기 먹먹하고 소리가 잘 들리지 않아요.",
      "전화 통화 때 한쪽 귀로 소리가 작게 들려요.",
      "귀에서 삐- 또는 웅- 하는 이명이 들려요.",
      "귀가 꽉 막힌 듯한 압박감이 느껴져요.",
      "어지럼증이나 균형감각 이상이 함께 올 수 있어요.",
    ],
    causes: [
      "특발성(원인 불명) — 약 90% 이상에서 정확한 원인을 찾지 못해요.",
      "바이러스 감염 — 내이 또는 청신경에 바이러스 염증이 생긴 경우예요.",
      "혈액순환 장애 — 내이로 가는 미세혈관의 혈류가 줄거나 막힌 경우예요.",
      "내이 염증·면역 이상 — 달팽이관 염증이나 면역 반응이 청각기관에 영향을 줄 수 있어요.",
    ],
    treatments: [
      "순음청력검사 — 어느 주파수에서 청력이 얼마나 떨어졌는지 확인해요.",
      "경구 스테로이드 — 염증과 면역 반응을 조절하는 대표적인 초기 치료예요.",
      "고실 내 스테로이드 주사 — 고막을 통해 중이에 약물을 직접 주입해요.",
      "고압산소치료 — 스테로이드와 병행하는 선택적 치료법이에요.",
    ],
    prevention: [
      "이어폰 음량을 줄이고 소음이 심한 곳에서는 귀마개를 사용해요.",
      "충분한 수면과 휴식으로 과로와 수면 부족을 피해요.",
      "혈압·혈당·혈관 건강을 관리하고 금연해요.",
      "갑작스러운 이명·귀 먹먹함·청력 저하가 생기면 지체 없이 이비인후과를 찾아요.",
    ],
    body: "돌발성 난청은 며칠 사이, 보통 72시간 이내에 한쪽 귀(드물게 양쪽)의 청력이 뚜렷하게 떨어지는 질환이에요. 귀가 먹먹하거나 귀울림(이명), 어지럼증이 함께 올 수 있어요. 정확한 원인이 밝혀지지 않는 경우가 많아 '특발성 돌발성 난청'이라고도 부르며, 치료를 빨리 시작할수록 청력이 회복될 가능성이 높아요. 갑자기 청력이 떨어진 느낌이 들면 지체 없이 이비인후과를 찾아야 해요.",
    points: [
      "72시간 이내 갑작스러운 청력 저하가 핵심 증상",
      "보통 한쪽 귀에 생기고, 이명·귀 먹먹함·어지럼증을 동반",
      "원인이 분명하지 않은 경우가 많아 '특발성'이라 부름",
      "치료가 빠를수록 회복 가능성이 높아 조기 진료가 가장 중요",
      "어지럼증이 동반되면 청력 회복 예후를 더 신중히 살펴야 함",
    ],
  },
  wordBreakdown: [
    {
      term: "Sudden",
      meaning: "갑자기 생기는, 돌발성의",
      note: "라틴어 subitus(갑작스러운)에서 온 영어 단어로, '예고 없이 갑자기'라는 뜻이에요.",
    },
    {
      term: "Sensorineural",
      meaning: "감각신경성의",
      note: "sensory(감각의) + neural(신경의) 합성어예요. 달팽이관 같은 내이(감각)나 청신경(신경)의 문제로 생기는 청력 저하를 뜻해요.",
    },
    {
      term: "Hearing",
      meaning: "청각, 듣기",
      note: "고대 영어 hieran(듣다)에서 온 말로, 소리를 듣는 능력을 뜻해요.",
    },
    {
      term: "Loss",
      meaning: "상실, 저하",
      note: "고대 영어 los(잃음·손실)에서 왔으며, 청력이 줄거나 없어진 상태를 말해요.",
    },
    {
      term: "SSNHL",
      meaning: "약어 = Sudden + Sensorineural + Hearing Loss",
      note: "S(udden) + SN(ensorineural) + HL(earing Loss)을 줄인 표기예요. 논문이나 진료 기록에서는 SSHL로 쓰이기도 해요.",
    },
  ],
  checklist: [
    "청력이 떨어진 시점을 메모하세요 — 몇 시간 전, 며칠 전부터인지가 진료에 큰 도움이 돼요.",
    "한쪽 귀인지 양쪽 귀인지, 귀 먹먹함·이명·어지럼증·구토가 있었는지 정리하세요.",
    "최근 감기·독감, 큰 소음 노출, 귀나 머리를 다친 일, 비행·잠수 직후인지 확인하세요.",
    "복용 중인 약(특히 일부 항생제·이뇨제 같은 이독성 약물)과 과거 청력검사·보청기 사용 내역을 적어 가세요.",
    "이미 다른 병원에서 청력검사나 치료를 받았다면 검사 결과와 처방 내역을 챙기세요.",
    "어지럼증·구토가 심하면 혼자 운전하지 말고 보호자와 함께 이동하세요.",
  ],
  questions: [
    "제 증상이 돌발성 난청에 해당하나요? 순음청력검사 등 어떤 검사를 먼저 해야 하나요?",
    "치료는 언제 시작해야 하고, 어떤 약(경구 스테로이드 등)을 얼마나 오래 써야 하나요?",
    "고막 내 스테로이드 주사나 고압산소치료 같은 다른 치료 선택지도 있나요?",
    "청력이 어느 정도 회복될 가능성이 있고, 예후에 영향을 주는 요인은 무엇인가요?",
    "이명이나 어지럼증이 함께 있는데 따로 검사나 치료가 필요한가요?",
    "MRI 같은 영상검사가 필요한 경우는 언제이고, 재발하면 어떻게 해야 하나요?",
  ],
  sourceTips: [
    {
      id: "enthealth",
      url: "https://www.enthealth.org/conditions/sensorineural-hearing-loss/",
      tip: "미국이비인후과학회(AAO-HNS)가 환자용으로 정리한 'Sensorineural Hearing Loss' 페이지예요. 감각신경성 난청의 정의·원인·검사·치료를 환자 눈높이로 설명해요.",
    },
    {
      id: "nidcd",
      url: "https://www.nidcd.nih.gov/health/sudden-deafness",
      tip: "미국 국립난청연구소가 돌발성 감각신경성 난청(SSHL)만 따로 정리한 페이지예요. 정의·증상·원인 가설·스테로이드 치료를 환자 눈높이로 설명해요.",
    },
    {
      id: "mayoclinic",
      url: "https://www.mayoclinic.org/diseases-conditions/hearing-loss/symptoms-causes/syc-20373029",
      tip: "Mayo Clinic의 'Hearing loss' 페이지에서 원인·위험요인과 함께, 청력이 갑자기 떨어지면 즉시 진료를 받으라는 안내를 확인할 수 있어요.",
    },
    {
      id: "clevelandclinic",
      url: "https://my.clevelandclinic.org/health/diseases/sensorineural-hearing-loss",
      tip: "Cleveland Clinic의 'Sensorineural Hearing Loss' 글에서 돌발성 난청(72시간 내 응급)의 정의·검사·치료 옵션을 읽기 쉽게 설명해요.",
    },
  ],
  suggestedQueries: ["역류성 식도염", "이석증", "대상포진", "족저근막염", "메니에르병"],
  recommendedDepartment: "이비인후과",
  topDoctors: [
    {
      name: "문일준",
      hospital: "삼성서울병원",
      department: "이비인후과",
      specialty: "인공와우이식, 돌발성 난청, 난청(청력소실), 이명, 보청기",
      reason:
        "돌발성 난청과 난청(청력소실)을 주요 진료분야로 두고 인공와우이식·보청기 치료와 연구를 함께 하고 있어요.",
    },
    {
      name: "송재진",
      hospital: "서울대학교병원",
      department: "이비인후과",
      specialty: "인공와우이식, 난청, 돌발성 난청, 노인성 난청, 이명",
      reason:
        "돌발성 난청과 감각신경성 난청, 인공와우이식 분야를 진료해요.",
    },
    {
      name: "강우석",
      hospital: "서울아산병원",
      department: "이비인후과",
      specialty: "인공와우이식, 돌발성 난청, 난청 및 청력소실, 보청기",
      reason:
        "돌발성 난청과 난청·청력소실, 인공와우이식을 전문분야로 진료해요.",
    },
    {
      name: "구자원",
      hospital: "분당서울대학교병원",
      department: "이비인후과",
      specialty: "난청, 와우이식, 청신경종양",
      reason: "난청과 와우이식, 청신경종양 분야를 진료해요.",
    },
    {
      name: "김성헌",
      hospital: "연세대학교 세브란스병원",
      department: "이비인후과",
      specialty: "난청, 메니에르병, 어지럼증, 중이염",
      reason: "난청과 메니에르병, 어지럼증 등 귀 질환을 진료해요.",
    },
  ],
  dietGuide: {
    helpfulFoods: [
      "달걀·두부·생선살 같은 부드러운 단백질 — 세포와 혈관 회복에 필요한 아미노산을 공급해요.",
      "시금치·브로콜리 같은 짙은 잎채소 — 엽산과 항산화 성분이 혈관 건강을 도와요.",
      "닭가슴살·소고기 살코기 — 철분과 아연이 풍부해 체력 회복에 도움이 돼요.",
      "귀리·현미 같은 통곡물 — 비타민 B군이 신경 건강을 돕고 소화가 편해요.",
      "고등어·연어 같은 생선 — 오메가-3 지방산이 혈액 순환에 도움이 돼요.",
    ],
    helpfulFruits: [
      "귤·오렌지 같은 감귤류 — 비타민C가 풍부해요. 아이는 작게 썬 조각이나 맑은 즙으로 주세요.",
      "키위 — 비타민C와 칼륨이 많아요. 잘 익은 것을 숟가락으로 떠서 먹이기 좋아요.",
      "딸기 — 항산화 성분이 풍부해요. 아이는 작게 잘라 퓨레나 플레인 요거트에 섞어 주세요.",
      "물·따뜻한 보리차 — 하루 6~8잔을 조금씩 나눠 마셔요. 아이는 목이 마를 때마다 미지근하게 주세요.",
    ],
    mealTips: [
      "아침: 소화가 편한 미음·흰죽과 달걀 반찬, 따뜻한 물 한 잔",
      "점심: 부드러운 생선살·두부와 데친 채소, 잡곡밥 반 공기",
      "저녁: 닭살 야채죽이나 짜지 않은 두부 된장국",
      "간식·조리 팁: 잘 익은 과일 한 조각이나 플레인 요거트를 주고, 튀김·과도한 소금과 설탕은 줄여 찌거나 데쳐요.",
    ],
    avoidFoods: [
      "짠 국물·가공육·라면 — 나트륨이 많아 혈압을 올리고 부종·이명을 악화시킬 수 있어요.",
      "과도한 카페인(커피·에너지음료·진한 녹차) — 수면을 방해하고 이명을 키울 수 있어요. 아이에게는 주지 마세요.",
      "술 — 혈관을 확장하고 수면을 깨뜨려 증상을 악화시킬 수 있어요.",
      "튀김·기름진 음식 — 소화 부담과 염증을 키울 수 있어요.",
      "단 음식·단 음료 — 혈당을 올리고 염증을 키울 수 있어요.",
    ],
    lifestyleTips: [
      "충분한 수면과 휴식 — 하루 7~8시간 숙면하고, 큰 소음이 없는 조용한 곳에서 쉬어 주세요.",
      "이어폰·큰 소리와 귀 압력이 급변하는 활동(비행·잠수)은 의료진과 상의하고 피하세요.",
      "처방받은 약(스테로이드 등)은 의료진 지시대로 끊지 말고 복용하고, 흡연·음주는 피하세요.",
      "갑자기 청력이 더 떨어지거나 어지럼증·구토가 심해지면 지체 없이 이비인후과를 다시 찾으세요.",
    ],
  },
};

/**
 * 예시 결과에도 실제 라이브 /api/search?q=돌발성+난청 에서 검증된 EBS 〈명의〉 공식 유튜브 영상을 연결한다.
 * (YouTube oEmbed 확인: 채널 EBS, 제목 "[EBS 명의] 난청, 골든타임을 놓치지 마라")
 * 첫 화면에서도 03 명의 섹션의 'EBS 〈명의〉 영상 바로 보기' 배너가 바로 보이게 한다.
 */
const EXAMPLE_BASE_RESULT: MediMapResult = buildResult(
  EXAMPLE_QUERY,
  EXAMPLE_MODEL_OUTPUT,
  {
    origin: "example",
    cached: false,
    generatedAt: EXAMPLE_GENERATED_AT,
  },
);

export const EXAMPLE_RESULT: MediMapResult = {
  ...EXAMPLE_BASE_RESULT,
  links: {
    ...EXAMPLE_BASE_RESULT.links,
    ebsYoutubeUrl: "https://www.youtube.com/watch?v=-AuduS_wD9o",
    ebsYoutubeTitle: "[EBS 명의] 난청, 골든타임을 놓치지 마라",
  },
};
