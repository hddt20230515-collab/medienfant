import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { buildResult } from "@/lib/build-result";
import { cacheGet, cacheSet } from "@/lib/cache";
import { GeminiError, callGeminiForDisease } from "@/lib/gemini";
import { validateQuery } from "@/lib/validate";
import { fetchWikimediaImages } from "@/lib/wikimedia";
import type { ApiError, SearchApiResponse, WikiImage } from "@/lib/types";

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

async function readQuery(request: NextRequest): Promise<unknown> {
  if (request.method === "POST") {
    try {
      const body = (await request.json()) as Record<string, unknown> | null;
      return body?.query ?? body?.q ?? "";
    } catch {
      return null;
    }
  }
  const params = request.nextUrl.searchParams;
  return params.get("q") ?? params.get("query") ?? "";
}

async function handleSearch(request: NextRequest): Promise<NextResponse<SearchApiResponse>> {
  const rawQuery = await readQuery(request);

  if (rawQuery === null) {
    return errorResponse(
      { code: "INVALID_INPUT", message: "요청 본문이 올바른 JSON이 아니에요." },
      400,
    );
  }

  const validation = validateQuery(rawQuery);
  if (!validation.ok) {
    return errorResponse({ code: "INVALID_INPUT", message: validation.message }, 400);
  }
  const query = validation.value;

  // 1) 인메모리 캐시
  const cached = cacheGet(query);
  if (cached) {
    return jsonResponse({ ok: true, result: cached }, 200, { "X-Cache": "HIT" });
  }

  // 2) Gemini 호출
  try {
    const { output, model } = await callGeminiForDisease(query);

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

    // Wikimedia Commons 참고 이미지는 짧은 타임아웃으로 best-effort 로 가져온다.
    // 실패해도 기존 검색 결과는 그대로 돌려준다.
    let images: WikiImage[] = [];
    try {
      images = await fetchWikimediaImages(output.englishTerm, output.abbreviation);
    } catch {
      images = [];
    }

    const result = buildResult(query, output, {
      origin: "gemini",
      cached: false,
      model,
      images,
    });

    cacheSet(query, result);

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

/** GET /api/search?q=돌발성 난청 */
export async function GET(request: NextRequest): Promise<NextResponse<SearchApiResponse>> {
  return handleSearch(request);
}

/** POST /api/search  body: { "query": "돌발성 난청" } */
export async function POST(request: NextRequest): Promise<NextResponse<SearchApiResponse>> {
  return handleSearch(request);
}
