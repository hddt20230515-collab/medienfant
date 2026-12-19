import type { WikiImage } from "./types";

/**
 * Wikimedia Commons API 로 영문 의학용어 관련 참고 이미지를 가져온다.
 * - 검색 전체가 느려지지 않도록 전체 예산 3.5초의 짧은 타임아웃을 걸고,
 *   실패하거나 응답이 없으면 빈 배열을 돌려주어 기존 검색이 정상 동작하게 한다.
 * - Commons 검색은 모든 단어를 AND 로 찾기 때문에, 전체 용어로 결과가 없으면
 *   수식어를 뺀 짧은 검색어(예: "Sensorineural Hearing Loss" → "Hearing Loss")로 이어서 시도한다.
 * - 무료 라이선스(jpg/png/svg) 이미지만 최대 4장 골라 썸네일(600px)을 제공한다.
 */

const WIKIMEDIA_API = "https://commons.wikimedia.org/w/api.php";
const WIKIMEDIA_TIMEOUT_MS = 3_500;
const WIKIMEDIA_ATTEMPT_TIMEOUT_MS = 1_800;
const WIKIMEDIA_MAX_IMAGES = 4;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/svg+xml"]);
const USER_AGENT =
  "MediEnfant/1.0 (reference health information web app; https://github.com/hddt20230515-collab/medienfant)";

interface WikimediaExtMetadataValue {
  value?: unknown;
}

interface WikimediaImageInfo {
  url?: unknown;
  thumburl?: unknown;
  descriptionurl?: unknown;
  mime?: unknown;
  thumbwidth?: unknown;
  thumbheight?: unknown;
  extmetadata?: Record<string, WikimediaExtMetadataValue | undefined>;
}

interface WikimediaPage {
  title?: unknown;
  imageinfo?: WikimediaImageInfo[];
}

interface WikimediaResponse {
  query?: { pages?: WikimediaPage[] };
  error?: { code?: string; info?: string };
}

/** https + wikimedia.org 하위 도메인만 허용 */
export function isAllowedWikimediaUrl(rawUrl: string): boolean {
  if (!rawUrl) return false;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:") return false;
    if (url.username || url.password) return false;
    const host = url.hostname.toLowerCase();
    return host === "wikimedia.org" || host.endsWith(".wikimedia.org");
  } catch {
    return false;
  }
}

function stripHtml(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** "File:Sudden_sensorineural_hearing_loss.svg" → "Sudden sensorineural hearing loss" */
export function cleanWikimediaTitle(rawTitle: string): string {
  return stripHtml(rawTitle)
    .replace(/^File:/i, "")
    .replace(/_/g, " ")
    .replace(/\.(jpe?g|png|svg|gif|webp|tiff?|bmp)$/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

function toPositiveNumber(value: unknown): number {
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) && num > 0 ? Math.round(num) : 0;
}

function toWikiImages(json: WikimediaResponse | null): WikiImage[] {
  const pages = Array.isArray(json?.query?.pages) ? json.query.pages : [];
  const images: WikiImage[] = [];
  const seen = new Set<string>();

  for (const page of pages) {
    const info = Array.isArray(page.imageinfo) ? page.imageinfo[0] : undefined;
    if (!info) continue;

    const mime = typeof info.mime === "string" ? info.mime.toLowerCase() : "";
    if (!ALLOWED_MIME.has(mime)) continue;

    const thumbUrl =
      typeof info.thumburl === "string"
        ? info.thumburl
        : typeof info.url === "string"
          ? info.url
          : "";
    if (!thumbUrl || !isAllowedWikimediaUrl(thumbUrl)) continue;
    if (seen.has(thumbUrl)) continue;

    const rawTitle = typeof page.title === "string" ? page.title : "";
    const title = cleanWikimediaTitle(rawTitle);
    if (!title) continue;

    const rawDescriptionUrl =
      typeof info.descriptionurl === "string" ? info.descriptionurl : "";
    const descriptionUrl = isAllowedWikimediaUrl(rawDescriptionUrl)
      ? rawDescriptionUrl
      : `https://commons.wikimedia.org/wiki/${encodeURIComponent(rawTitle)}`;

    const license = stripHtml(info.extmetadata?.LicenseShortName?.value).slice(0, 60);

    seen.add(thumbUrl);
    images.push({
      title,
      thumbnailUrl: thumbUrl,
      descriptionUrl,
      license,
      width: toPositiveNumber(info.thumbwidth),
      height: toPositiveNumber(info.thumbheight),
    });

    if (images.length >= WIKIMEDIA_MAX_IMAGES) break;
  }

  return images;
}

/** 전체 용어 → 수식어를 뺀 짧은 용어 → 마지막 두 단어 → 약어 순으로 검색 후보를 만든다. */
export function buildWikimediaQueryCandidates(
  englishTerm: string,
  abbreviation = "",
): string[] {
  const base = englishTerm.replace(/\s+/g, " ").trim();
  if (!base) return [];

  const words = base.split(" ").filter(Boolean);
  const candidates: string[] = [];
  const push = (value: string) => {
    const text = value.replace(/\s+/g, " ").trim();
    if (!text) return;
    if (candidates.some((existing) => existing.toLowerCase() === text.toLowerCase())) return;
    candidates.push(text);
  };

  push(base);
  if (words.length >= 3) push(words.slice(1).join(" "));
  if (words.length >= 4) push(words.slice(2).join(" "));
  if (words.length >= 2) push(words.slice(-2).join(" "));
  if (abbreviation.trim()) push(abbreviation.trim());

  return candidates.slice(0, 5);
}

async function requestWikimediaOnce(query: string, timeoutMs: number): Promise<WikiImage[]> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "search",
    gsrsearch: query,
    gsrnamespace: "6",
    gsrlimit: "12",
    prop: "imageinfo",
    iiprop: "url|extmetadata|mime",
    iiurlwidth: "600",
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${WIKIMEDIA_API}?${params.toString()}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "User-Agent": USER_AGENT,
      },
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) return [];

    const json = (await response.json()) as WikimediaResponse;
    if (json?.error) return [];

    return toWikiImages(json);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/**
 * 영문 의학용어(과 약어)로 Wikimedia Commons 의학 다이어그램/참고 이미지를 검색한다.
 * 어떤 이유로 실패하더라도 예외를 던지지 않고 [] 를 돌려준다.
 */
export async function fetchWikimediaImages(
  englishTerm: string,
  abbreviation = "",
): Promise<WikiImage[]> {
  const candidates = buildWikimediaQueryCandidates(englishTerm, abbreviation);
  if (candidates.length === 0) return [];

  const deadline = Date.now() + WIKIMEDIA_TIMEOUT_MS;

  for (const query of candidates) {
    const remaining = deadline - Date.now();
    if (remaining < 300) break;

    const images = await requestWikimediaOnce(
      query,
      Math.min(WIKIMEDIA_ATTEMPT_TIMEOUT_MS, remaining),
    );
    if (images.length > 0) return images;
  }

  return [];
}
