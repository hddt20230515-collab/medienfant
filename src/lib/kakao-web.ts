/**
 * 카카오 웹 검색 API(다음 검색) 로 EBS 〈명의〉 출연진·대학병원 교수 성함과
 * 정확한 원인·치료 근거 같은 공개 웹 스니펫을 가져와 Gemini 프롬프트에 함께 넣는다.
 * - 쿼리 2개(`"{query}" EBS 명의 교수` size=6,
 *   `{query} 서울대학교병원 OR 삼성서울병원 OR 세브란스병원 원인 치료` size=4)를
 *   병렬(`Promise.all`)로 조회해 중복을 제거하고 총 3,600자 이내로 합친다.
 *
 * 더불어 **실제 EBS 〈명의〉 공식 유튜브 영상이 확인될 때만** 직접 영상 링크를
 * 돌려준다. 확인되지 않으면 null 이며, 화면에는 유튜브 버튼을 아예 표시하지
 * 않는다(광고·비관련 영상 오해 방지).
 *
 * 영상 확인 순서:
 * 1) YouTube 검색 결과 페이지(`https://www.youtube.com/results?search_query=EBS 명의 {query}`)
 *    HTML 의 `ytInitialData` 에서 `videoRenderer` 를 읽어, **채널명(owner)에 `EBS` 포함 +
 *    제목에 `명의` 포함** + 질환명 일치 + Shorts 제외 + 키즈·일반 교양 프로그램
 *    (`[EBS놀이터]`, `[#EBS평생학교]` 등) 제외 조건을 모두 만족하는 첫 영상을 채택한다.
 * 2) 1순위가 막히거나 비어 있으면 카카오 웹 검색(`site:youtube.com/watch EBS 명의 {query}`)
 *    결과의 유튜브 URL 을 YouTube oEmbed(`https://www.youtube.com/oembed`)로 실제
 *    `author_name`(EBS 포함)·`title`(명의 포함) 검증 후 채택한다.
 *
 * - 카카오 키는 웹 스니펫 보강과 2순위 폴백에서 필요하다. 1순위 YouTube 검색은 키 없이도 동작한다.
 * - 타임아웃·네트워크 오류·비정상 응답은 모두 조용히 폴백/무시한다.
 *   (검색 보강 때문에 `/api/search` 자체가 막히면 안 된다.)
 */

const DEFAULT_KAKAO_API_BASE = "https://dapi.kakao.com";
const KAKAO_WEB_SEARCH_PATH = "/v2/search/web";
const KAKAO_WEB_TIMEOUT_MS = 2_000;
// 웹 근거 보강: 쿼리 A(따옴표로 묶은 질환명 + EBS 명의 교수) size=6 + 쿼리 B(대형병원 원인·치료) size=4
const KAKAO_WEB_SIZE = 6;
const KAKAO_WEB_SIZE_B = 4;
const KAKAO_WEB_YOUTUBE_FALLBACK_SIZE = 10;
const MAX_TITLE_CHARS = 120;
const MAX_SNIPPET_CHARS = 300;
const MAX_TOTAL_CHARS = 3_600;
const MAX_VIDEO_TITLE_CHARS = 140;
const MAX_VIDEO_AUTHOR_CHARS = 80;

const DEFAULT_YOUTUBE_SEARCH_BASE_URL = "https://www.youtube.com/results";
const DEFAULT_YOUTUBE_OEMBED_BASE_URL = "https://www.youtube.com/oembed";
const YOUTUBE_SEARCH_TIMEOUT_MS = 2_500;
const YOUTUBE_OEMBED_TIMEOUT_MS = 2_000;
const YOUTUBE_SEARCH_QUERY_PREFIX = "EBS 명의";
const YOUTUBE_BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";
const YOUTUBE_VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{6,20}$/;

interface KakaoWebDocument {
  title?: unknown;
  contents?: unknown;
  url?: unknown;
}

interface KakaoWebResponse {
  documents?: KakaoWebDocument[];
}

interface YouTubeOEmbedResponse {
  title?: unknown;
  author_name?: unknown;
}

