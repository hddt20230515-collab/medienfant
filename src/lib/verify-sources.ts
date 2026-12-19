import { PUBMED_SOURCE_ID, SOURCE_DEF_BY_ID, isAllowedSourceUrl } from "./sources";
import type { SourceCard } from "./types";

/**
 * 해외 전문 자료 링크 검증 + PubMed 실제 논문 자동 연결.
 *
 * - Gemini 가 제시한 각 공식 URL 에 HTTP HEAD(거부 시 GET + Range) 요청(1.8초 타임아웃)을
 *   병렬로 보내 실제 200~399 정상 응답이고 명백한 404·에러 페이지가 아닐 때만 직접 링크로 유지한다.
 * - 검증에 실패하거나 URL 이 비어 있으면 깨진 직접 링크를 내보내지 않고,
 *   해당 공식 도메인 내 검색 URL 로 안전하게 대체하며 isSearchFallback: true 로 표시한다.
 * - PubMed 카드는 NIH E-utilities(esearch, 1.5초 타임아웃)로 실제 PMID 를 조회해
 *   https://pubmed.ncbi.nlm.nih.gov/{pmid}/ 를 직접 연결한다(실패 시 검색 링크).
 */

const VERIFY_TIMEOUT_MS = 1_800;
const PUBMED_TIMEOUT_MS = 1_500;
const SNIPPET_MAX_BYTES = 12_000;

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

/** 최종 도착 URL 의 경로가 명백한 오류 페이지인지 */
const ERROR_URL_PATTERN =
  /\/(?:404|403|errors?|not-?found|page-?not-?found|page-?unavailable)(?:\/|$|\?)/i;

/** 본문 앞부분에서 확인되는 명백한 404·에러·차단 페이지 문구 */
const ERROR_PAGE_PATTERNS: RegExp[] = [
  /<title[^>]*>[^<]{0,120}\b(404|not\s+found|page\s+not\s+found|error\s+404)\b[^<]{0,80}<\/title>/i,
  /<title[^>]*>\s*(access denied|just a moment|attention required|403 forbidden)\b[^<]{0,80}<\/title>/i,
  /\b404\s*[-–:]?\s*(page\s*)?not\s*found\b/i,
  /\bpage\s+not\s+found\b/i,
  /\bpage\s+cannot\s+be\s+found\b/i,
  /\b(this|that|the)\s+page\s+(you\s+(requested|are\s+looking\s+for|were\s+looking\s+for)|could\s+not\s+be\s+found|couldn'?t\s+be\s+found|does\s+not\s+exist|is\s+no\s+longer\s+available)\b/i,
  /\bwe\s+(can'?t|couldn'?t|can\s+not|could\s+not)\s+find\s+(that|this|the)\s+page\b/i,
  /\b(error|forbidden)\s*404\b/i,
  /Access Denied/i,
  /페이지를\s*찾을\s*수\s*없/,
  /존재하지\s*않는\s*페이지/,
];

interface ProbeResult {
  /** HTTP 상태 코드. 네트워크 오류·타임아웃이면 0 */
  status: number;
  /** 리다이렉트를 따라간 최종 URL */
  finalUrl: string;
  /** GET 본문 앞부분(최대 12KB). HEAD 는 빈 문자열 */
  snippet: string;
  /** 네트워크 오류·타임아웃으로 응답을 받지 못함 */
  failed: boolean;
}

function isOkStatus(status: number): boolean {
  return status >= 200 && status < 400;
}

function isErrorUrl(finalUrl: string): boolean {
  try {
    return ERROR_URL_PATTERN.test(new URL(finalUrl).pathname);
  } catch {
    return true;
  }
}

function isErrorSnippet(snippet: string): boolean {
  if (!snippet) return false;
  const head = snippet.slice(0, 8_000);
  return ERROR_PAGE_PATTERNS.some((pattern) => pattern.test(head));
}

async function readSnippet(res: Response, maxBytes: number): Promise<string> {
  const body = res.body;
  if (!body) {
    try {
      return (await res.text()).slice(0, maxBytes);
    } catch {
      return "";
    }
  }
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: false });
  let text = "";
  let received = 0;
  try {
    while (received < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      received += value.byteLength;
      text += decoder.decode(value, { stream: true });
    }
  } catch {
    // 타임아웃·중단 시 읽은 부분까지 사용
  } finally {
    try {
      await reader.cancel();
    } catch {
      // ignore
    }
  }
  return text.slice(0, maxBytes);
}

