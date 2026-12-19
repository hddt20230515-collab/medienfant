/**
 * 메디앙팡(MediEnfant) 공통 타입 정의
 */

export const SOURCE_IDS = [
  "medlineplus",
  "nidcd",
  "mayoclinic",
  "clevelandclinic",
  "msdmanuals",
] as const;

export type SourceId = (typeof SOURCE_IDS)[number];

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

/** Wikimedia Commons 에서 가져온 참고 이미지 1장 */
export interface WikiImage {
  /** 확장자를 뺀 파일 제목 (예: HearingLoss) */
  title: string;
  /** 600px 썸네일 URL (upload.wikimedia.org / thumb.wikimedia.org) */
  thumbnailUrl: string;
  /** 파일 설명 페이지(출처) URL */
  descriptionUrl: string;
  /** 라이선스 표시 (예: CC BY-SA 3.0). 모르면 빈 문자열 */
  license: string;
  width: number;
  height: number;
}

/** 추천 진료과 기반 지도 검색 링크 */
export interface DepartmentLinks {
  kakaoMap: string;
  naverMap: string;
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
  summary: {
    /** ① 한눈에 보는 쉬운 요약 본문 */
    body: string;
    /** 핵심 포인트 불릿 */
    points: string[];
  };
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
}

/** 화면에 그대로 그리는 추천 사이트 카드 */
export interface SourceCard {
  id: SourceId;
  name: string;
  nameKo: string;
  org: string;
  /** 이 사이트에서 무엇을 보면 좋은지 (한국어) */
  tip: string;
  /** 원문(또는 사이트 검색) URL */
  url: string;
  /** 구글 번역으로 보기 URL. 번역이 의미 없으면 null */
  translateUrl: string | null;
  /** url 이 특정 글 페이지가 아니라 사이트/구글 검색 결과인지 */
  isSearchFallback: boolean;
  /** 이 사이트에서 직접 검색하는 URL (항상 존재) */
  searchUrl: string;
}

/** 이미지·다이어그램 외부 검색 링크 */
export interface SearchLinks {
  googleImages: string;
  googleImagesQuery: string;
  wikimediaCommons: string;
  wikimediaCommonsQuery: string;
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
  summary: {
    body: string;
    points: string[];
  };
  wordBreakdown: WordPart[];
  checklist: string[];
  questions: string[];
  links: SearchLinks;
  sources: SourceCard[];
  /** 추천 진료과 (예: 이비인후과) */
  recommendedDepartment: string;
  /** 추천 진료과 기반 카카오맵·네이버지도 검색 링크 */
  departmentLinks: DepartmentLinks;
  /** 참고용 국내 주요 의료진 Top 5 */
  topDoctors: TopDoctor[];
  /** Wikimedia Commons 참고 이미지 최대 4장 (없으면 []) */
  images: WikiImage[];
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
      radius: number;
      totalCount: number;
      hospitals: Hospital[];
    }
  | { ok: false; error: ApiError };

export const DISCLAIMER_TEXT =
  "메디앙팡은 건강 정보를 쉽게 이해하도록 돕는 참고용 도구이며, 의학적 진단·치료를 대체하지 않습니다. AI가 생성한 정보는 부정확할 수 있으니 반드시 의사·약사 등 의료 전문가와 상담하세요. 응급 상황이 의심되면 즉시 119 또는 가까운 응급실을 이용하세요.";

export const IMAGE_ANALYSIS_DISCLAIMER =
  "AI 사진 분석은 참고용이며 응급/외상은 반드시 전문의 진료를 받으세요.";

export const TOP_DOCTORS_DISCLAIMER =
  "AI 학습 정보 기반 참고용이며 실제 진료 가능 여부와 예약은 각 병원 공식 홈페이지에서 확인해 주세요.";
