import type { DepartmentLinks, MediMapLinks } from "./types";

/** 구글 이미지 검색용 쿼리 */
export function buildGoogleImagesQuery(englishTerm: string, abbreviation: string): string {
  const abbr = abbreviation ? ` (${abbreviation})` : "";
  return `${englishTerm}${abbr} medical diagram`;
}

/**
 * 외부 이미지/다이어그램 '검색' 링크만 만든다.
 * 저작권·핫링크 문제를 피하기 위해 이미지를 직접 퍼오지 않고 검색 결과로 보낸다.
 */
export function buildSearchLinks(englishTerm: string, abbreviation: string): MediMapLinks {
  const googleImagesQuery = buildGoogleImagesQuery(englishTerm, abbreviation);

  return {
    googleImages: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(googleImagesQuery)}`,
    googleImagesQuery,
    // EBS 〈명의〉 영상 링크는 실제 공식 영상이 확인될 때만 채운다
    // (라이브 검색은 /api/search, 기본 예시는 example-data.ts 에서 검증된 영상을 지정).
    ebsYoutubeUrl: null,
    ebsYoutubeTitle: null,
  };
}

/** 추천 진료과로 카카오맵 주변 검색 바로가기 링크를 만든다. */
export function buildDepartmentLinks(department: string): DepartmentLinks {
  const query = department.trim() || "병원";
  return {
    kakaoMap: `https://map.kakao.com/link/search/${encodeURIComponent(query)}`,
  };
}

/** 네이버 통합 검색 링크 */
export function buildNaverSearchUrl(query: string): string {
  return `https://search.naver.com/search.naver?query=${encodeURIComponent(query.trim())}`;
}

/** 구글 검색 링크 */
export function buildGoogleSearchUrl(query: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(query.trim())}`;
}
