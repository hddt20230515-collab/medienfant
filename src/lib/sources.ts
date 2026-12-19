import type { SourceId } from "./types";

/**
 * 국내외 전문 의료 자료 기관 카탈로그.
 * - allowedHosts: AI(또는 카탈로그)가 준 URL이 이 기관 소유인지 검증할 때 사용
 * - searchUrl: 직접 글이 없거나 링크 접속 검증에 실패했을 때 쓰는 공식 도메인 검색(구글 site: 검색 등) URL
 */
export type SourceKind = "association" | "hospital" | "government" | "journal" | "general";

export interface SourceDef {
  id: SourceId;
  name: string;
  nameKo: string;
  org: string;
  kind: SourceKind;
  /** 대표 공식 도메인 (표시·검색 폴백용) */
  domain: string;
  allowedHosts: string[];
  homeUrl: string;
  defaultTip: string;
  /** 직접 글이 없거나 링크 검증 실패 시 쓰는 검색 URL (koreanQuery 는 한국어 자료 사이트용 보조 검색어) */
  searchUrl: (englishQuery: string, koreanQuery?: string) => string;
}

const enc = (value: string) => encodeURIComponent(value);

/** 구글 site: 검색 (해당 공식 도메인 안에서 영문 질환명 검색) */
const googleSiteSearch = (domain: string, query: string) =>
  `https://www.google.com/search?q=${enc(`site:${domain} ${query}`)}&hl=ko`;

/** PubMed 공통 논문 항목 id */
export const PUBMED_SOURCE_ID = "pubmed";

