/**
 * 메디앙팡(MediEnfant) 공통 타입 정의
 */

/**
 * 검색 대상 연령대.
 * - "general": 성인·전체 (기본, 기존 동작과 동일)
 * - "pediatric": 영유아·어린이 (소아 월령·체중·탈수·호흡곤란·고열 등 소아 기준 강조)
 */
export type AgeGroup = "general" | "pediatric";

/**
 * 해외 전문 자료 기관 ID.
 * 기존 5개 고정 사이트 구조를 벗어나 진료과별 의학협회·대학병원·FDA·PubMed까지
 * 유연하게 쓰도록 문자열 그대로 둔다. 실제 카탈로그는 sources.ts 의 SOURCE_DEFS 참고.
 */
export type SourceId = string;

/** 영문 의학용어를 쪼개 본 조각 하나 (예: Sensorineural → 감각신경성의) */
export interface WordPart {
  /** 영문 단어/어근/약어 조각 */
  term: string;
  /** 한국어 뜻 */
  meaning: string;
  /** 어원·설명 (한국어) */
  note: string;
}

/** AI 모델이 사이트별로 돌려주는 안내 (url 은 비어 있을 수 있음) */
export interface ModelSourceTip {
  id: SourceId;
  /** 정확히 아는 공식 페이지 URL. 모르면 빈 문자열 */
  url: string;
  /** 이 사이트에서 무엇을 보면 좋은지 (한국어) */
  tip: string;
}

/** 참고용 국내 주요 의료진 1명 */
export interface TopDoctor {
  /** 의료진 이름 */
  name: string;
  /** 소속 병원 */
  hospital: string;
  /** 진료과 */
  department: string;
  /** 전문 분야 (예: 돌발성 난청, 인공와우이식) */
  specialty: string;
  /** 이 분야에서 참고할 만한 이유 (한국어 1문장) */
  reason: string;
}

/** 추천 진료과 기반 지도 검색 링크 */
export interface DepartmentLinks {
  kakaoMap: string;
}

/** 회복에 도움 되는 음식·과일·식단과 피해야 할 음식 안내 */
export interface DietGuide {
  /** 회복에 도움 되는 음식 3~5개 (이유 한 줄 포함) */
  helpfulFoods: string[];
  /** 도움 되는 과일·수분 2~4개 (아이·환자 먹기 좋은 형태 팁 포함) */
  helpfulFruits: string[];
  /** 하루 식단 구성 예시·조리 팁 3~4개 */
  mealTips: string[];
  /** 증상을 악화시킬 수 있어 피해야 할 음식 3~5개 (이유 한 줄 포함) */
  avoidFoods: string[];
  /** 집에서 챙길 생활 관리 팁 3~4개 (수면·휴식, 습도·온도, 환부 관리, 주의할 행동 등) */
  lifestyleTips: string[];
}

/**
 * 01 질환 설명에 쓰는 요약 블록.
 * body·points 는 기존부터 있던 필수 필드이고, 아래 구조화 필드는
 * 기존 캐시·응답과의 호환을 위해 모두 선택(optional)으로 둔다.
 */
export interface DiseaseSummary {
  /** ① 한눈에 보는 쉬운 요약 본문 */
  body: string;
  /** 핵심 포인트 불릿 */
  points: string[];
  /** 🚨 지금 바로 병원에 가야 하는 응급 신호 1~2문장 */
  emergencyWarning?: string;
  /** 주요 원인 2~4개 ("원인명 — 한 줄 설명") */
  causes?: string[];
  /** 대표 증상 3~5개 */
  symptoms?: string[];
  /** 병원 검사 및 치료법 2~4개 ("치료/검사명 — 한 줄 설명") */
  treatments?: string[];
  /** 예방법 2~4개 */
  prevention?: string[];
}

