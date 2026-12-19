/**
 * 계절별 최근 유행·자주 찾는 질환 추천 검색어.
 *
 * `Asia/Seoul` 기준 현재 월로 계절을 판정해 대표 병명 6개와 라벨을 돌려준다.
 * 첫 화면의 추천 병명 칩(MediMapApp)이 이 값을 사용한다.
 */

export type SeasonKey = "winter" | "spring" | "summer" | "autumn";

export interface SeasonalRecommendedQueries {
  /** 계절 키 (winter·spring·summer·autumn) */
  season: SeasonKey;
  /** 화면에 보여 줄 라벨 예: "겨울철 유행 · 자주 찾는 병명" */
  label: string;
  /** 추천 병명 목록 (6개) */
  queries: string[];
}

const SEOUL_TIME_ZONE = "Asia/Seoul";

const SEASONAL_PRESETS: Record<SeasonKey, { label: string; queries: readonly string[] }> = {
  winter: {
    label: "겨울철 유행 · 자주 찾는 병명",
    queries: [
      "독감(인플루엔자)",
      "노로바이러스 장염",
      "RS바이러스 모세기관지염",
      "대상포진",
      "중이염",
      "돌발성 난청",
    ],
  },
  spring: {
    label: "봄철 유행 · 자주 찾는 병명",
    queries: [
      "알레르기 비염",
      "수족구병",
      "유행성 결막염",
      "아토피 피부염",
      "소아 천식",
      "돌발성 난청",
    ],
  },
  summer: {
    label: "여름철 유행 · 자주 찾는 병명",
    queries: [
      "수족구병",
      "급성 장염(식중독)",
      "구내염",
      "냉방병",
      "유행성 결막염",
      "일광 화상",
    ],
  },
  autumn: {
    label: "가을철 유행 · 자주 찾는 병명",
    queries: [
      "독감(인플루엔자)",
      "마이코플라스마 폐렴",
      "알레르기 비염",
      "대상포진",
      "아토피 피부염",
      "돌발성 난청",
    ],
  },
};

/** `Asia/Seoul` 기준 월(1~12)을 돌려준다. 잘못된 날짜면 현재 시각의 서울 월을 쓴다. */
function getSeoulMonth(now: Date): number {
  const valid = Number.isFinite(now.getTime()) ? now : new Date();
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: SEOUL_TIME_ZONE,
      month: "numeric",
    }).formatToParts(valid);
    const monthPart = parts.find((part) => part.type === "month");
    const month = Number(monthPart?.value);
    if (Number.isInteger(month) && month >= 1 && month <= 12) return month;
  } catch {
    // Intl timeZone 미지원 환경이면 아래 오프셋 계산으로 폴백한다.
  }
  // Asia/Seoul 은 UTC+9 고정(서머타임 없음)
  const seoul = new Date(valid.getTime() + 9 * 60 * 60 * 1000);
  return seoul.getUTCMonth() + 1;
}

/** 서울 기준 월을 계절 키로 바꾼다. */
export function getSeasonForMonth(month: number): SeasonKey {
  if (month === 12 || month === 1 || month === 2) return "winter";
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  return "autumn";
}

/**
 * `Asia/Seoul` 기준 현재 월에 맞는 계절별 유행 질환 추천 병명 6개와 라벨을 돌려준다.
 * - 겨울(12~2월), 봄(3~5월), 여름(6~8월), 가을(9~11월)
 * 반환값은 매번 새 배열 사본이라 호출자가 변형해도 내부 상수에 영향이 없다.
 */
export function getSeasonalRecommendedQueries(
  now: Date = new Date(),
): SeasonalRecommendedQueries {
  const season = getSeasonForMonth(getSeoulMonth(now));
  const preset = SEASONAL_PRESETS[season];
  return {
    season,
    label: preset.label,
    queries: [...preset.queries],
  };
}
