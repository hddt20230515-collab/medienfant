/**
 * 카카오 웹 검색 API(다음 검색) 로 EBS 〈명의〉 출연진·대학병원 교수 성함 같은
 * 공개 웹 근거 스니펫을 짧게 가져와 Gemini 프롬프트에 함께 넣는다.
 *
 * - `KAKAO_REST_API_KEY` 가 없으면 조회하지 않고 빈 문자열을 돌려준다.
 * - 타임아웃(2초)·네트워크 오류·비정상 응답은 모두 빈 문자열로 조용히 폴백한다.
 *   (웹 검색 보강 때문에 `/api/search` 자체가 막히면 안 된다.)
 */

const DEFAULT_KAKAO_WEB_API_BASE = "https://dapi.kakao.com";
const KAKAO_WEB_SEARCH_PATH = "/v2/search/web";
const KAKAO_WEB_TIMEOUT_MS = 2_000;
const KAKAO_WEB_SIZE = 6;
const MAX_TITLE_CHARS = 120;
const MAX_SNIPPET_CHARS = 300;
const MAX_TOTAL_CHARS = 2_400;

interface KakaoWebDocument {
  title?: unknown;
  contents?: unknown;
  url?: unknown;
}

interface KakaoWebResponse {
  documents?: KakaoWebDocument[];
}

function getKakaoWebApiBase(): string {
  const override = process.env.KAKAO_WEB_API_BASE_URL?.trim();
  return (override || DEFAULT_KAKAO_WEB_API_BASE).replace(/\/+$/, "");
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
