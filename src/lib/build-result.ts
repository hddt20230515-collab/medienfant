import { buildDepartmentLinks, buildSearchLinks, toGoogleTranslateUrl } from "./links";
import { SOURCE_DEFS, SOURCE_DEF_BY_ID, isAllowedSourceUrl, isSourceId } from "./sources";
import { isAllowedWikimediaUrl } from "./wikimedia";
import {
  DISCLAIMER_TEXT,
  type MediMapResult,
  type ModelOutput,
  type ModelSourceTip,
  type SourceCard,
  type SourceId,
  type TopDoctor,
  type WikiImage,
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

/** Wikimedia Commons 이미지 최대 4장을 정리한다(허용 도메인만 유지). */
export function buildWikiImages(value: unknown): WikiImage[] {
  if (!Array.isArray(value)) return [];
  const out: WikiImage[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const thumbnailUrl = typeof rec.thumbnailUrl === "string" ? rec.thumbnailUrl : "";
    const descriptionUrl = typeof rec.descriptionUrl === "string" ? rec.descriptionUrl : "";
    const title = clampText(rec.title, 120);
    if (!title || !isAllowedWikimediaUrl(thumbnailUrl)) continue;
    out.push({
      title,
      thumbnailUrl,
      descriptionUrl: isAllowedWikimediaUrl(descriptionUrl) ? descriptionUrl : "",
      license: clampText(rec.license, 60),
      width: typeof rec.width === "number" && Number.isFinite(rec.width) ? rec.width : 0,
      height: typeof rec.height === "number" && Number.isFinite(rec.height) ? rec.height : 0,
    });
    if (out.length >= 4) break;
  }
  return out;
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
    // 구글 사이트 검색 결과는 번역 프록시로 열 수 없으므로 번역 링크를 숨긴다.
    const translateUrl =
      def.isGoogleSiteSearch && !hasDirectUrl ? null : toGoogleTranslateUrl(url);

    return {
      id: def.id,
      name: def.name,
      nameKo: def.nameKo,
      org: def.org,
      tip: fromModel?.tip?.trim() ? fromModel.tip : def.defaultTip,
      url,
      translateUrl,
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
  /** Wikimedia Commons 참고 이미지 (검색 실패 시 생략) */
  images?: WikiImage[];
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

  const topDoctors = buildTopDoctors(model.topDoctors);
  const recommendedDepartment =
    clampText(model.recommendedDepartment, 40) ||
    topDoctors[0]?.department ||
    "가정의학과";

  return {
    query: clampText(query, 80),
    koreanName: clampText(model.koreanName, 80) || clampText(query, 80),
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
    images: buildWikiImages(meta.images ?? []),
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