/** 공식 EBS 〈명의〉 유튜브 영상으로 확인된 링크 */
export interface VerifiedEbsVideo {
  /** 유튜브 직접 시청 링크 (https://www.youtube.com/watch?v=...) */
  url: string;
  /** 영상 제목 (HTML 태그·엔티티 정리 후) */
  title: string;
}

function getKakaoWebApiBase(): string {
  const override = process.env.KAKAO_WEB_API_BASE_URL?.trim();
  return (override || DEFAULT_KAKAO_API_BASE).replace(/\/+$/, "");
}

/**
 * YouTube 검색 결과 페이지 기본 주소. 테스트를 위해 `YOUTUBE_SEARCH_BASE_URL`
 * (예: http://127.0.0.1:8788/results)로 바꿀 수 있다.
 */
function getYouTubeSearchBaseUrl(): string {
  const override = process.env.YOUTUBE_SEARCH_BASE_URL?.trim();
  return (override || DEFAULT_YOUTUBE_SEARCH_BASE_URL).replace(/\/+$/, "");
}

/** YouTube oEmbed 기본 주소. 테스트를 위해 `YOUTUBE_OEMBED_BASE_URL` 로 바꿀 수 있다. */
function getYouTubeOEmbedBaseUrl(): string {
  const override = process.env.YOUTUBE_OEMBED_BASE_URL?.trim();
  return (override || DEFAULT_YOUTUBE_OEMBED_BASE_URL).replace(/\/+$/, "");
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
 * 카카오 웹 검색 문서 목록을 한 번 조회한다.
 * 키 미설정·실패·타임아웃이면 빈 배열로 조용히 폴백한다.
 */
async function fetchKakaoWebDocuments(
  searchQuery: string,
  size: number,
): Promise<KakaoWebDocument[]> {
  const apiKey = process.env.KAKAO_REST_API_KEY?.trim();
  if (!apiKey) return [];

  const endpoint = `${getKakaoWebApiBase()}${KAKAO_WEB_SEARCH_PATH}?query=${encodeURIComponent(
    searchQuery,
  )}&size=${size}`;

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
      return [];
    }

    const payload = (await response.json()) as KakaoWebResponse | null;
    return Array.isArray(payload?.documents) ? payload.documents : [];
  } catch (error) {
    // 타임아웃·네트워크 오류·JSON 파싱 실패는 조용히 무시하고 웹 검색 없이 계속 진행한다.
    const reason = error instanceof Error ? error.name : "unknown";
    console.warn(`[medienfant] Kakao web search skipped: ${reason}`);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/**
 * 두 개의 카카오 웹 검색 쿼리를 병렬로 조회해 제목 + 요약 스니펫을 프롬프트용 텍스트로 정리한다.
 * - 쿼리 A: `"{query}" EBS 명의 교수` (size=6) — 질환명을 큰따옴표로 묶어 다른 질환의 EBS 방송 출연진 혼입을 줄인다.
 * - 쿼리 B: `{query} 서울대학교병원 OR 삼성서울병원 OR 세브란스병원 원인 치료` (size=4)
 * 두 결과는 URL·제목 기준으로 중복을 제거하고 총 3,600자 이내로 합친다.
 * 키 미설정·실패·타임아웃이면 빈 문자열.
 */
export async function fetchKakaoWebSnippets(query: string): Promise<string> {
  const apiKey = process.env.KAKAO_REST_API_KEY?.trim();
  if (!apiKey) return "";

  const cleanedQuery = query.replace(/\s+/g, " ").trim();
  if (!cleanedQuery) return "";

  const searches: Array<{ searchQuery: string; size: number }> = [
    { searchQuery: `"${cleanedQuery}" EBS 명의 교수`, size: KAKAO_WEB_SIZE },
    {
      searchQuery: `${cleanedQuery} 서울대학교병원 OR 삼성서울병원 OR 세브란스병원 원인 치료`,
      size: KAKAO_WEB_SIZE_B,
    },
  ];

  const documentGroups = await Promise.all(
    searches.map(({ searchQuery, size }) => fetchKakaoWebDocuments(searchQuery, size)),
  );

  const lines: string[] = [];
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  let total = 0;
  for (const documents of documentGroups) {
    for (const doc of documents) {
      const title = cleanSnippetText(doc?.title, MAX_TITLE_CHARS);
      const contents = cleanSnippetText(doc?.contents, MAX_SNIPPET_CHARS);
      if (!title && !contents) continue;

      const url = typeof doc?.url === "string" ? doc.url.trim() : "";
      if (url && seenUrls.has(url)) continue;
      if (title && seenTitles.has(title)) continue;

      const line =
        title && contents ? `- ${title} — ${contents}` : `- ${title || contents}`;
      if (total + line.length > MAX_TOTAL_CHARS) continue;

      if (url) seenUrls.add(url);
      if (title) seenTitles.add(title);
      lines.push(line);
      total += line.length + 1;
    }
  }

  return lines.join("\n");
}

/** 유튜브 영상 ID만 뽑는다. https 시청 링크(watch?v=..., youtu.be/...)가 아니면 null */
function extractYouTubeVideoId(value: unknown): string | null {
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
    return YOUTUBE_VIDEO_ID_PATTERN.test(id) ? id : null;
  }
  if (host === "www.youtube.com" || host === "youtube.com" || host === "m.youtube.com") {
    if (parsed.pathname !== "/watch") return null;
    const id = parsed.searchParams.get("v")?.trim() ?? "";
    return YOUTUBE_VIDEO_ID_PATTERN.test(id) ? id : null;
  }
  return null;
}

