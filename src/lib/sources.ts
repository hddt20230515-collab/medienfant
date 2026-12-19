import type { SourceId } from "./types";

/**
 * 신뢰할 수 있는 영문 의학 정보 사이트 5곳.
 * - allowedHosts: AI가 돌려준 URL이 이 사이트 소유인지 검증할 때 사용
 * - searchUrl: AI가 정확한 글 URL을 주지 못했을 때 쓰는 사이트 검색(또는 구글 사이트 검색) URL
 * - isGoogleSiteSearch: searchUrl이 구글 검색 결과인지 (이 경우 번역 링크는 제공하지 않음)
 */
export interface SourceDef {
  id: SourceId;
  name: string;
  nameKo: string;
  org: string;
  allowedHosts: string[];
  homeUrl: string;
  defaultTip: string;
  searchUrl: (englishQuery: string) => string;
  isGoogleSiteSearch: boolean;
}

const enc = (value: string) => encodeURIComponent(value);

export const SOURCE_DEFS: SourceDef[] = [
  {
    id: "medlineplus",
    name: "MedlinePlus",
    nameKo: "메드라인플러스",
    org: "미국 국립의학도서관 (NLM · NIH)",
    allowedHosts: ["medlineplus.gov"],
    homeUrl: "https://medlineplus.gov/",
    defaultTip:
      "미국 국립의학도서관이 운영하는 환자용 백과사전이에요. 질환의 정의·원인·증상·검사·치료를 쉬운 영어로 정리해 두어 처음 훑어보기 좋고, 페이지 아래 'Medical Encyclopedia' 항목에서 세부 설명을 이어 볼 수 있어요.",
    searchUrl: (q) =>
      `https://www.google.com/search?q=${enc(`site:medlineplus.gov ${q}`)}&hl=ko`,
    isGoogleSiteSearch: true,
  },
  {
    id: "nidcd",
    name: "NIDCD (NIH)",
    nameKo: "미국 국립난청·의사소통장애 연구소",
    org: "미국 국립보건원 (NIH)",
    allowedHosts: ["nidcd.nih.gov"],
    homeUrl: "https://www.nidcd.nih.gov/health",
    defaultTip:
      "귀·청각·후각·미각·발성 장애를 다루는 미국 국립보건원 산하 기관이에요. 'Health Information' 아래 질환별 페이지에서 최신 연구 기반의 정의·증상·치료 요약을 무료로 읽을 수 있어요.",
    searchUrl: (q) =>
      `https://www.nidcd.nih.gov/search?search_api_fulltext=${enc(q)}`,
    isGoogleSiteSearch: false,
  },
  {
    id: "mayoclinic",
    name: "Mayo Clinic",
    nameKo: "메이오 클리닉",
    org: "미국 메이오 클리닉",
    allowedHosts: ["mayoclinic.org"],
    homeUrl: "https://www.mayoclinic.org/",
    defaultTip:
      "환자 눈높이의 'Symptoms & causes → Diagnosis & treatment' 구조로 정리되어 있어요. 증상 자가 점검과 진료 시 예상되는 검사·치료 흐름을 파악하기 좋고, 페이지 끝의 'Preparing for your appointment'에서 의사에게 물어볼 질문 예시도 볼 수 있어요.",
    searchUrl: (q) =>
      `https://www.google.com/search?q=${enc(`site:mayoclinic.org ${q}`)}&hl=ko`,
    isGoogleSiteSearch: true,
  },
  {
    id: "clevelandclinic",
    name: "Cleveland Clinic",
    nameKo: "클리블랜드 클리닉",
    org: "미국 클리블랜드 클리닉",
    allowedHosts: ["my.clevelandclinic.org", "clevelandclinic.org"],
    homeUrl: "https://my.clevelandclinic.org/health",
    defaultTip:
      "'Overview → Symptoms → Causes → Diagnosis → Treatment' 순서로 읽기 쉽게 구성되어 있어요. 'Medically Reviewed' 표시가 붙은 글이라 최신성과 출처를 확인하며 읽기 좋고, 같은 질환의 관련 글 링크도 풍부해요.",
    searchUrl: (q) => `https://my.clevelandclinic.org/search?q=${enc(q)}`,
    isGoogleSiteSearch: false,
  },
  {
    id: "msdmanuals",
    name: "MSD Manuals",
    nameKo: "MSD 매뉴얼",
    org: "MSD · Merck Manuals",
    allowedHosts: ["msdmanuals.com"],
    homeUrl: "https://www.msdmanuals.com/home",
    defaultTip:
      "의학 교과서로도 쓰이는 'Professional Edition'과 환자용 'Consumer Version'을 모두 무료로 제공해요. Professional 버전에서는 원인 감별·검사 소견·약물 치료 지침까지, Consumer 버전에서는 쉬운 요약을 볼 수 있어요.",
    searchUrl: (q) =>
      `https://www.msdmanuals.com/home/searchresults?query=${enc(q)}`,
    isGoogleSiteSearch: false,
  },
];

export const SOURCE_DEF_BY_ID: Record<SourceId, SourceDef> = SOURCE_DEFS.reduce(
  (acc, def) => {
    acc[def.id] = def;
    return acc;
  },
  {} as Record<SourceId, SourceDef>,
);

export function isSourceId(value: unknown): value is SourceId {
  return typeof value === "string" && value in SOURCE_DEF_BY_ID;
}

/** AI가 준 URL이 해당 사이트의 https 주소가 맞는지 검증 */
export function isAllowedSourceUrl(rawUrl: string, def: SourceDef): boolean {
  if (!rawUrl) return false;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:") return false;
    if (url.username || url.password) return false;
    const host = url.hostname.toLowerCase();
    return def.allowedHosts.some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`),
    );
  } catch {
    return false;
  }
}
