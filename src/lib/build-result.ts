import { buildDepartmentLinks, buildSearchLinks } from "./links";
import { SOURCE_DEFS, SOURCE_DEF_BY_ID, isAllowedSourceUrl, isSourceId } from "./sources";
import {
  DISCLAIMER_TEXT,
  type DietGuide,
  type MediMapResult,
  type ModelOutput,
  type ModelSourceTip,
  type SourceCard,
  type SourceId,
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

/** 사이트별 카드 5개를 만든다. AI가 준 URL은 도메인을 검증해 안전할 때만 사용한다. */
export function buildSourceCards(
  englishTerm: string,
  tips: ModelSourceTip[],
): SourceCard[] {
  const tipById = new Map<SourceId, { url: string; tip: string }>();
  for (const raw of Array.isArray(tips) ? tips : []) {
    if (!raw || !isSourceId(raw.id)) continue;
    if (tipById.has(raw.id)) continue;
    tipById.set(raw.id, { url: clampText(raw.url, 500), tip: clampText(raw.tip, 500) });
  }

  return SOURCE_DEFS.map((def) => {
    const fromModel = tipById.get(def.id);
    const searchUrl = def.searchUrl(englishTerm);
    const modelUrl = fromModel?.url ?? "";
    const hasDirectUrl = isAllowedSourceUrl(modelUrl, def);
    const url = hasDirectUrl ? modelUrl : searchUrl;
    const isSearchFallback = !hasDirectUrl;

    return {
      id: def.id,
      name: def.name,
      nameKo: def.nameKo,
      org: def.org,
      tip: fromModel?.tip?.trim() ? fromModel.tip : def.defaultTip,
      url,
      isSearchFallback,
      searchUrl,
    };
  });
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

  return {
    query: clampText(query, 80),
    koreanName,
    englishTerm,
    abbreviation,
    pronunciation: clampText(model.pronunciation, 160),
    abbreviationPronunciation: clampText(model.abbreviationPronunciation, 80),
    ipa: clampText(model.ipa, 160),
    oneLiner: clampText(model.oneLiner, 300),
    summary: {
      body: clampText(model.summary?.body, 1500),
      points: clampList(model.summary?.points, 6, 300),
    },
    wordBreakdown,
    checklist: clampList(model.checklist, 8, 300),
    questions: clampList(model.questions, 8, 300),
    links: buildSearchLinks(englishTerm, abbreviation),
    sources: buildSourceCards(englishTerm, model.sourceTips),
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