/** 유튜브 시청 링크를 `https://www.youtube.com/watch?v=...` 정규 형식으로 돌려준다. 아니면 null */
function normalizeYouTubeVideoUrl(value: unknown): string | null {
  const id = extractYouTubeVideoId(value);
  return id ? `https://www.youtube.com/watch?v=${id}` : null;
}

/** 공식 EBS 채널인지 확인한다. (EBS, EBS 건강, EBSDocumentary (EBS 다큐), EBS 교양 등) */
function isOfficialEbsChannelName(name: string): boolean {
  return name.toUpperCase().includes("EBS");
}

/**
 * 〈명의〉가 아닌 키즈·일반 교양 프로그램 표식.
 * 채널 이름에 EBS가 들어가고 제목에 '명의'가 있어도 [EBS놀이터], [#EBS평생학교] 같은
 * 영상은 〈명의〉 영상으로 채택하지 않는다.
 */
const NON_MYEONGUI_PROGRAM_PATTERNS: readonly RegExp[] = [
  /EBS\s*놀이터/i,
  /EBS\s*평생\s*학교/i,
  /EBS\s*키즈/i,
  /EBS\s*Kids/i,
  /EBS\s*유아/i,
  /EBS\s*어린이/i,
];

/** 제목·채널명에 키즈·일반 교양 프로그램 표식이 있는지 본다. */
function isNonMyeongUiProgram(text: string): boolean {
  const normalized = text.replace(/\s+/g, " ");
  return NON_MYEONGUI_PROGRAM_PATTERNS.some((pattern) => pattern.test(normalized));
}

/** 제목에서 `명의` 가 한글 조사 없이 독립된 토큰으로 등장하는지 (〈명의〉 프로그램 표시) */
const MYEONGUI_TOKEN_PATTERN = /(?:^|[^\uAC00-\uD7A3])명의(?:$|[^\uAC00-\uD7A3])/;

/**
 * 〈명의〉 영상 제목 조건: 제목에 `명의` 가 프로그램 표시로(한글 조사 없이)
 * 독립된 토큰으로 포함되어야 한다.
 *   예) "[EBS 명의] 난청…", "…식도암│명의│#EBS건강", "…｜명의", "명의 - 실명…"
 *   제외: "안과 명의가 알려주는…" (일반 명사 '명의(名醫)' 뒤에 조사가 붙은 경우)
 * 또한 [EBS놀이터]·[#EBS평생학교] 같은 키즈·일반 교양 프로그램 영상도 제외한다.
 */
