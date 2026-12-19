/**
 * 메디맵(MediMap) 공통 타입 정의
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
  | "INTERNAL_ERROR";

export interface ApiError {
  code: ApiErrorCode;
  message: string;
  suggestions?: string[];
}

export type SearchApiResponse =
  | { ok: true; result: MediMapResult }
  | { ok: false; error: ApiError };

export const DISCLAIMER_TEXT =
  "메디맵은 건강 정보를 쉽게 이해하도록 돕는 참고용 도구이며, 의학적 진단·치료를 대체하지 않습니다. AI가 생성한 정보는 부정확할 수 있으니 반드시 의사·약사 등 의료 전문가와 상담하세요. 응급 상황이 의심되면 즉시 119 또는 가까운 응급실을 이용하세요.";