/** Gemini 구조화 출력(JSON)과 1:1로 맞춘 모델 응답 형태 */
export interface ModelOutput {
  /** 질병/증상으로 인식했는지 여부 */
  recognized: boolean;
  koreanName: string;
  englishTerm: string;
  /** 널리 쓰는 약어. 없으면 빈 문자열 */
  abbreviation: string;
  /** 한국어 화자용 발음 표기 (예: 설든 시니오리널 히어링 로스) */
  pronunciation: string;
  /** 약어 발음 표기 (예: 에스에스엔에이치엘) */
  abbreviationPronunciation: string;
  /** IPA 표기 (예: /ˈsʌdən .../) */
  ipa: string;
  /** 한 줄 정의 */
  oneLiner: string;
  /** ① 질환 설명 요약 (본문·핵심 포인트 + 응급 신호·원인·증상·치료·예방) */
  summary: DiseaseSummary;
  /** ② 의학용어 쪼개서 보기 */
  wordBreakdown: WordPart[];
  /** ③ 병원 진료 전 핵심 체크포인트 */
  checklist: string[];
  /** ③ 의사에게 물어볼 질문 리스트 */
  questions: string[];
  /** 추천 사이트별 안내 */
  sourceTips: ModelSourceTip[];
  /** 인식 실패 시 추천할 다른 병명 */
  suggestedQueries: string[];
  /** 추천 진료과 (예: 이비인후과, 소화기내과, 정형외과, 피부과) */
  recommendedDepartment: string;
  /** 참고용 국내 주요 의료진 (최대 5명) */
  topDoctors: TopDoctor[];
  /** 회복에 도움 되는 음식·과일·식단과 피해야 할 음식 안내 */
  dietGuide: DietGuide;
}

/** 화면에 그대로 그리는 추천 사이트 카드 */
export interface SourceCard {
  id: SourceId;
  name: string;
  nameKo: string;
  org: string;
  /** 기관 유형 (협회·대학병원·정부기관·논문 DB 등) */
  kind?: "association" | "hospital" | "government" | "journal" | "general";
  /** 공식 도메인 (예: aad.org) */
  domain?: string;
  /** 이 사이트에서 무엇을 보면 좋은지 (한국어) */
  tip: string;
  /** 원문(또는 사이트 검색) URL */
  url: string;
  /** url 이 특정 글 페이지가 아니라 사이트/구글 검색 결과인지 */
  isSearchFallback: boolean;
  /** 이 사이트에서 직접 검색하는 URL (항상 존재) */
  searchUrl: string;
}

/** 이미지·다이어그램 외부 검색 링크 + 검증된 EBS 〈명의〉 영상 링크 */
export interface MediMapLinks {
  googleImages: string;
  googleImagesQuery: string;
  /**
   * 실제 EBS 〈명의〉 공식 유튜브 영상이 확인된 경우에만 채워지는 직접 영상 링크.
   * 확인되지 않으면 null 이며, 화면에 유튜브 버튼을 표시하지 않는다.
   */
  ebsYoutubeUrl?: string | null;
  /** 위 영상의 제목 (확인되지 않으면 null) */
  ebsYoutubeTitle?: string | null;
}

/** 최종 결과 (클라이언트가 렌더링하는 완성 데이터) */
export interface MediMapResult {
  /** 사용자가 검색한 병명 */
  query: string;
  koreanName: string;
  englishTerm: string;
  abbreviation: string;
  pronunciation: string;
  abbreviationPronunciation: string;
  ipa: string;
  oneLiner: string;
  /** 01 질환 설명 요약 (본문·핵심 포인트 + 응급 신호·원인·증상·치료·예방) */
  summary: DiseaseSummary;
  wordBreakdown: WordPart[];
  checklist: string[];
  questions: string[];
  links: MediMapLinks;
  sources: SourceCard[];
  /** 추천 진료과 (예: 이비인후과) */
  recommendedDepartment: string;
  /** 추천 진료과 기반 카카오맵 검색 링크 */
  departmentLinks: DepartmentLinks;
  /** 참고용 국내 주요 대학병원 의료진 */
  topDoctors: TopDoctor[];
  /** 회복에 도움 되는 음식·과일·식단과 피해야 할 음식 안내 */
  dietGuide: DietGuide;
  disclaimer: string;
  meta: {
    origin: "example" | "gemini";
    cached: boolean;
    model?: string;
    generatedAt: string;
  };
}