async function probe(
  url: string,
  method: "HEAD" | "GET",
  timeoutMs: number,
): Promise<ProbeResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method,
      redirect: "follow",
      cache: "no-store",
      signal: controller.signal,
      headers: {
        "User-Agent": BROWSER_UA,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9,ko;q=0.8",
        ...(method === "GET" ? { Range: `bytes=0-${SNIPPET_MAX_BYTES - 1}` } : {}),
      },
    });
    let snippet = "";
    if (method === "GET") {
      snippet = await readSnippet(res, SNIPPET_MAX_BYTES);
    } else {
      try {
        await res.body?.cancel();
      } catch {
        // ignore
      }
    }
    return {
      status: res.status,
      finalUrl: res.url || url,
      snippet,
      failed: false,
    };
  } catch {
    return { status: 0, finalUrl: url, snippet: "", failed: true };
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
}

/**
 * URL 하나를 실제로 접속해 정상(200~399)이고 명백한 404/에러 페이지가 아닌지 확인한다.
 * HEAD 가 거부(403·405·400·406·501 등)되거나 실패하면 GET + Range(0~12KB)로 다시 확인한다.
 */
export async function verifyDirectUrl(rawUrl: string): Promise<boolean> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:") return false;

  const head = await probe(rawUrl, "HEAD", VERIFY_TIMEOUT_MS);
  const headOk = !head.failed && isOkStatus(head.status) && !isErrorUrl(head.finalUrl);

  if (headOk) {
    // HEAD 는 정상이지만 200 소프트 404 페이지가 있을 수 있으니 본문 앞부분으로 한 번 더 확인
    const get = await probe(rawUrl, "GET", VERIFY_TIMEOUT_MS);
    if (get.failed) return true; // HEAD 로 정상 확인됨 (GET 본문 확인만 실패)
    if (!isOkStatus(get.status)) return false;
    if (isErrorUrl(get.finalUrl)) return false;
    if (isErrorSnippet(get.snippet)) return false;
    return true;
  }

  // HEAD 거부·실패 → GET + Range 로 재확인
  const get = await probe(rawUrl, "GET", VERIFY_TIMEOUT_MS);
  if (get.failed) return false;
  if (!isOkStatus(get.status)) return false;
  if (isErrorUrl(get.finalUrl)) return false;
  if (isErrorSnippet(get.snippet)) return false;
  return true;
}

/** NIH E-utilities(esearch)로 영문 질환명에 맞는 실제 PubMed PMID 1건을 조회한다. */
export async function fetchPubMedPmid(englishTerm: string): Promise<string | null> {
  const term = englishTerm.trim();
  if (!term) return null;

  const url =
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed` +
    `&term=${encodeURIComponent(term)}&retmax=1&sort=relevance&retmode=json`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PUBMED_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
      headers: { "User-Agent": BROWSER_UA, Accept: "application/json" },
    });
    if (!res.ok) return null;
    const text = await res.text();
    const data = JSON.parse(text) as {
      esearchresult?: { count?: string; idlist?: unknown };
    };
    const list = data?.esearchresult?.idlist;
    if (!Array.isArray(list)) return null;
    const first = list.find((value) => typeof value === "string" && /^\d+$/.test(value));
    return typeof first === "string" ? first : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * 카드 목록 전체를 병렬로 후처리한다.
 * - PubMed 카드: 실제 PMID 조회 → https://pubmed.ncbi.nlm.nih.gov/{pmid}/ 또는 검색 링크
 * - 나머지 카드: 직접 URL 접속 검증 실패·빈 URL → 공식 도메인 검색 URL 로 폴백
 */
export async function verifySourceCards(
  cards: SourceCard[],
  englishTerm: string,
): Promise<SourceCard[]> {
  const term = englishTerm.trim();

  return Promise.all(
    cards.map(async (card): Promise<SourceCard> => {
      if (card.id === PUBMED_SOURCE_ID) {
        const pmid = await fetchPubMedPmid(term);
        if (pmid) {
          return {
            ...card,
            url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
            isSearchFallback: false,
          };
        }
        return { ...card, url: card.searchUrl, isSearchFallback: true };
      }

      if (card.isSearchFallback || !card.url) {
        return { ...card, url: card.searchUrl, isSearchFallback: true };
      }

      const def = SOURCE_DEF_BY_ID[card.id];
      if (!def || !isAllowedSourceUrl(card.url, def)) {
        return { ...card, url: card.searchUrl, isSearchFallback: true };
      }

      const ok = await verifyDirectUrl(card.url);
      if (!ok) {
        return { ...card, url: card.searchUrl, isSearchFallback: true };
      }
      return card;
    }),
  );
}
