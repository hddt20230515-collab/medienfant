import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { buildResult } from "@/lib/build-result";
import { cacheGet, cacheSet } from "@/lib/cache";
import { GeminiError, callGeminiForDisease } from "@/lib/gemini";
import { fetchKakaoWebSnippets, fetchVerifiedEbsMyeongUiVideo } from "@/lib/kakao-web";
import { verifySourceCards } from "@/lib/verify-sources";
import { validateQuery } from "@/lib/validate";
import type { AgeGroup, ApiError, SearchApiResponse } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Gemini 응답을 기다리는 동안 함수가 잘리지 않도록 (Vercel)
export const maxDuration = 30;

function jsonResponse(
  body: SearchApiResponse,
  status: number,
  extraHeaders?: Record<string, string>,
): NextResponse<SearchApiResponse> {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

function errorResponse(error: ApiError, status: number): NextResponse<SearchApiResponse> {
  return jsonResponse({ ok: false, error }, status);
}

interface SearchInput {
  query: unknown;
  age: AgeGroup;
}

/** `age=pediatric` 일 때만 소아 맥락을 켜고, 그 밖의 값·미지정은 기존 general 동작을 유지한다. */
function parseAgeGroup(raw: unknown): AgeGroup {
  return typeof raw === "string" && raw.trim().toLowerCase() === "pediatric"
    ? "pediatric"
    : "general";
}

async function readQuery(request: NextRequest): Promise<SearchInput | null> {
  if (request.method === "POST") {
    try {
      const body = (await request.json()) as Record<string, unknown> | null;
      return {
        query: body?.query ?? body?.q ?? "",
        age: parseAgeGroup(body?.age ?? body?.ageGroup),
      };
    } catch {
      return null;
    }
  }
  const params = request.nextUrl.searchParams;
  return {
    query: params.get("q") ?? params.get("query") ?? "",
    age: parseAgeGroup(params.get("age")),
  };
}

async function handleSearch(request: NextRequest): Promise<NextResponse<SearchApiResponse>> {
  const input = await readQuery(request);

  if (input === null) {
    return errorResponse(
      { code: "INVALID_INPUT", message: "요청 본문이 올바른 JSON이 아니에요." },
      400,
    );
  }

  const validation = validateQuery(input.query);
  if (!validation.ok) {
    return errorResponse({ code: "INVALID_INPUT", message: validation.message }, 400);
  }
  const query = validation.value;
  const age = input.age;
  // 소아(pediatric) 결과는 general 캐시와 섞이지 않도록 캐시 키를 분리한다.
  const cacheKey = age === "pediatric" ? `pediatric::${query}` : query;

  // 1) 인메모리 캐시
  const cached = cacheGet(cacheKey);
  if (cached) {
    return jsonResponse({ ok: true, result: cached }, 200, { "X-Cache": "HIT" });
  }

  // 2) 카카오 웹 검색(2개 쿼리 병렬 · 의료진 성함·원인·치료 근거 보강)과 동영상 검색(실제 EBS 〈명의〉 공식 영상 확인)을 병렬로 조회
  //    (키 미설정·실패·타임아웃 시 각각 빈 문자열 / null 로 조용히 폴백)
  //    단, "아기 열나고 기침" 같은 문장 형태(공백 포함 3어절 이상) 입력은 원문 검색어로
  //    엉뚱한 영상이 매칭될 수 있으므로 Gemini가 보정한 표준 병명(koreanName) 기반 조회를 우선한다.
  const tokenCount = query.replace(/\s+/g, " ").trim().split(" ").filter(Boolean).length;
  const isSentenceQuery = tokenCount >= 3;
  const [webSnippets, rawQueryEbsVideo] = await Promise.all([
    fetchKakaoWebSnippets(query),
    isSentenceQuery ? Promise.resolve(null) : fetchVerifiedEbsMyeongUiVideo(query),
  ]);

  // 3) Gemini 호출
  try {
    const { output, model } = await callGeminiForDisease(query, webSnippets, age);

    if (!output.recognized) {
      return jsonResponse(
        {
          ok: false,
          error: {
            code: "NOT_RECOGNIZED",
            message: `'${query}'에 해당하는 병명을 찾지 못했어요. 다른 병명으로 검색해 보세요.`,
            suggestions: output.suggestedQueries,
          },
        },
        422,
      );
    }

    const built = buildResult(query, output, {
      origin: "gemini",
      cached: false,
      model,
    });

    // 4) EBS 〈명의〉 공식 영상 연결 + 해외 전문 자료 링크 실제 접속 검증(PubMed 실제 논문 연결 포함)
    //    두 확인 작업은 서로 독립적이므로 병렬로 진행한다.
    //    - 문장형 입력: 보정된 표준 병명(result.koreanName)으로 먼저 찾고, 못 찾으면 원문으로 보완
    //    - 그 밖(원문 검색어로 못 찾음): 기존처럼 표준 병명이 검색어와 다르면(일상어·오타·구체 증상 검색 등)
    //      그 표준 병명으로 한 번 더 확인해 링크를 채운다.
    const standardName = built.koreanName.replace(/\s+/g, " ").trim();

    // EBS 〈명의〉 영상 확장 탐색 순서:
    //   원문 검색어(문장형은 제외) -> 표준 병명(koreanName) -> coreQuery(내부 처리)
    //   -> 위 모두 실패하면 Gemini 가 제시한 연관 병명(suggestedQueries) 상위 2개까지 순차 조회.
    //   연관 병명 조회도 fetchVerifiedEbsMyeongUiVideo 내부에서
    //   owner에 EBS + title에 명의 + 해당 연관 병명 관련성 + Shorts 제외 조건을 모두 만족해야 채택된다.
    const ebsExpandStartedAt = Date.now();
    const EBS_RELATED_QUERY_BUDGET_MS = 10_000;
    const normalizeQueryKey = (value: string) => value.replace(/\s+/g, " ").trim();

    const resolveEbsVideo = async () => {
      let verifiedEbsVideo = rawQueryEbsVideo;
      if (isSentenceQuery) {
        verifiedEbsVideo = null;
        if (standardName) {
          verifiedEbsVideo = await fetchVerifiedEbsMyeongUiVideo(standardName);
        }
        if (!verifiedEbsVideo && standardName !== query) {
          verifiedEbsVideo = await fetchVerifiedEbsMyeongUiVideo(query);
        }
      } else if (!verifiedEbsVideo && standardName && standardName !== query) {
        verifiedEbsVideo = await fetchVerifiedEbsMyeongUiVideo(standardName);
      }

      if (!verifiedEbsVideo) {
        const tried = new Set<string>([query, standardName].map(normalizeQueryKey).filter(Boolean));
        const relatedQueries: string[] = [];
        for (const raw of Array.isArray(output.suggestedQueries) ? output.suggestedQueries : []) {
          const candidate = normalizeQueryKey(String(raw ?? ""));
          if (!candidate || tried.has(candidate)) continue;
          tried.add(candidate);
          relatedQueries.push(candidate);
          if (relatedQueries.length >= 2) break;
        }

        for (const relatedQuery of relatedQueries) {
          if (Date.now() - ebsExpandStartedAt > EBS_RELATED_QUERY_BUDGET_MS) break;
          verifiedEbsVideo = await fetchVerifiedEbsMyeongUiVideo(relatedQuery);
          if (verifiedEbsVideo) break;
        }
      }

      return verifiedEbsVideo;
    };

    const [verifiedEbsVideo, verifiedSources] = await Promise.all([
      resolveEbsVideo(),
      verifySourceCards(built.sources, built.englishTerm),
    ]);

    const result = {
      ...built,
      sources: verifiedSources,
      links: {
        ...built.links,
        ebsYoutubeUrl: verifiedEbsVideo?.url ?? null,
        ebsYoutubeTitle: verifiedEbsVideo?.title ?? null,
      },
    };

    cacheSet(cacheKey, result);

    return jsonResponse({ ok: true, result }, 200, { "X-Cache": "MISS" });
  } catch (error) {
    if (error instanceof GeminiError) {
      return jsonResponse(
        {
          ok: false,
          error: {
            code: error.code,
            message: error.message,
            ...(error.suggestions ? { suggestions: error.suggestions } : {}),
          },
        },
        error.httpStatus,
      );
    }

    console.error("[medienfant] Unexpected search error:", error);
    return errorResponse(
      { code: "INTERNAL_ERROR", message: "검색 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요." },
      500,
    );
  }
}

/** GET /api/search?q=돌발성 난청  (선택: &age=pediatric — 없으면 general) */
export async function GET(request: NextRequest): Promise<NextResponse<SearchApiResponse>> {
  return handleSearch(request);
}

/** POST /api/search  body: { "query": "돌발성 난청", "age": "pediatric" (선택) } */
export async function POST(request: NextRequest): Promise<NextResponse<SearchApiResponse>> {
  return handleSearch(request);
}