export type ApiErrorCode =
  | "INVALID_INPUT"
  | "MISSING_API_KEY"
  | "INVALID_API_KEY"
  | "RATE_LIMITED"
  | "NOT_RECOGNIZED"
  | "BLOCKED"
  | "TIMEOUT"
  | "BAD_RESPONSE"
  | "UPSTREAM_ERROR"
  | "INTERNAL_ERROR"
  | "MISSING_KAKAO_KEY"
  | "INVALID_KAKAO_KEY";

export interface ApiError {
  code: ApiErrorCode;
  message: string;
  suggestions?: string[];
}

export type SearchApiResponse =
  | { ok: true; result: MediMapResult }
  | { ok: false; error: ApiError };

/* ------------------------------------------------------------------ */
/* 1단계: 사진 분석 응답                                                  */
/* ------------------------------------------------------------------ */

/** 사진에서 찾은 병명·증상 후보 1개 */
export interface ImageCandidate {
  /** 한글 병명/증상명 */
  koreanName: string;
  /** 표준 영문 의학용어 */
  englishTerm: string;
  /** 사진에서 어떤 점이 이 후보와 관련 있는지 짧은 설명 */
  description: string;
  /** 예상 가능성·참고 메모 (예: "가능성 높음 — ~", "참고: ~") */
  likelihood: string;
  /** 추천 진료과 (예: 피부과, 정형외과) */
  recommendedDepartment: string;
}

export interface ImageAnalysisResult {
  /** 사진에서 관찰되는 객관적 소견 요약 */
  observation: string;
  /** 후보 3~5개 */
  candidates: ImageCandidate[];
  /** 참고용 안내 문구 */
  disclaimer: string;
}

export type AnalyzeImageApiResponse =
  | { ok: true; analysis: ImageAnalysisResult }
  | { ok: false; error: ApiError };

/* ------------------------------------------------------------------ */
/* 1단계: 카카오 로컬 API 기반 내 주변 병원 검색                          */
/* ------------------------------------------------------------------ */

export interface Hospital {
  id: string;
  name: string;
  /** 도로명 주소 우선, 없으면 지번 주소 */
  address: string;
  /** 거리 (미터) */
  distance: number;
  /** 전화번호 (없으면 "") */
  phone: string;
  /** 카카오맵 장소 페이지 URL */
  placeUrl: string;
  lat: number;
  lng: number;
  category: string;
}

export type HospitalsApiResponse =
  | {
      ok: true;
      department: string;
      /** 현재 위치(lat/lng) 검색 시 반경(m). 지역명 검색 시 0 */
      radius: number;
      /** 지역명으로 검색한 경우 입력한 지역명 */
      region?: string;
      totalCount: number;
      hospitals: Hospital[];
    }
  | { ok: false; error: ApiError };

export const DISCLAIMER_TEXT =
  "메디앙팡은 건강 정보를 쉽게 이해하도록 돕는 참고용 도구이며, 의학적 진단·치료를 대체하지 않습니다. AI가 생성한 정보는 부정확할 수 있으니 반드시 의사·약사 등 의료 전문가와 상담하세요. 응급 상황이 의심되면 즉시 119 또는 가까운 응급실을 이용하세요.";

export const IMAGE_ANALYSIS_DISCLAIMER =
  "AI 사진 분석은 참고용이며 응급/외상은 반드시 전문의 진료를 받으세요.";

export const TOP_DOCTORS_DISCLAIMER =
  "AI 요약 기반 참고 정보이며, 실제 소속·전문 분야·진료 일정은 각 병원 공식 페이지에서 확인해 주세요.";
