import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import type { ApiError, Hospital, HospitalsApiResponse } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 15;

const KAKAO_KEYWORD_URL = "https://dapi.kakao.com/v2/local/search/keyword.json";
const SEARCH_RADIUS_METERS = 5000;
const SEARCH_SIZE = 10;
const KAKAO_TIMEOUT_MS = 6_000;

const DEPARTMENT_RE = /^[\p{L}\p{N}\s().·&-]+$/u;
const HAS_LETTER = /\p{L}/u;

interface KakaoKeywordDocument {
  id?: unknown;
  place_name?: unknown;
  category_name?: unknown;
  phone?: unknown;
  address_name?: unknown;
  road_address_name?: unknown;
  x?: unknown;
  y?: unknown;
  place_url?: unknown;
  distance?: unknown;
}

interface KakaoKeywordResponse {
  meta?: { total_count?: unknown };
  documents?: KakaoKeywordDocument[];
  errorType?: unknown;
  message?: unknown;
}

function jsonResponse(
  body: HospitalsApiResponse,
  status: number,
): NextResponse<HospitalsApiResponse> {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function errorResponse(error: ApiError, status: number): NextResponse<HospitalsApiResponse> {
  return jsonResponse({ ok: false, error }, status);
}

function toText(value: unknown, max = 200): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function toNumber(value: unknown): number {
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) ? num : 0;
}

function toHospitals(documents: KakaoKeywordDocument[]): Hospital[] {
  const out: Hospital[] = [];
  for (const doc of documents) {
    const name = toText(doc.place_name, 120);
    if (!name) continue;
    const id = toText(doc.id, 40) || `${toText(doc.x, 30)},${toText(doc.y, 30)}:${name}`;
    out.push({
      id,
      name,
      address: toText(doc.road_address_name, 200) || toText(doc.address_name, 200),
      distance: Math.max(0, Math.round(toNumber(doc.distance))),
      phone: toText(doc.phone, 40),
      placeUrl: toText(doc.place_url, 400),
      lat: toNumber(doc.y),
      lng: toNumber(doc.x),
      category: toText(doc.category_name, 120),
    });
    if (out.length >= SEARCH_SIZE) break;
  }
  return out;
}

/**
 * GET /api/hospitals?lat=37.5665&lng=126.9780&department=이비인후과
 * 카카오 로컬 키워드 검색 API 로 현재 위치 반경 5km 내 {진료과} 병원을 찾는다.
 */
export async function GET(request: NextRequest): Promise<NextResponse<HospitalsApiResponse>> {
  const params = request.nextUrl.searchParams;
  const latRaw = params.get("lat");
  const lngRaw = params.get("lng");
  const department = (params.get("department") ?? "").normalize("NFC").replace(/\s+/g, " ").trim();

  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (
    !latRaw ||
    !lngRaw ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return errorResponse(
      { code: "INVALID_INPUT", message: "현재 위치 좌표가 올바르지 않아요." },
      400,
    );
  }

  if (!department || [...department].length > 40 || !DEPARTMENT_RE.test(department) || !HAS_LETTER.test(department)) {
    return errorResponse(
      { code: "INVALID_INPUT", message: "검색할 진료과 이름을 확인해 주세요." },
      400,
    );
  }

  const apiKey = process.env.KAKAO_REST_API_KEY?.trim();
  if (!apiKey) {
    return errorResponse(
      {
        code: "MISSING_KAKAO_KEY",
        message:
          "서버에 KAKAO_REST_API_KEY가 설정되지 않아 내 주변 병원 검색을 쓸 수 없어요. .env.local(로컬) 또는 Vercel 환경변수에 카카오 REST API 키를 추가한 뒤 다시 시도해 주세요. 아래 카카오맵·네이버지도 바로가기는 그대로 이용할 수 있어요.",
      },
      503,
    );
  }

  const endpoint = `${KAKAO_KEYWORD_URL}?query=${encodeURIComponent(department)}&x=${encodeURIComponent(
    String(lng),
  )}&y=${encodeURIComponent(String(lat))}&radius=${SEARCH_RADIUS_METERS}&sort=distance&size=${SEARCH_SIZE}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), KAKAO_TIMEOUT_MS);

  let response: Response;
  let rawText: string;
  try {
    response = await fetch(endpoint, {
      method: "GET",
      headers: {
        Authorization: `KakaoAK ${apiKey}`,
        Accept: "application/json",
      },
      signal: controller.signal,
      cache: "no-store",
    });
    rawText = await response.text();
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return errorResponse(
        {
          code: "TIMEOUT",
          message: "주변 병원 정보를 불러오는 데 시간이 너무 오래 걸려요. 잠시 후 다시 시도해 주세요.",
        },
        504,
      );
    }
    console.error("[medienfant] Kakao local fetch failed:", error);
    return errorResponse(
      {
        code: "UPSTREAM_ERROR",
        message: "카카오맵 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.",
      },
      502,
    );
  } finally {
    clearTimeout(timer);
  }

  let payload: KakaoKeywordResponse | null = null;
  try {
    payload = JSON.parse(rawText) as KakaoKeywordResponse;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const apiMessage =
      typeof payload?.message === "string"
        ? payload.message
        : typeof payload?.errorType === "string"
          ? payload.errorType
          : "";
    console.error(
      `[medienfant] Kakao local error ${response.status}:`,
      apiMessage || rawText.slice(0, 300),
    );

    if (response.status === 401 || response.status === 403) {
      return errorResponse(
        {
          code: "INVALID_KAKAO_KEY",
          message:
            "카카오 REST API 키가 거부되었어요. KAKAO_REST_API_KEY 값과 카카오 developers 앱의 카카오맵(로컬) 사용 설정을 확인해 주세요.",
        },
        500,
      );
    }
    if (response.status === 429) {
      return errorResponse(
        { code: "RATE_LIMITED", message: "요청이 잠시 많아요. 조금 뒤에 다시 시도해 주세요." },
        429,
      );
    }
    return errorResponse(
      {
        code: "UPSTREAM_ERROR",
        message: "주변 병원 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.",
      },
      502,
    );
  }

  if (!payload || !Array.isArray(payload.documents)) {
    return errorResponse(
      {
        code: "BAD_RESPONSE",
        message: "주변 병원 정보를 읽지 못했어요. 잠시 후 다시 시도해 주세요.",
      },
      502,
    );
  }

  const hospitals = toHospitals(payload.documents);
  const totalCount = Math.max(0, Math.round(toNumber(payload.meta?.total_count)));

  return jsonResponse(
    {
      ok: true,
      department,
      radius: SEARCH_RADIUS_METERS,
      totalCount: totalCount || hospitals.length,
      hospitals,
    },
    200,
  );
}
