import { buildDepartmentLinks, buildSearchLinks } from "./links";
import {
  PUBMED_SOURCE_ID,
  SOURCE_DEF_BY_ID,
  getDepartmentSourceIds,
  isDirectSourceUrl,
  isSourceId,
} from "./sources";
import {
  DISCLAIMER_TEXT,
  type DietGuide,
  type DiseaseSummary,
  type MediMapResult,
  type ModelOutput,
  type ModelSourceTip,
  type SourceCard,
  type TopDoctor,
} from "./types";

function clampText(value: unknown, max = 600): string {
  if (typeof value !== "string") return "";
  const cleaned = value.replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ").trim();
  return cleaned.length > max ? `${cleaned.slice(0, max).trim()}…` : cleaned;
}

function clampList(value: unknown, maxItems: number, maxLength = 400): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    const text = clampText(item, maxLength);
    if (!text) continue;
    if (out.includes(text)) continue;
    out.push(text);
    if (out.length >= maxItems) break;
  }
  return out;
}

/** 참고용 국내 주요 의료진 최대 5명을 정리한다. */
export function buildTopDoctors(value: unknown): TopDoctor[] {
  if (!Array.isArray(value)) return [];
  const out: TopDoctor[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const doctor: TopDoctor = {
      name: clampText(rec.name, 60),
      hospital: clampText(rec.hospital, 100),
      department: clampText(rec.department, 60),
      specialty: clampText(rec.specialty, 200),
      reason: clampText(rec.reason, 400),
    };
    if (!doctor.name || !doctor.hospital) continue;
    out.push(doctor);
    if (out.length >= 5) break;
  }
  return out;
}

/**
 * 모델이 준 음식·과일·식단·생활 관리 안내를 방어적으로 정리한다.
 * 필드가 누락되거나 배열이 아니면 빈 배열로 둔다.
 */
export function buildDietGuide(value: unknown): DietGuide {
  const rec =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  return {
    helpfulFoods: clampList(rec.helpfulFoods, 5, 300),
    helpfulFruits: clampList(rec.helpfulFruits, 4, 300),
    mealTips: clampList(rec.mealTips, 4, 300),
    avoidFoods: clampList(rec.avoidFoods, 5, 300),
    lifestyleTips: clampList(rec.lifestyleTips, 4, 300),
  };
}

/** 모델이 topDoctors를 비워 보낼 때 자동으로 채우는 대표 상급종합병원 5곳 */
export const FALLBACK_TOP_HOSPITALS = [
  "서울대학교병원",
  "삼성서울병원",
  "서울아산병원",
  "세브란스병원",
  "분당서울대학교병원",
] as const;

/**
 * 모델이 개별 의료진을 확보하지 못해 topDoctors가 비어 있을 때,
 * 추천 진료과와 병명을 활용해 국내 대표 상급종합병원의 해당 진료과/전문 클리닉 참고 리스트를 만든다.
 * 사실과 다른 개인 이름을 지어내지 않고 병원·진료과·클리닉 단위로만 안내한다.
 */
export function buildFallbackTopDoctors(
  department: string,
  condition: string,
): TopDoctor[] {
  const dept = clampText(department, 60) || "가정의학과";
  const name = clampText(condition, 80);
  const clinicName = name ? `${dept} ${name} 클리닉` : `${dept} 전문 클리닉`;
  const specialty = name ? `${name} 진료·검사` : `${dept} 진료·검사`;

  return FALLBACK_TOP_HOSPITALS.map((hospital) => ({
    name: clinicName,
    hospital,
    department: dept,
    specialty,
    reason: `${hospital} ${dept}에서 ${name ? `${name} 관련 ` : ""}진료와 검사를 담당하는 전문 클리닉·진료팀을 참고할 수 있어요. 실제 진료 의료진은 병원 홈페이지나 대표번호로 확인해 보세요.`,
  }));
}

/**
 * 진료과에 맞는 해외 전문 자료 카드 4~5개(PubMed 공통 논문 1건 포함)를 만든다.
 * - AI가 고른 기관 중 해당 진료과 카탈로그에 있는 기관을 우선 쓰고, 부족하면 진료과 기본 기관으로 채운다.
 * - AI가 준 URL은 도메인을 검증해 안전할 때만 쓰고, 아니면 공식 도메인 검색 URL로 폴백한다.
 * - 실제 URL 접속 검증(HTTP 200~399)과 PubMed 실제 논문 연결은 verify-sources.ts 에서 후처리한다.
 */