export const SOURCE_DEFS: SourceDef[] = [
  /* ── 국내 공신력 자료 (모든 진료과 공통 우선) ─────────────────── */
  {
    id: "kdca",
    name: "KDCA 국가건강정보포털",
    nameKo: "질병관리청 국가건강정보포털",
    org: "질병관리청 (KDCA)",
    kind: "government",
    domain: "health.kdca.go.kr",
    allowedHosts: ["health.kdca.go.kr"],
    homeUrl:
      "https://health.kdca.go.kr/healthinfo/biz/health/gnrlzHealthInfo/gnrlzHealthInfo/gnrlzHealthInfoMain.do",
    defaultTip:
      "질병관리청이 운영하는 국가건강정보포털이에요. 주요 질환의 정의·원인·증상·검사·치료·예방을 국내 보건 당국 기준의 한국어 자료로 확인할 수 있어요.",
    searchUrl: (q, koreanQuery) =>
      googleSiteSearch("health.kdca.go.kr", koreanQuery?.trim() || q),
  },

  /* ── 소아청소년과 ─────────────────────────────────────────────── */
  {
    id: "healthychildren",
    name: "HealthyChildren.org",
    nameKo: "헬시칠드런 (AAP)",
    org: "미국소아과학회 (AAP)",
    kind: "association",
    domain: "healthychildren.org",
    allowedHosts: ["healthychildren.org"],
    homeUrl: "https://www.healthychildren.org/English/Pages/default.aspx",
    defaultTip:
      "미국소아과학회(AAP)가 운영하는 부모용 소아 건강 사이트예요. 'Diseases & Conditions'에서 아이 질환의 증상·치료·예방 접종 정보를 미국 소아과 지침 기준으로 확인할 수 있어요.",
    searchUrl: (q) => googleSiteSearch("healthychildren.org", q),
  },
  /* ── 공통 ────────────────────────────────────────────────────── */
  {
    id: "medlineplus",
    name: "MedlinePlus",
    nameKo: "메드라인플러스",
    org: "미국 국립의학도서관 (NLM · NIH)",
    kind: "government",
    domain: "medlineplus.gov",
    allowedHosts: ["medlineplus.gov"],
    homeUrl: "https://medlineplus.gov/",
    defaultTip:
      "미국 국립의학도서관이 운영하는 환자용 백과사전이에요. 질환의 정의·원인·증상·검사·치료를 쉬운 영어로 정리해 두어 처음 훑어보기 좋고, 페이지 아래 'Medical Encyclopedia' 항목에서 세부 설명을 이어 볼 수 있어요.",
    searchUrl: (q) => googleSiteSearch("medlineplus.gov", q),
  },
  {
    id: "mayoclinic",
    name: "Mayo Clinic",
    nameKo: "메이오 클리닉",
    org: "미국 메이오 클리닉",
    kind: "hospital",
    domain: "mayoclinic.org",
    allowedHosts: ["mayoclinic.org"],
    homeUrl: "https://www.mayoclinic.org/",
    defaultTip:
      "환자 눈높이의 'Symptoms & causes → Diagnosis & treatment' 구조로 정리되어 있어요. 증상 자가 점검과 진료 시 예상되는 검사·치료 흐름을 파악하기 좋고, 페이지 끝의 'Preparing for your appointment'에서 의사에게 물어볼 질문 예시도 볼 수 있어요.",
    searchUrl: (q) => googleSiteSearch("mayoclinic.org", q),
  },
  {
    id: "clevelandclinic",
    name: "Cleveland Clinic",
    nameKo: "클리블랜드 클리닉",
    org: "미국 클리블랜드 클리닉",
    kind: "hospital",
    domain: "clevelandclinic.org",
    allowedHosts: ["my.clevelandclinic.org", "clevelandclinic.org"],
    homeUrl: "https://my.clevelandclinic.org/health",
    defaultTip:
      "'Overview → Symptoms → Causes → Diagnosis → Treatment' 순서로 읽기 쉽게 구성되어 있어요. 'Medically Reviewed' 표시가 붙은 글이라 최신성과 출처를 확인하며 읽기 좋고, 같은 질환의 관련 글 링크도 풍부해요.",
    searchUrl: (q) => googleSiteSearch("clevelandclinic.org", q),
  },
  {
    id: "hopkinsmedicine",
    name: "Johns Hopkins Medicine",
    nameKo: "존스홉킨스 메디신",
    org: "미국 존스홉킨스 의과대학·병원",
    kind: "hospital",
    domain: "hopkinsmedicine.org",
    allowedHosts: ["hopkinsmedicine.org"],
    homeUrl: "https://www.hopkinsmedicine.org/health",
    defaultTip:
      "존스홉킨스 의대 교수진이 감수한 'Health Conditions' 글에서 질환의 원인·검사·치료를 정리해 볼 수 있어요. 복잡하고 드문 질환의 최신 치료 정보도 함께 다뤄요.",
    searchUrl: (q) => googleSiteSearch("hopkinsmedicine.org", q),
  },
  {
    id: "fda",
    name: "FDA",
    nameKo: "미국 식품의약국",
    org: "미국 식품의약국 (FDA)",
    kind: "government",
    domain: "fda.gov",
    allowedHosts: ["fda.gov"],
    homeUrl: "https://www.fda.gov/",
    defaultTip:
      "의약품·백신·의료기기의 승인 정보와 안전성 경고를 제공하는 미국 규제 기관이에요. 'Drugs'와 'Vaccines, Blood & Biologics'에서 이 질환에 쓰이는 약의 승인 사항과 주의사항을 확인할 수 있어요.",
    searchUrl: (q) => googleSiteSearch("fda.gov", q),
  },

  /* ── 피부과 ──────────────────────────────────────────────────── */
  {
    id: "aad",
    name: "AAD",
    nameKo: "미국피부과학회",
    org: "미국피부과학회 (American Academy of Dermatology)",
    kind: "association",
    domain: "aad.org",
    allowedHosts: ["aad.org"],
    homeUrl: "https://www.aad.org/public",
    defaultTip:
      "미국피부과학회가 운영하는 'Public' 섹션에서 피부 질환별 증상 사진과 치료법을 피부과 전문의 감수로 정리해 두었어요. 질환별 'Self-care'와 진료 안내도 함께 볼 수 있어요.",
    searchUrl: (q) => googleSiteSearch("aad.org", q),
  },

  /* ── 이비인후과 ───────────────────────────────────────────────── */
  {
    id: "enthealth",
    name: "ENT Health",
    nameKo: "미국이비인후과학회 ENT Health",
    org: "미국이비인후과학회 (AAO-HNS)",
    kind: "association",
    domain: "enthealth.org",
    allowedHosts: ["enthealth.org"],
    homeUrl: "https://www.enthealth.org/conditions/",
    defaultTip:
      "미국이비인후과학회(AAO-HNS)가 환자용으로 운영하는 사이트예요. 'Conditions' 메뉴에서 귀·코·목·두경부 질환을 증상·원인·치료 순서로 정리해 두어 진료 전 읽기 좋아요.",
    searchUrl: (q) => googleSiteSearch("enthealth.org", q),
  },
  {
    id: "nidcd",
    name: "NIDCD (NIH)",
    nameKo: "미국 국립난청·의사소통장애 연구소",
    org: "미국 국립보건원 (NIH)",
    kind: "government",
    domain: "nidcd.nih.gov",
    allowedHosts: ["nidcd.nih.gov"],
    homeUrl: "https://www.nidcd.nih.gov/health",
    defaultTip:
      "귀·청각·후각·미각·발성 장애를 다루는 미국 국립보건원 산하 기관이에요. 'Health Information' 아래 질환별 페이지에서 최신 연구 기반의 정의·증상·치료 요약을 무료로 읽을 수 있어요.",
    searchUrl: (q) =>
      `https://www.nidcd.nih.gov/search?search_api_fulltext=${enc(q)}`,
  },

  /* ── 정형외과·재활의학과 ───────────────────────────────────────── */
  {
    id: "orthoinfo",
    name: "OrthoInfo",
    nameKo: "미국정형외과학회 OrthoInfo",
    org: "미국정형외과학회 (AAOS)",
    kind: "association",
    domain: "orthoinfo.aaos.org",
    allowedHosts: ["orthoinfo.aaos.org", "orthoinfo.org"],
    homeUrl: "https://orthoinfo.aaos.org/en/",
    defaultTip:
      "미국정형외과학회(AAOS)의 환자 교육 사이트예요. 'Treatment'와 'Recovery'에서 뼈·관절·척추 질환의 수술·비수술 치료와 재활 운동을 그림과 함께 설명해요.",
    searchUrl: (q) => googleSiteSearch("orthoinfo.aaos.org", q),
  },

  /* ── 안과 ────────────────────────────────────────────────────── */
  {
    id: "aao",
    name: "AAO Eye Health",
    nameKo: "미국안과학회",
    org: "미국안과학회 (American Academy of Ophthalmology)",
    kind: "association",
    domain: "aao.org",
    allowedHosts: ["aao.org"],
    homeUrl: "https://www.aao.org/eye-health",
    defaultTip:
      "미국안과학회의 'Eye Health' 섹션에서 안과 전문의가 감수한 질환별 증상·검사·치료 설명을 볼 수 있어요. 'Ask an Ophthalmologist' 코너도 함께 있어요.",
    searchUrl: (q) => googleSiteSearch("aao.org", q),
  },
  {
    id: "nei",
    name: "NEI (NIH)",
    nameKo: "미국 국립안연구소",
    org: "미국 국립보건원 (NIH)",
    kind: "government",
    domain: "nei.nih.gov",
    allowedHosts: ["nei.nih.gov"],
    homeUrl: "https://www.nei.nih.gov/learn-about-eye-health",
    defaultTip:
      "미국 NIH 산하 국립안연구소의 'Eye Health' 페이지에서 주요 안질환의 정의·증상·치료와 임상시험 정보를 무료로 볼 수 있어요.",
    searchUrl: (q) => googleSiteSearch("nei.nih.gov", q),
  },

  /* ── 소화기내과 ───────────────────────────────────────────────── */
  {
    id: "gi",
    name: "ACG",
    nameKo: "미국소화기학회",
    org: "미국소화기학회 (American College of Gastroenterology)",
    kind: "association",
    domain: "gi.org",
    allowedHosts: ["gi.org"],
    homeUrl: "https://gi.org/patients/",
    defaultTip:
      "미국소화기학회(ACG)의 환자용 'Patient Information'에서 위·장·간·췌장 질환별 증상과 치료 지침을 소화기 전문의 감수로 정리해 두었어요.",
    searchUrl: (q) => googleSiteSearch("gi.org", q),
  },
  {
    id: "niddk",
    name: "NIDDK (NIH)",
    nameKo: "미국 국립당뇨병·소화기·신장병 연구소",
    org: "미국 국립보건원 (NIH)",
    kind: "government",
    domain: "niddk.nih.gov",
    allowedHosts: ["niddk.nih.gov"],
    homeUrl: "https://www.niddk.nih.gov/health-information",
    defaultTip:
      "미국 NIH 산하 NIDDK의 'Health Information'에서 소화기·간·신장·내분비 질환의 정의·증상·검사·치료를 근거 중심으로 정리해 볼 수 있어요.",
    searchUrl: (q) => googleSiteSearch("niddk.nih.gov", q),
  },

  /* ── 신경과 ──────────────────────────────────────────────────── */
  {
    id: "ninds",
    name: "NINDS (NIH)",
    nameKo: "미국 국립신경질환·뇌졸중 연구소",
    org: "미국 국립보건원 (NIH)",
    kind: "government",
    domain: "ninds.nih.gov",
    allowedHosts: ["ninds.nih.gov"],
    homeUrl: "https://www.ninds.nih.gov/health-information/disorders",
    defaultTip:
      "미국 NIH 산하 국립신경질환 연구소의 'Disorders' 페이지에서 신경계 질환의 정의·원인·연구 현황과 임상시험 정보를 볼 수 있어요.",
    searchUrl: (q) => googleSiteSearch("ninds.nih.gov", q),
  },
  {
    id: "aan",
    name: "AAN",
    nameKo: "미국신경과학회",
    org: "미국신경과학회 (American Academy of Neurology)",
    kind: "association",
    domain: "aan.com",
    allowedHosts: ["aan.com"],
    homeUrl: "https://www.aan.com/",
    defaultTip:
      "미국신경과학회(AAN)의 환자·보호자용 신경 질환 정보로, 신경과 전문의가 진료에 참고하는 진료 지침과 환자 교육 자료를 찾을 수 있어요.",
    searchUrl: (q) => googleSiteSearch("aan.com", q),
  },

  /* ── 기타(내과·호흡기·알레르기·산부인과 등) ─────────────────────── */
  {
    id: "aaaai",
    name: "AAAAI",
    nameKo: "미국 알레르기·천식·면역학회",
    org: "미국 알레르기·천식·면역학회 (AAAAI)",
    kind: "association",
    domain: "aaaai.org",
    allowedHosts: ["aaaai.org"],
    homeUrl: "https://www.aaaai.org/tools-for-the-public/conditions-library",
    defaultTip:
      "미국 알레르기·천식·면역학회의 'Conditions Library'에서 알레르기·천식·면역 질환별 증상과 회피·치료 방법을 알레르기 전문의 기준으로 볼 수 있어요.",
    searchUrl: (q) => googleSiteSearch("aaaai.org", q),
  },
  {
    id: "cdc",
    name: "CDC",
    nameKo: "미국 질병통제예방센터",
    org: "미국 질병통제예방센터 (CDC)",
    kind: "government",
    domain: "cdc.gov",
    allowedHosts: ["cdc.gov"],
    homeUrl: "https://www.cdc.gov/",
    defaultTip:
      "미국 CDC가 제공하는 감염병·백신·만성질환 정보예요. 질환별 예방 수칙과 유행 정보, 예방 접종 권고를 공신력 있는 자료로 확인할 수 있어요.",
    searchUrl: (q) => googleSiteSearch("cdc.gov", q),
  },
  {
    id: "acog",
    name: "ACOG",
    nameKo: "미국산부인과학회",
    org: "미국산부인과학회 (American College of Obstetricians and Gynecologists)",
    kind: "association",
    domain: "acog.org",
    allowedHosts: ["acog.org"],
    homeUrl: "https://www.acog.org/womens-health",
    defaultTip:
      "미국산부인과학회(ACOG)의 'Women's Health' 섹션에서 임신·산부인과 질환에 대한 환자용 안내와 진료 권고를 볼 수 있어요.",
    searchUrl: (q) => googleSiteSearch("acog.org", q),
  },

  /* ── 공통 의학 논문 ───────────────────────────────────────────── */
  {
    id: PUBMED_SOURCE_ID,
    name: "PubMed (NIH)",
    nameKo: "미국 국립의학도서관 PubMed",
    org: "미국 국립의학도서관 (NLM · NIH)",
    kind: "journal",
    domain: "pubmed.ncbi.nlm.nih.gov",
    allowedHosts: ["pubmed.ncbi.nlm.nih.gov"],
    homeUrl: "https://pubmed.ncbi.nlm.nih.gov/",
    defaultTip:
      "미국 국립의학도서관이 운영하는 세계 최대 의학 논문 데이터베이스예요. 이 병과 관련된 최신 논문의 초록에서 연구 결과와 치료 근거를 확인할 수 있어요.",
    searchUrl: (q) => `https://pubmed.ncbi.nlm.nih.gov/?term=${enc(q)}`,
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

export function getSourceDef(id: SourceId): SourceDef | undefined {
  return SOURCE_DEF_BY_ID[id];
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

/**
 * 특정 질환·주제 글이 아니라 기관 홈(루트 경로)이나 홈페이지 주소만 가리키는 URL 인지.
 * 이런 주소는 '글 바로 보기'로 내보내지 않고 도메인 검색 폴백으로 돌린다.
 */
export function isSourceHomeUrl(rawUrl: string, def: SourceDef): boolean {
  try {
    const url = new URL(rawUrl);
    const path = url.pathname.replace(/\/+$/, "");
    if (!path) return true;
    try {
      const home = new URL(def.homeUrl);
      const homePath = home.pathname.replace(/\/+$/, "");
      if (
        url.hostname.toLowerCase() === home.hostname.toLowerCase() &&
        path.toLowerCase() === homePath.toLowerCase()
      ) {
        return true;
      }
    } catch {
      // homeUrl 파싱 실패는 무시
    }
    return false;
  } catch {
    return true;
  }
}

/** 직접 링크로 내보내도 되는 '특정 글' 공식 URL 인지 (도메인 + 홈 아님) */
export function isDirectSourceUrl(rawUrl: string, def: SourceDef): boolean {
  return isAllowedSourceUrl(rawUrl, def) && !isSourceHomeUrl(rawUrl, def);
}

/* ------------------------------------------------------------------ */
/* 진료과별 권위 기관 카탈로그                                            */
/* ------------------------------------------------------------------ */

export interface DepartmentSourceRule {
  key: string;
  label: string;
  /** 추천 진료과 문자열에 이 중 하나가 포함되면 이 규칙을 쓴다 (공백 제거 후 비교) */
  keywords: string[];
  /** PubMed(공통 논문)를 제외한 진료과 우선 기관 id (우선순위 순) */
  sourceIds: string[];
}

/** 위에서부터 먼저 맞는 규칙을 쓴다. 마지막 general 은 키워드 없이 모든 나머지 진료과를 받는다. */
export const DEPARTMENT_SOURCE_RULES: DepartmentSourceRule[] = [
  {
    key: "pediatrics",
    label: "소아청소년과",
    keywords: ["소아청소년", "소아과", "소아", "청소년", "어린이", "영유아", "신생아", "유아"],
    sourceIds: ["kdca", "healthychildren", "medlineplus", "mayoclinic", "fda"],
  },
  {
    key: "dermatology",
    label: "피부과",
    keywords: ["피부"],
    sourceIds: ["kdca", "aad", "mayoclinic", "clevelandclinic", "medlineplus"],
  },
  {
    key: "ent",
    label: "이비인후과",
    keywords: ["이비인후", "이비인", "귓", "청각", "난청", "코과", "후각", "두경부"],
    sourceIds: ["kdca", "enthealth", "nidcd", "mayoclinic", "clevelandclinic"],
  },
  {
    key: "ortho",
    label: "정형외과·재활의학과",
    keywords: ["정형", "재활", "척추", "관절", "골격", "근골격", "물리치료", "통증의학"],
    sourceIds: ["kdca", "orthoinfo", "mayoclinic", "clevelandclinic", "hopkinsmedicine"],
  },
  {
    key: "ophthalmology",
    label: "안과",
    keywords: ["안과", "안질", "시력", "망막", "녹내장", "백내장", "근시"],
    sourceIds: ["kdca", "aao", "nei", "mayoclinic"],
  },
  {
    key: "gastro",
    label: "소화기내과",
    keywords: ["소화기", "위장", "대장", "간질환", "간염", "췌장", "장염", "위염", "역류"],
    sourceIds: ["kdca", "gi", "niddk", "mayoclinic"],
  },
  {
    key: "neurology",
    label: "신경과",
    keywords: ["신경과", "신경외과", "뇌졸중", "뇌전증", "편두통", "치매", "파킨슨", "어지럼"],
    sourceIds: ["kdca", "ninds", "aan", "hopkinsmedicine"],
  },
  {
    key: "general",
    label: "내과·호흡기·알레르기·산부인과 등 기타",
    keywords: [],
    sourceIds: ["kdca", "aaaai", "cdc", "acog", "fda", "hopkinsmedicine", "medlineplus"],
  },
];

function normalizeDepartmentText(department: string): string {
  return (department ?? "").replace(/\s+/g, "").toLowerCase();
}

/** 추천 진료과 문자열로 진료과별 카탈로그 규칙을 찾는다 (없으면 기타 규칙). */
export function getDepartmentSourceRule(department: string): DepartmentSourceRule {
  const text = normalizeDepartmentText(department);
  for (const rule of DEPARTMENT_SOURCE_RULES) {
    if (rule.key === "general") continue;
    if (!text) continue;
    if (rule.keywords.some((keyword) => text.includes(keyword))) return rule;
  }
  return DEPARTMENT_SOURCE_RULES[DEPARTMENT_SOURCE_RULES.length - 1];
}

/** 진료과 우선 기관 id 목록 (PubMed 제외). */
export function getDepartmentSourceIds(department: string): string[] {
  const rule = getDepartmentSourceRule(department);
  return rule.sourceIds.filter((id) => isSourceId(id) && id !== PUBMED_SOURCE_ID);
}

/** 진료과 카탈로그 + PubMed. AI 프롬프트·카드 채우기에서 허용하는 전체 id. */
export function getAllowedSourceIds(department: string): string[] {
  return [...getDepartmentSourceIds(department), PUBMED_SOURCE_ID];
}

/** Gemini 시스템 프롬프트에 넣을 국내외 전문 자료 카탈로그 설명문 */
function buildSourceCatalogPrompt(): string {
  const defLines = SOURCE_DEFS.map(
    (def) => `- ${def.id}: ${def.name} / ${def.org} / ${def.domain}`,
  ).join("\n");

  const deptLines = DEPARTMENT_SOURCE_RULES.map((rule) => {
    const ids = [...rule.sourceIds, PUBMED_SOURCE_ID].join(", ");
    return `· ${rule.label}: ${ids}`;
  }).join("\n");

  return `[국내외 전문 자료 카탈로그 — id: 기관명 / 운영 기관 / 도메인]\n${defLines}\n\n[진료과별 우선 선택 id — kdca(질병관리청 국가건강정보포털)와 PubMed(pubmed)는 어느 진료과든 공통으로 1건 포함]\n${deptLines}\n· 공통 의학 논문: pubmed (PubMed · 미국 국립의학도서관 NLM·NIH · pubmed.ncbi.nlm.nih.gov)`;
}

export const SOURCE_CATALOG_PROMPT = buildSourceCatalogPrompt();
