/**
 * 카카오 웹 검색 API(다음 검색) 로 EBS 〈명의〉 출연진·대학병원 교수 성함 같은
 * 공개 웹 근거 스니펫을 짧게 가져와 Gemini 프롬프트에 함께 넣는다.
 *
 * 더불어 카카오 동영상 검색 API(vclip)로 **실제 EBS 〈명의〉 공식 유튜브 영상이
 * 확인될 때만** 직접 영상 링크를 돌려준다. 확인되지 않으면 null 이며,
 * 화면에는 유튜브 버튼을 아예 표시하지 않는다(광고·비관련 영상 오해 방지).
 *
 * - `KAKAO_REST_API_KEY` 가 없으면 조회하지 않는다.
 * - 타임아웃(2초)·네트워크 오류·비정상 응답은 모두 조용히 폴백한다.
 *   (검색 보강 때문에 `/api/search` 자체가 막히면 안 된다.)
 */

const DEFAULT_KAKAO_API_BASE = "https://dapi.kakao.com";
const KAKAO_WEB_SEARCH_PATH = "/v2/search/web";
const KAKAO_VCLIP_SEARCH_PATH = "/v2/search/vclip";
const KAKAO_WEB_TIMEOUT_MS = 2_000;
const KAKAO_WEB_SIZE = 6;
const KAKAO_VCLIP_SIZE = 10;
const MAX_TITLE_CHARS = 120;
const MAX_SNIPPET_CHARS = 300;
const MAX_TOTAL_CHARS = 2_400;
const MAX_VIDEO_TITLE_CHARS = 140;
const MAX_VIDEO_AUTHOR_CHARS = 80;

interface KakaoWebDocument {
  title?: unknown;
  contents?: unknown;
  url?: unknown;
}

interface KakaoWebResponse {
  documents?: KakaoWebDocument[];
}

interface KakaoVclipDocument {
  title?: unknown;
  url?: unknown;
  author?: unknown;
}

interface KakaoVclipResponse {
  documents?: KakaoVclipDocument[];
}

/** 카카오 동영상 검색으로 확인된 EBS 〈명의〉 유튜브 영상 */
export interface VerifiedEbsVideo {
  /** 유튜브 직접 시청 링크 (https://www.youtube.com/watch?v=... 또는 https://youtu.be/...) */
  url: string;
  /** 영상 제목 (HTML 태그·엔티티 정리 후) */
  title: string;
}

function getKakaoWebApiBase(): string {
  const override = process.env.KAKAO_WEB_API_BASE_URL?.trim();
  return (override || DEFAULT_KAKAO_API_BASE).replace(/\/+$/, "");
}

/**
 * 동영상 검색(vclip) 기본 주소. 테스트를 위해 `KAKAO_VCLIP_API_BASE_URL` 또는
 * `KAKAO_WEB_API_BASE_URL` 을 지정할 수 있다.
 */
function getKakaoVclipApiBase(): string {
  const override =
    process.env.KAKAO_VCLIP_API_BASE_URL?.trim() ||
    process.env.KAKAO_WEB_API_BASE_URL?.trim();
  return (override || DEFAULT_KAKAO_API_BASE).replace(/\/+$/, "");
}

export function hasKakaoRestApiKey(): boolean {
  return Boolean(process.env.KAKAO_REST_API_KEY?.trim());
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_match, code: string) => {
      const num = Number(code);
      return Number.isFinite(num) && num > 0 && num <= 0x10ffff
        ? String.fromCodePoint(num)
        : "";
    })
    .replace(/&amp;/g, "&");
}

/** 카카오 검색 결과의 `<b>` 강조 태그·HTML 엔티티를 걷어낸 평문으로 만든다. */
export function cleanSnippetText(value: unknown, maxChars: number): string {
  if (typeof value !== "string") return "";
  const plain = decodeHtmlEntities(value.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > maxChars ? `${plain.slice(0, maxChars).trim()}…` : plain;
}

/**
 * `{query} EBS 명의 교수` 로 카카오 웹 검색을 조회해
 * 제목 + 요약 스니펫을 프롬프트용 텍스트로 정리해 돌려준다.
 * 키 미설정·실패·타임아웃이면 빈 문자열.
 */
export async function fetchKakaoWebSnippets(query: string): Promise<string> {
  const apiKey = process.env.KAKAO_REST_API_KEY?.trim();
  if (!apiKey) return "";

  const cleanedQuery = query.replace(/\s+/g, " ").trim();
  if (!cleanedQuery) return "";

  const searchQuery = `${cleanedQuery} EBS 명의 교수`;
  const endpoint = `${getKakaoWebApiBase()}${KAKAO_WEB_SEARCH_PATH}?query=${encodeURIComponent(
    searchQuery,
  )}&size=${KAKAO_WEB_SIZE}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), KAKAO_WEB_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        Authorization: `KakaoAK ${apiKey}`,
        Accept: "application/json",
      },
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      console.warn(`[medienfant] Kakao web search skipped: HTTP ${response.status}`);
      return "";
    }

    const payload = (await response.json()) as KakaoWebResponse | null;
    const documents = Array.isArray(payload?.documents) ? payload.documents : [];

    const lines: string[] = [];
    let total = 0;
    for (const doc of documents) {
      const title = cleanSnippetText(doc?.title, MAX_TITLE_CHARS);
      const contents = cleanSnippetText(doc?.contents, MAX_SNIPPET_CHARS);
      if (!title && !contents) continue;
      const line =
        title && contents ? `- ${title} — ${contents}` : `- ${title || contents}`;
      if (total + line.length > MAX_TOTAL_CHARS) break;
      lines.push(line);
      total += line.length + 1;
      if (lines.length >= KAKAO_WEB_SIZE) break;
    }

    return lines.join("\n");
  } catch (error) {
    // 타임아웃·네트워크 오류·JSON 파싱 실패는 조용히 무시하고 웹 검색 없이 계속 진행한다.
    const reason = error instanceof Error ? error.name : "unknown";
    console.warn(`[medienfant] Kakao web search skipped: ${reason}`);
    return "";
  } finally {
    clearTimeout(timer);
  }
}

/** https 유튜브 시청 링크만 허용하고 정규 형식으로 돌려준다. 아니면 null */
function normalizeYouTubeVideoUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;

  const host = parsed.hostname.toLowerCase();
  if (host === "youtu.be") {
    const id = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) return null;
    return `https://youtu.be/${id}`;
  }
  if (host === "www.youtube.com" || host === "youtube.com" || host === "m.youtube.com") {
    if (parsed.pathname !== "/watch") return null;
    const id = parsed.searchParams.get("v")?.trim() ?? "";
    if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) return null;
    return `https://www.youtube.com/watch?v=${id}`;
  }
  return null;
}