function isEbsOrMyeongUiTitle(title: string): boolean {
  if (!MYEONGUI_TOKEN_PATTERN.test(title)) return false;
  return !isNonMyeongUiProgram(title);
}

/** 비교용으로 공백·문장부호를 제거하고 소문자로 만든다. */
function normalizeForMatch(text: string): string {
  return text.toLowerCase().replace(/[\s\-_,./·ㆍ'"“”‘’()[\]{}:;!?~]+/g, "");
}

/**
 * 질환명 앞에 흔히 붙는 수식어(접두사).
 * 예) 소아중이염 → 소아 제거 → 중이염, 급성위염 → 급성 제거 → 위염,
 *     퇴행성관절염 → 퇴행성 제거 → 관절염, 아토피피부염 → 아토피 제거 → 피부염,
 *     재발성 알레르기성 비염 → 비염
 * `영유아`가 `유아`보다 먼저, `알레르기성`이 `알레르기`보다 먼저 떼어지도록
 * 긴 수식어부터 확인하도록 정렬해 둔다.
 */
const DISEASE_PREFIX_MODIFIERS: readonly string[] = [
  "알레르기성",
  "바이러스성",
  "신생아",
  "영유아",
  "어린이",
  "재발성",
  "퇴행성",
  "기능성",
  "신경성",
  "세균성",
  "알레르기",
  "아토피",
  "소아",
  "유아",
  "아기",
  "성인",
  "노인성",
  "노인",
  "급성",
  "만성",
  "초기",
].sort((a, b) => b.length - a.length);

/** 질환명 뒤에 흔히 붙는 수식어(접미사). 예) 중이염 증상 → 중이염, 관절염 질환 → 관절염 */
const DISEASE_SUFFIX_MODIFIERS: readonly string[] = ["증후군", "질환", "증상"].sort(
  (a, b) => b.length - a.length,
);

/**
 * 질환명에서 흔한 수식어·접두사·접미사를 떼어 낸 **핵심 질환명(coreQuery)**을 돌려준다.
 * 예) 소아중이염 → 중이염, 급성위염 → 위염, 퇴행성관절염 → 관절염, 아토피피부염 → 피부염
 * 앞에 붙은 수식어(접두사)와 뒤에 붙은 수식어(접미사)를 반복해서 떼어 내며,
 * 남는 이름이 2글자 미만이 되거나 수식어 하나만 남으면 원래 검색어를 그대로 돌려준다.
 */
export function extractCoreQuery(query: string): string {
  const original = query.replace(/\s+/g, " ").trim();
  if (!original) return "";

  let core = original;
  let stripped = true;
  while (stripped) {
    stripped = false;
    for (const modifier of DISEASE_PREFIX_MODIFIERS) {
      if (core.length > modifier.length && core.startsWith(modifier)) {
        const rest = core.slice(modifier.length).trim();
        if (rest.length >= 2) {
          core = rest;
          stripped = true;
          break;
        }
      }
    }
    if (stripped) continue;
    for (const modifier of DISEASE_SUFFIX_MODIFIERS) {
      if (core.length > modifier.length && core.endsWith(modifier)) {
        const rest = core.slice(0, core.length - modifier.length).trim();
        if (rest.length >= 2) {
          core = rest;
          stripped = true;
          break;
        }
      }
    }
  }

  // 뗄 것이 없거나, 수식어만 남았으면 원래 검색어를 그대로 쓴다.
  if (core.length < 2 || DISEASE_SUFFIX_MODIFIERS.includes(core)) return original;
  return core;
}

/**
 * 제목 매칭에서 제외할 불용어.
 * 아이 증상 문장이나 일상 표현에 흔히 섞이는 일반 서술어·부위+조사 토큰이
 * 엉뚱한 EBS 〈명의〉 영상을 매칭하지 않도록 한다.
 * 예) "아기 열나고 기침", "배가 아파요", "목이 아프고 열이 나요"
 */
const EBS_KEYWORD_STOPWORDS: ReadonlySet<string> = new Set([
  "아기",
  "아이",
  "어린이",
  "아프",
  "아파",
  "열이",
  "나요",
  "해요",
  "귀가",
  "배가",
  "목이",
  "눈이",
  "코가",
  "증상",
  "병원",
  "치료",
  // 대상(연령층)·일반 수식어도 단독으로는 영상을 매칭하지 않는다. (예: "소아"만으로 소아혈액질환 영상 매칭 방지)
  "소아",
  "유아",
  "성인",
  "노인",
  "어른",
  "환자",
  "질환",
  // 조사·어미가 붙은 흔한 일상 표현 변형
  "아기가",
  "아이는",
  "아이의",
  "아이를",
  "아이도",
  "아픈",
  "아파요",
  "아프고",
  "열이나요",
  "열나요",
  "있어요",
  "있나요",
  "하나요",
  "같아요",
  "같은",
  "너무",
  "자꾸",
  "계속",
  "그리고",
  "그냥",
  "조금",
  "먹고",
  "먹어",
  "자고",
  "자는",
  "울고",
  "우는",
]);

/** 질환명에서 관련성 판단에 쓸 핵심 단어를 뽑는다. (2글자 이상 토큰 우선, 일반 서술어·불용어 제외) */
function extractCoreKeywords(query: string): string[] {
  const tokens = query
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .split(/\s+/)
    .map((token) => normalizeForMatch(token))
    .filter(Boolean);
  const significant = tokens.filter((token) => token.length >= 2);
  const picked = (significant.length > 0 ? significant : tokens).filter(
    (token) => !EBS_KEYWORD_STOPWORDS.has(token),
  );
  // 가장 긴 핵심 단어를 먼저 보도록 정렬한다.
  return [...new Set(picked)].sort((a, b) => b.length - a.length);
}

/**
 * '허리디스크'처럼 붙여 쓴 복합어를 두 단어(각 2글자 이상)로 나누는 후보 분할을 돌려준다.
 * (허리디스크 → 허리 + 디스크)
 */
function splitCompoundToken(token: string): [string, string][] {
  const splits: [string, string][] = [];
  for (let i = 2; i <= token.length - 2; i++) {
    splits.push([token.slice(0, i), token.slice(i)]);
  }
  return splits;
}

/** 질환명의 핵심 키워드(2글자 이상) 중 하나라도 제목에 들어 있으면 관련성이 있다고 본다. */
function titleIncludesAnyKeyword(normalizedTitle: string, query: string): boolean {
  return extractCoreKeywords(query).some(
    (keyword) => keyword.length >= 2 && normalizedTitle.includes(keyword),
  );
}

/**
 * '허리디스크'처럼 붙여 쓴 복합어가 '허리'와 '디스크'처럼 나뉘어 쓰인 제목까지 잡되,
 * 두 조각이 모두 제목에 있을 때만 관련 있는 것으로 본다. (무관한 영상·없는 질환명 차단 유지)
 */
function titleMatchesCompoundSplit(normalizedTitle: string, query: string): boolean {
  const compoundTokens = query
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .split(/\s+/)
    .map((token) => normalizeForMatch(token))
    .filter((token) => token.length >= 4);
  return compoundTokens.some((token) =>
    splitCompoundToken(token).some(
      ([first, second]) => normalizedTitle.includes(first) && normalizedTitle.includes(second),
    ),
  );
}

/**
 * 영상 제목에 질환명(또는 그 핵심 단어, 수식어를 뺀 핵심 질환명 coreQuery 의 핵심 단어)이
 * 포함되어 관련성이 확인되는지 본다.
 * 예) 소아중이염 → coreQuery 중이염 이 제목에 있으면 관련, 퇴행성관절염 → 관절염,
 *     아토피피부염 → 피부염
 */
export function isRelevantVideoTitle(title: string, query: string): boolean {
  const normalizedTitle = normalizeForMatch(title);
  if (!normalizedTitle) return false;
  const normalizedQuery = normalizeForMatch(query);
  if (normalizedQuery && normalizedTitle.includes(normalizedQuery)) return true;

  if (titleIncludesAnyKeyword(normalizedTitle, query)) return true;

  const coreQuery = extractCoreQuery(query);
  if (coreQuery && normalizeForMatch(coreQuery) !== normalizedQuery) {
    if (titleIncludesAnyKeyword(normalizedTitle, coreQuery)) return true;
    if (titleMatchesCompoundSplit(normalizedTitle, coreQuery)) return true;
  }

  return titleMatchesCompoundSplit(normalizedTitle, query);
}

interface YouTubeSearchCandidate {
  videoId: string;
  title: string;
  owner: string;
  isShorts: boolean;
}

/** YouTube `runs`/`simpleText` 텍스트 조각을 하나의 문자열로 합친다. */
function readYouTubeText(value: unknown): string {
  if (!value || typeof value !== "object") return "";
  const obj = value as Record<string, unknown>;
  if (typeof obj.simpleText === "string") return obj.simpleText;
  const runs = Array.isArray(obj.runs) ? obj.runs : [];
  let text = "";
  for (const run of runs) {
    if (run && typeof run === "object") {
      const piece = (run as Record<string, unknown>).text;
      if (typeof piece === "string") text += piece;
    }
  }
  return text;
}

/** HTML 에서 `var ytInitialData = {...}` 의 JSON 객체를 중괄호 짝에 맞춰 잘라낸다. */
function extractYtInitialData(html: string): unknown | null {
  const match = /ytInitialData\s*=/.exec(html);
  if (!match) return null;
  const braceStart = html.indexOf("{", match.index + match[0].length);
  if (braceStart < 0) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = braceStart; i < html.length; i++) {
    const ch = html[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(html.slice(braceStart, i + 1)) as unknown;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

/** ytInitialData 트리를 순서대로 훑어 `videoRenderer` 객체를 모은다. */
function collectVideoRenderers(root: unknown): Record<string, unknown>[] {
  const found: Record<string, unknown>[] = [];
  const stack: unknown[] = [root];
  while (stack.length > 0) {
    const node = stack.pop();
    if (Array.isArray(node)) {
      for (let i = node.length - 1; i >= 0; i--) stack.push(node[i]);
      continue;
    }
    if (!node || typeof node !== "object") continue;
    const obj = node as Record<string, unknown>;
    const renderer = obj.videoRenderer;
    if (renderer && typeof renderer === "object" && !Array.isArray(renderer)) {
      found.push(renderer as Record<string, unknown>);
    }
    const values = Object.values(obj);
    for (let i = values.length - 1; i >= 0; i--) stack.push(values[i]);
  }
  return found;
}

/** Shorts(`#shorts`, `/shorts/`, SHORTS 시간 배지) 여부를 판별한다. */
function isShortsVideoRenderer(renderer: Record<string, unknown>, title: string): boolean {
  const lowerTitle = title.toLowerCase();
  if (lowerTitle.includes("#shorts") || title.includes("#쇼츠")) return true;

  const overlays = renderer.thumbnailOverlays;
  if (Array.isArray(overlays)) {
    for (const overlay of overlays) {
      if (!overlay || typeof overlay !== "object") continue;
      const timeStatus = (overlay as Record<string, unknown>).thumbnailOverlayTimeStatusRenderer;
      if (!timeStatus || typeof timeStatus !== "object") continue;
      const style = (timeStatus as Record<string, unknown>).style;
      if (typeof style === "string" && style.toUpperCase() === "SHORTS") return true;
    }
  }

  const navText = JSON.stringify(renderer.navigationEndpoint ?? "").toLowerCase();
  return navText.includes("/shorts/");
}

/** YouTube 검색 결과 HTML 에서 videoRenderer 목록을 읽어낸다. */
function parseYouTubeSearchVideos(html: string): YouTubeSearchCandidate[] {
  const data = extractYtInitialData(html);
  if (!data) return [];

  const candidates: YouTubeSearchCandidate[] = [];
  for (const renderer of collectVideoRenderers(data)) {
    const videoId = typeof renderer.videoId === "string" ? renderer.videoId.trim() : "";
    if (!YOUTUBE_VIDEO_ID_PATTERN.test(videoId)) continue;

    const title = cleanSnippetText(readYouTubeText(renderer.title), MAX_VIDEO_TITLE_CHARS);
    if (!title) continue;

    const owner = cleanSnippetText(
      readYouTubeText(renderer.ownerText) ||
        readYouTubeText(renderer.longBylineText) ||
        readYouTubeText(renderer.shortBylineText),
      MAX_VIDEO_AUTHOR_CHARS,
    );

    candidates.push({
      videoId,
      title,
      owner,
      isShorts: isShortsVideoRenderer(renderer, title),
    });
  }
  return candidates;
}

/**
 * 1순위: YouTube 검색 결과 페이지를 직접 받아 `ytInitialData` 를 파싱하고,
 * 엄격한 공식 EBS 필터를 모두 만족하는 첫 영상을 돌려준다.
 */
async function fetchVerifiedEbsVideoFromYouTubeSearch(
  query: string,
): Promise<VerifiedEbsVideo | null> {
  const base = getYouTubeSearchBaseUrl();
  const separator = base.includes("?") ? "&" : "?";
  const endpoint = `${base}${separator}search_query=${encodeURIComponent(
    `${YOUTUBE_SEARCH_QUERY_PREFIX} ${query}`,
  )}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), YOUTUBE_SEARCH_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        "User-Agent": YOUTUBE_BROWSER_USER_AGENT,
        "Accept-Language": "ko-KR,ko;q=0.9",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      console.warn(`[medienfant] YouTube search skipped: HTTP ${response.status}`);
      return null;
    }

    const html = await response.text();
    for (const candidate of parseYouTubeSearchVideos(html)) {
      if (candidate.isShorts) continue;
      if (!isOfficialEbsChannelName(candidate.owner)) continue;
      if (isNonMyeongUiProgram(candidate.owner)) continue;
      if (!isEbsOrMyeongUiTitle(candidate.title)) continue;
      if (!isRelevantVideoTitle(candidate.title, query)) continue;
      return {
        url: `https://www.youtube.com/watch?v=${candidate.videoId}`,
        title: candidate.title,
      };
    }
    return null;
  } catch (error) {
    const reason = error instanceof Error ? error.name : "unknown";
    console.warn(`[medienfant] YouTube search skipped: ${reason}`);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** HTML/텍스트 안의 유튜브 시청 URL 을 추출해 정규 형식으로 돌려준다. */
function extractYouTubeUrlsFromText(text: unknown): string[] {
  if (typeof text !== "string") return [];
  const decoded = decodeHtmlEntities(text);
  const pattern =
    /https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?[^\s"'<>]+|youtu\.be\/[A-Za-z0-9_-]{6,20})/gi;
  const matches = decoded.match(pattern);
  if (!matches) return [];
  const urls: string[] = [];
  for (const match of matches) {
    const cleaned = match.replace(/[).,;!?]+$/g, "");
    const normalized = normalizeYouTubeVideoUrl(cleaned);
    if (normalized) urls.push(normalized);
  }
  return urls;
}

/** 2순위 폴백: 카카오 웹 검색으로 유튜브 watch URL 후보를 모은다. */
async function fetchKakaoWebYouTubeCandidates(query: string): Promise<string[]> {
  const apiKey = process.env.KAKAO_REST_API_KEY?.trim();
  if (!apiKey) return [];

  const searchQuery = `site:youtube.com/watch EBS 명의 ${query}`;
  const endpoint = `${getKakaoWebApiBase()}${KAKAO_WEB_SEARCH_PATH}?query=${encodeURIComponent(
    searchQuery,
  )}&size=${KAKAO_WEB_YOUTUBE_FALLBACK_SIZE}`;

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
      console.warn(`[medienfant] Kakao web fallback for EBS video skipped: HTTP ${response.status}`);
      return [];
    }

    const payload = (await response.json()) as KakaoWebResponse | null;
    const documents = Array.isArray(payload?.documents) ? payload.documents : [];

    const candidates: string[] = [];
    const seen = new Set<string>();
    const add = (url: string | null) => {
      if (!url || seen.has(url)) return;
      seen.add(url);
      candidates.push(url);
    };

    for (const doc of documents) {
      add(normalizeYouTubeVideoUrl(doc?.url));
      for (const url of extractYouTubeUrlsFromText(doc?.contents)) add(url);
      for (const url of extractYouTubeUrlsFromText(doc?.title)) add(url);
    }
    return candidates;
  } catch (error) {
    const reason = error instanceof Error ? error.name : "unknown";
    console.warn(`[medienfant] Kakao web fallback for EBS video skipped: ${reason}`);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/** YouTube oEmbed 로 실제 작성자·제목이 공식 EBS 〈명의〉 영상인지 검증한다. */
async function verifyEbsVideoViaOEmbed(
  url: string,
  query: string,
): Promise<VerifiedEbsVideo | null> {
  const endpoint = `${getYouTubeOEmbedBaseUrl()}?url=${encodeURIComponent(url)}&format=json`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), YOUTUBE_OEMBED_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as YouTubeOEmbedResponse | null;
    const title = cleanSnippetText(payload?.title, MAX_VIDEO_TITLE_CHARS);
    const author = cleanSnippetText(payload?.author_name, MAX_VIDEO_AUTHOR_CHARS);
    if (!title || !author) return null;
    if (!isOfficialEbsChannelName(author)) return null;
    if (isNonMyeongUiProgram(author)) return null;
    if (!isEbsOrMyeongUiTitle(title)) return null;
    if (!isRelevantVideoTitle(title, query)) return null;

    return { url, title };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** 2순위 폴백 전체 흐름: 카카오 웹 검색 후보 → oEmbed 검증 → 첫 일치 영상. */
async function fetchVerifiedEbsVideoFromWebFallback(
  query: string,
): Promise<VerifiedEbsVideo | null> {
  const candidates = (await fetchKakaoWebYouTubeCandidates(query)).slice(0, 8);
  if (candidates.length === 0) return null;

  const verified = await Promise.all(
    candidates.map((url) => verifyEbsVideoViaOEmbed(url, query)),
  );
  for (const video of verified) {
    if (video) return video;
  }
  return null;
}

/**
 * `EBS 명의 {query}` 로 실제 공식 EBS 〈명의〉 유튜브 영상을 확인해 돌려준다.
 *
 * 1순위: YouTube 검색 결과 HTML(`ytInitialData`) 직접 파싱
 * 2순위: 카카오 웹 검색 + YouTube oEmbed 검증
 *
 * 두 경로 모두에서 공식 EBS 채널 영상이 확인되지 않으면 null.
 */
export async function fetchVerifiedEbsMyeongUiVideo(
  query: string,
): Promise<VerifiedEbsVideo | null> {
  const cleanedQuery = query.replace(/\s+/g, " ").trim();
  if (!cleanedQuery) return null;

  const fromYouTube = await fetchVerifiedEbsVideoFromYouTubeSearch(cleanedQuery);
  if (fromYouTube) return fromYouTube;

  // 수식어가 붙은 질환명(예: 소아중이염·급성위염·퇴행성관절염)은 수식어를 뺀
  // 핵심 질환명(coreQuery)으로 한 번 더 YouTube 검색을 시도한다.
  const coreQuery = extractCoreQuery(cleanedQuery);
  if (coreQuery !== cleanedQuery && coreQuery.length >= 2) {
    const fromCoreYouTube = await fetchVerifiedEbsVideoFromYouTubeSearch(coreQuery);
    if (fromCoreYouTube) return fromCoreYouTube;
  }

  const fromWebFallback = await fetchVerifiedEbsVideoFromWebFallback(cleanedQuery);
  if (fromWebFallback) return fromWebFallback;

  return null;
}
