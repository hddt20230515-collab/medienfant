import type { SearchLinks } from "./types";

/** 구글 이미지 검색용 쿼리 */
export function buildGoogleImagesQuery(englishTerm: string, abbreviation: string): string {
  const abbr = abbreviation ? ` (${abbreviation})` : "";
  return `${englishTerm}${abbr} medical diagram`;
}

/** Wikimedia Commons 검색용 쿼리 */
export function buildWikimediaQuery(englishTerm: string, abbreviation: string): string {
  const abbr = abbreviation ? ` ${abbreviation}` : "";
  return `${englishTerm}${abbr}`;
}

/**
 * 외부 이미지/다이어그램 '검색' 링크만 만든다.
 * 저작권·핫링크 문제를 피하기 위해 이미지를 직접 퍼오지 않고 검색 결과로 보낸다.
 */
export function buildSearchLinks(englishTerm: string, abbreviation: string): SearchLinks {
  const googleImagesQuery = buildGoogleImagesQuery(englishTerm, abbreviation);
  const wikimediaCommonsQuery = buildWikimediaQuery(englishTerm, abbreviation);

  return {
    googleImages: `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(googleImagesQuery)}`,
    googleImagesQuery,
    wikimediaCommons: `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(
      wikimediaCommonsQuery,
    )}&title=Special:MediaSearch&type=image`,
    wikimediaCommonsQuery,
  };
}

/**
 * 영문 페이지를 구글 번역 프록시(translate.goog)로 열 수 있게 변환한다.
 * 예: https://www.nidcd.nih.gov/health/sudden-deafness
 *  -> https://www-nidcd-nih-gov.translate.goog/health/sudden-deafness?_x_tr_sl=en&_x_tr_tl=ko&_x_tr_hl=ko
 * 구글 검색 결과 URL처럼 번역 프록시가 동작하지 않는 주소는 null 을 돌려준다.
 */
export function toGoogleTranslateUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase();
    // translate.goog 프록시는 google.com 같은 구글 도메인을 지원하지 않는다.
    if (/(^|\.)google\.[a-z.]+$/.test(host) || host.endsWith("translate.goog")) {
      return null;
    }
    // 규칙: '-' 는 '--' 로, '.' 는 '-' 로 바꾼 호스트 이름 + ".translate.goog"
    const proxyHost = `${host.replace(/-/g, "--").replace(/\./g, "-")}.translate.goog`;
    const out = new URL(url.toString());
    out.hostname = proxyHost;
    out.searchParams.set("_x_tr_sl", "en");
    out.searchParams.set("_x_tr_tl", "ko");
    out.searchParams.set("_x_tr_hl", "ko");
    return out.toString();
  } catch {
    return null;
  }
}
