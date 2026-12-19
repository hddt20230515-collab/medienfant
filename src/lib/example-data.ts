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
  oneLiner: "72시간 안 갑자기 생기는 한쪽 귀 청력 저하 — 즉시 진료",
  summary: {
    emergencyWarning:
      "갑자기 한쪽 귀가 안 들리거나 이명·먹먹함·어지럼증·구토가 동반되면 오늘 바로 이비인후과 · 발병 1~2주 안에 치료 시작",
    symptoms: [
      "한쪽 귀가 갑자기 먹먹함",
      "전화 소리가 작게 들림",
      "삐- 같은 이명",
      "귀 압박감",
      "어지럼증 동반 가능",
    ],
    causes: [
      "특발성 — 90% 이상 원인 불명",
      "바이러스 감염 — 내이·청신경 염증",
      "혈류 장애 — 내이 미세혈관",
      "내이 염증·면역 이상",
    ],
    treatments: [
      "순음청력검사 — 청력 저하 범위 확인",
      "경구 스테로이드 — 대표 초기 치료",
      "고실 내 주사 — 고막 통해 직접 주입",
      "고압산소치료 — 선택적 병행 치료",
    ],
    prevention: [
      "이어폰 음량 줄이고 소음엔 귀마개",
      "충분한 수면·휴식",
      "혈압·혈당 관리, 금연",
      "증상 생기면 바로 이비인후과",
    ],
    body: "돌발성 난청은 72시간 안에 갑자기 한쪽 귀(드물게 양쪽) 청력이 떨어지는 질환이에요. 원인을 모르는 경우가 많고, 발병 1~2주 안에 치료를 시작할수록 회복 가능성이 높아요.",
    points: [
      "72시간 안 갑작스러운 청력 저하",
      "주로 한쪽 귀 · 이명·먹먹함 동반",
      "대부분 원인 불명(특발성)",
      "1~2주 안 빠른 치료 시작이 중요",
      "어지럼증 동반 시 예후 신중히",
    ],
  },
  wordBreakdown: [
    {
      term: "Sudden",
      meaning: "갑자기 생기는, 돌발성의",
      note: "라틴어 subitus에서 온 '갑작스러운'",
    },
    {
      term: "Sensorineural",
      meaning: "감각신경성의",
      note: "sensory(감각) + neural(신경) — 내이·청신경 문제",
    },
    {
      term: "Hearing",
      meaning: "청각, 듣기",
      note: "고대 영어 hieran(듣다) — 소리를 듣는 능력",
    },
    {
      term: "Loss",
      meaning: "상실, 저하",
      note: "고대 영어 los — 청력이 줄거나 없어진 상태",
    },
    {
      term: "SSNHL",
      meaning: "약어 = Sudden + Sensorineural + Hearing Loss",
      note: "S + SN + HL 약어 · 논문에서는 SSHL로도 씀",
    },
  ],
  checklist: [
    "청력이 떨어진 시점 메모 (몇 시간 전·며칠 전)",
    "한쪽/양쪽 귀, 이명·어지럼증·구토 동반 여부",
    "최근 감기·큰 소음·귀/머리 외상·비행·잠수 여부",
    "복용 중인 약(이독성 의심)·과거 청력검사 내역",
    "어지럼증·구토 심하면 보호자와 함께 이동",
  ],
  questions: [
    "돌발성 난청인가요? 어떤 검사를 먼저 하나요?",
    "치료는 언제 시작하고 스테로이드는 얼마나 쓰나요?",
    "고막 내 주사·고압산소치료도 선택지인가요?",
    "청력 회복 가능성과 예후에 영향 주는 요인은?",
    "MRI 같은 영상검사가 필요한 때는 언제인가요?",
  ],
  sourceTips: [
    {
      id: "kdca",
      url: "",
      tip: "질병관리청 국가건강정보포털의 돌발성 난청 원인·증상·치료 안내",
    },
    {
      id: "enthealth",
      url: "https://www.enthealth.org/conditions/sensorineural-hearing-loss/",
      tip: "미국이비인후과학회(AAO-HNS) 감각신경성 난청 환자용 설명",
    },
    {
      id: "nidcd",
      url: "https://www.nidcd.nih.gov/health/sudden-deafness",
      tip: "미국 국립난청연구소의 돌발성 난청 정의·증상·치료 안내",
    },
    {
      id: "mayoclinic",
      url: "https://www.mayoclinic.org/diseases-conditions/hearing-loss/symptoms-causes/syc-20373029",
      tip: "Mayo Clinic 청력 저하 원인·위험요인과 즉시 진료 권고",
    },
    {
      id: "clevelandclinic",
      url: "https://my.clevelandclinic.org/health/diseases/sensorineural-hearing-loss",
      tip: "Cleveland Clinic 감각신경성 난청 검사·치료 옵션",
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
      reason: "돌발성 난청·난청을 주 진료분야로 진료·연구",
    },
    {
      name: "송재진",
      hospital: "서울대학교병원",
      department: "이비인후과",
      specialty: "인공와우이식, 난청, 돌발성 난청, 노인성 난청, 이명",
      reason: "돌발성·감각신경성 난청, 인공와우이식 진료",
    },
    {
      name: "강우석",
      hospital: "서울아산병원",
      department: "이비인후과",
      specialty: "인공와우이식, 돌발성 난청, 난청 및 청력소실, 보청기",
      reason: "돌발성 난청·청력소실·인공와우이식 전문",
    },
    {
      name: "구자원",
      hospital: "분당서울대학교병원",
      department: "이비인후과",
      specialty: "난청, 와우이식, 청신경종양",
      reason: "난청·와우이식·청신경종양 진료",
    },
    {
      name: "김성헌",
      hospital: "연세대학교 세브란스병원",
      department: "이비인후과",
      specialty: "난청, 메니에르병, 어지럼증, 중이염",
      reason: "난청·메니에르병·어지럼증 등 귀 질환 진료",
    },
  ],
  dietGuide: {
    helpfulFoods: [
      "달걀·두부·생선 — 회복·혈관에 좋은 단백질",
      "시금치·브로콜리 — 엽산·항산화로 혈관 건강",
      "닭가슴살·살코기 — 철분·아연으로 체력 회복",
      "귀리·현미 — 비타민 B군으로 신경 건강",
      "고등어·연어 — 오메가-3로 혈관 건강",
    ],
    helpfulFruits: [
      "귤·오렌지 — 비타민C 풍부",
      "키위 — 비타민C·칼륨 풍부",
      "딸기 — 항산화 성분 풍부",
      "물·보리차 — 하루 6~8잔 나눠 마시기",
    ],
    mealTips: [
      "아침: 달걀·두부 반찬 + 데친 채소 + 잡곡밥 반 공기",
      "점심: 생선·두부 + 채소 + 잡곡밥 반 공기",
      "저녁: 닭가슴살·생선살 + 채소 + 잡곡밥 반 공기",
      "간식: 과일 한 조각·플레인 요거트, 튀김·소금·설탕은 줄이기",
    ],
    avoidFoods: [
      "짠 국물·가공육·라면 — 나트륨이 혈압·혈관에 부담",
      "카페인 — 늦은 시간엔 수면 방해, 아이에겐 금지",
      "술 — 수면의 질·혈압 저하",
      "튀김·기름진 음식 — 소화·혈관 부담",
      "단 음식·단 음료 — 혈당·체중 부담",
    ],
    lifestyleTips: [
      "하루 7~8시간 숙면, 조용한 곳에서 휴식",
      "큰 소리·이어폰·비행·잠수는 의료진과 상의",
      "처방약은 지시대로 복용, 흡연·음주 금지",
      "청력이 더 떨어지거나 어지럼증 심하면 바로 이비인후과",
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