/** EBS 공식 채널(EBSDocumentary 등)이거나 제목에 EBS·명의가 함께 있는지 확인한다. */
function isEbsMyeongUiSource(title: string, author: string): boolean {
  const authorHasEbs = author.toUpperCase().includes("EBS");
  const titleHasEbsAndMyeongUi = title.toUpperCase().includes("EBS") && title.includes("명의");
  return authorHasEbs || titleHasEbsAndMyeongUi;
}

/** 비교용으로 공백·문장부호를 제거하고 소문자로 만든다. */
function normalizeForMatch(text: string): string {
  return text.toLowerCase().replace(/[\s\-_,./·ㆍ'"“”‘’()[\]{}:;!?~]+/g, "");
}

/** 질환명에서 관련성 판단에 쓸 핵심 단어를 뽑는다. (2글자 이상 토큰 우선) */
function extractCoreKeywords(query: string): string[] {
  const tokens = query
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .split(/\s+/)
    .map((token) => normalizeForMatch(token))
    .filter(Boolean);
  const significant = tokens.filter((token) => token.length >= 2);
  const picked = significant.length > 0 ? significant : tokens;
  // 가장 긴 핵심 단어를 먼저 보도록 정렬한다.
  return [...new Set(picked)].sort((a, b) => b.length - a.length);
}

/** 영상 제목에 질환명(또는 그 핵심 단어)이 포함되어 관련성이 확인되는지 본다. */
function isRelevantVideoTitle(title: string, query: string): boolean {
  const normalizedTitle = normalizeForMatch(title);
  if (!normalizedTitle) return false;
  const normalizedQuery = normalizeForMatch(query);
  if (normalizedQuery && normalizedTitle.includes(normalizedQuery)) return true;
  return extractCoreKeywords(query).some(
    (keyword) => keyword.length >= 2 && normalizedTitle.includes(keyword),
  );
}

/**
 * 카카오 동영상 검색 API(vclip)로 `EBS 명의 {query}` 를 조회해
 * 조건을 모두 만족하는 **첫 번째** EBS 〈명의〉 공식 유튜브 영상만 돌려준다.
 *
 * 채택 조건:
 * - url 이 https://www.youtube.com/watch?v=... 또는 https://youtu.be/...
 * - author 에 EBS 가 포함되거나, title 에 EBS 와 명의 가 모두 포함됨
 * - title 에 질환명(query)의 핵심 단어가 포함됨
 *
 * 키 미설정·조건 불일치·오류·타임아웃이면 null.
 */
export async function fetchVerifiedEbsMyeongUiVideo(
  query: string,
): Promise<VerifiedEbsVideo | null> {
  const apiKey = process.env.KAKAO_REST_API_KEY?.trim();
  if (!apiKey) return null;

  const cleanedQuery = query.replace(/\s+/g, " ").trim();
  if (!cleanedQuery) return null;

  const searchQuery = `EBS 명의 ${cleanedQuery}`;
  const endpoint = `${getKakaoVclipApiBase()}${KAKAO_VCLIP_SEARCH_PATH}?query=${encodeURIComponent(
    searchQuery,
  )}&size=${KAKAO_VCLIP_SIZE}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), KAKAO_WEB_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        Authorization: `KakaoAK ${apiKey}`,
        Accept: "application/json",
      },
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      console.warn(`[medienfant] Kakao vclip search skipped: HTTP ${response.status}`);
      return null;
    }

    const payload = (await response.json()) as KakaoVclipResponse | null;
    const documents = Array.isArray(payload?.documents) ? payload.documents : [];

    for (const doc of documents) {
      const url = normalizeYouTubeVideoUrl(doc?.url);
      if (!url) continue;
      const title = cleanSnippetText(doc?.title, MAX_VIDEO_TITLE_CHARS);
      const author = cleanSnippetText(doc?.author, MAX_VIDEO_AUTHOR_CHARS);
      if (!title) continue;
      if (!isEbsMyeongUiSource(title, author)) continue;
      if (!isRelevantVideoTitle(title, cleanedQuery)) continue;
      return { url, title };
    }

    return null;
  } catch (error) {
    const reason = error instanceof Error ? error.name : "unknown";
    console.warn(`[medienfant] Kakao vclip search skipped: ${reason}`);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