export function buildSourceCards(
  englishTerm: string,
  tips: ModelSourceTip[],
  department: string,
): SourceCard[] {
  const tipById = new Map<string, { url: string; tip: string }>();
  const modelOrder: string[] = [];
  for (const raw of Array.isArray(tips) ? tips : []) {
    if (!raw || !isSourceId(raw.id)) continue;
    if (tipById.has(raw.id)) continue;
    tipById.set(raw.id, { url: clampText(raw.url, 500), tip: clampText(raw.tip, 500) });
    modelOrder.push(raw.id);
  }

  const departmentIds = getDepartmentSourceIds(department);
  const selected: string[] = [];

  // 1) AI가 고른 기관 중 이 진료과 카탈로그에 있는 기관을 우선 선택 (최대 4개, PubMed는 따로 추가)
  for (const id of modelOrder) {
    if (selected.length >= 4) break;
    if (id === PUBMED_SOURCE_ID) continue;
    if (departmentIds.includes(id) && !selected.includes(id)) selected.push(id);
  }
  // 2) 부족하면 진료과 카탈로그의 기본 기관으로 채운다
  for (const id of departmentIds) {
    if (selected.length >= 4) break;
    if (!selected.includes(id)) selected.push(id);
  }

  const toCard = (id: string): SourceCard | null => {
    const def = SOURCE_DEF_BY_ID[id];
    if (!def) return null;
    const fromModel = tipById.get(id);
    const searchUrl = def.searchUrl(englishTerm);
    const modelUrl = fromModel?.url ?? "";
    const hasDirectUrl = isDirectSourceUrl(modelUrl, def);
    return {
      id: def.id,
      name: def.name,
      nameKo: def.nameKo,
      org: def.org,
      kind: def.kind,
      domain: def.domain,
      tip: fromModel?.tip?.trim() ? fromModel.tip : def.defaultTip,
      url: hasDirectUrl ? modelUrl : searchUrl,
      isSearchFallback: !hasDirectUrl,
      searchUrl,
    };
  };

  const cards = selected
    .map(toCard)
    .filter((card): card is SourceCard => card !== null);

  // 3) 공통 의학 논문(PubMed) 1건은 항상 포함. 실제 PMID 연결·검증은 verify-sources.ts 에서 한다.
  const pubmedDef = SOURCE_DEF_BY_ID[PUBMED_SOURCE_ID];
  if (pubmedDef) {
    const pubTip = tipById.get(PUBMED_SOURCE_ID)?.tip?.trim();
    const searchUrl = pubmedDef.searchUrl(englishTerm);
    cards.push({
      id: pubmedDef.id,
      name: pubmedDef.name,
      nameKo: pubmedDef.nameKo,
      org: pubmedDef.org,
      kind: pubmedDef.kind,
      domain: pubmedDef.domain,
      tip: pubTip || pubmedDef.defaultTip,
      url: searchUrl,
      isSearchFallback: true,
      searchUrl,
    });
  }

  return cards.slice(0, 5);
}

/**
 * 모델·예시 데이터의 질환 설명 summary 를 방어적으로 정리한다.
 * 구조화 필드(emergencyWarning·causes·symptoms·treatments·prevention)는
 * 비어 있으면 키를 생략해 기존 캐시·응답과 같은 모양을 유지한다.
 */
export function buildDiseaseSummary(value: unknown): DiseaseSummary {
  const rec =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  const emergencyWarning = clampText(rec.emergencyWarning, 400);
  const causes = clampList(rec.causes, 4, 300);
  const symptoms = clampList(rec.symptoms, 5, 300);
  const treatments = clampList(rec.treatments, 4, 300);
  const prevention = clampList(rec.prevention, 4, 300);
  return {
    body: clampText(rec.body, 1500),
    points: clampList(rec.points, 6, 300),
    ...(emergencyWarning ? { emergencyWarning } : {}),
    ...(causes.length > 0 ? { causes } : {}),
    ...(symptoms.length > 0 ? { symptoms } : {}),
    ...(treatments.length > 0 ? { treatments } : {}),
    ...(prevention.length > 0 ? { prevention } : {}),
  };
}

export interface BuildResultMeta {
  origin: "example" | "gemini";
  cached: boolean;
  model?: string;
  generatedAt?: string;
}

/**
 * 모델 출력(또는 예시 데이터)을 화면용 MediMapResult 로 정규화한다.
 * 링크·추천 사이트 카드 등 결정적으로 만들 수 있는 값은 여기서 채운다.
 */
export function buildResult(
  query: string,
  model: ModelOutput,
  meta: BuildResultMeta,
): MediMapResult {
  const englishTerm = clampText(model.englishTerm, 160);
  const abbreviation = clampText(model.abbreviation, 24);
  const wordBreakdown = (Array.isArray(model.wordBreakdown) ? model.wordBreakdown : [])
    .map((part) => ({
      term: clampText(part?.term, 80),
      meaning: clampText(part?.meaning, 160),
      note: clampText(part?.note, 400),
    }))
    .filter((part) => part.term || part.meaning)
    .slice(0, 8);

  const modelTopDoctors = buildTopDoctors(model.topDoctors);
  const recommendedDepartment =
    clampText(model.recommendedDepartment, 40) ||
    modelTopDoctors[0]?.department ||
    "가정의학과";
  const koreanName = clampText(model.koreanName, 80) || clampText(query, 80);
  const topDoctors =
    modelTopDoctors.length > 0
      ? modelTopDoctors
      : buildFallbackTopDoctors(recommendedDepartment, koreanName);
  const summary = buildDiseaseSummary(model.summary);

  return {
    query: clampText(query, 80),
    koreanName,
    englishTerm,
    abbreviation,
    pronunciation: clampText(model.pronunciation, 160),
    abbreviationPronunciation: clampText(model.abbreviationPronunciation, 80),
    ipa: clampText(model.ipa, 160),
    oneLiner: clampText(model.oneLiner, 300),
    summary,
    wordBreakdown,
    checklist: clampList(model.checklist, 8, 300),
    questions: clampList(model.questions, 8, 300),
    links: buildSearchLinks(englishTerm, abbreviation),
    sources: buildSourceCards(englishTerm, model.sourceTips, recommendedDepartment),
    recommendedDepartment,
    departmentLinks: buildDepartmentLinks(recommendedDepartment),
    topDoctors,
    dietGuide: buildDietGuide(model.dietGuide),
    disclaimer: DISCLAIMER_TEXT,
    meta: {
      origin: meta.origin,
      cached: meta.cached,
      ...(meta.model ? { model: meta.model } : {}),
      generatedAt: meta.generatedAt ?? new Date().toISOString(),
    },
  };
}

export { SOURCE_DEF_BY_ID };
