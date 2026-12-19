import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { GeminiError, callGeminiForImage } from "@/lib/gemini";
import {
  IMAGE_ANALYSIS_DISCLAIMER,
  type AnalyzeImageApiResponse,
  type ApiError,
  type ImageAnalysisResult,
  type ImageCandidate,
} from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Gemini 멀티모달 응답을 기다리는 동안 함수가 잘리지 않도록 (Vercel)
export const maxDuration = 30;

/** base64 문자열 기준 최대 길이 (약 4.5MB 원본 이미지) */
const MAX_BASE64_LENGTH = 6_000_000;
const MAX_DATA_URL_LENGTH = MAX_BASE64_LENGTH + 64;

const DATA_URL_RE =
  /^data:(image\/(?:jpeg|jpg|png|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/i;

function jsonResponse(
  body: AnalyzeImageApiResponse,
  status: number,
): NextResponse<AnalyzeImageApiResponse> {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function errorResponse(error: ApiError, status: number): NextResponse<AnalyzeImageApiResponse> {
  return jsonResponse({ ok: false, error }, status);
}

interface ParsedImage {
  mimeType: string;
  data: string;
}

function parseImageBody(body: unknown): { ok: true; image: ParsedImage } | { ok: false; message: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, message: "사진 데이터가 비어 있어요. 사진을 다시 선택해 주세요." };
  }
  const rec = body as Record<string, unknown>;

  let dataUrl = "";
  if (typeof rec.image === "string") {
    dataUrl = rec.image;
  } else if (typeof rec.imageDataUrl === "string") {
    dataUrl = rec.imageDataUrl;
  } else if (typeof rec.imageBase64 === "string") {
    const mimeType = typeof rec.mimeType === "string" ? rec.mimeType : "image/jpeg";
    dataUrl = `data:${mimeType};base64,${rec.imageBase64}`;
  }

  dataUrl = dataUrl.trim();
  if (!dataUrl) {
    return { ok: false, message: "사진 데이터가 비어 있어요. 사진을 다시 선택해 주세요." };
  }
  if (dataUrl.length > MAX_DATA_URL_LENGTH) {
    return {
      ok: false,
      message: "사진 용량이 너무 커요. 더 작은 사진으로 다시 시도해 주세요.",
    };
  }

  const match = DATA_URL_RE.exec(dataUrl);
  if (!match) {
    return {
      ok: false,
      message: "사진 형식을 읽지 못했어요. JPG·PNG 등 일반 사진으로 다시 시도해 주세요.",
    };
  }

  let mimeType = match[1].toLowerCase();
  if (mimeType === "image/jpg") mimeType = "image/jpeg";
  const data = match[2].replace(/\s+/g, "");
  if (!data) {
    return { ok: false, message: "사진 데이터가 비어 있어요. 사진을 다시 선택해 주세요." };
  }

  return { ok: true, image: { mimeType, data } };
}

function sanitizeCandidates(candidates: ImageCandidate[]): ImageCandidate[] {
  return candidates
    .map((candidate) => ({
      koreanName: candidate.koreanName.trim(),
      englishTerm: candidate.englishTerm.trim(),
      description: candidate.description.trim(),
      likelihood: candidate.likelihood.trim() || "참고용 후보",
      recommendedDepartment: candidate.recommendedDepartment.trim() || "가정의학과",
    }))
    .filter((candidate) => candidate.koreanName.length > 0)
    .slice(0, 5);
}

/** POST /api/analyze-image  body: { "image": "data:image/jpeg;base64,..." } */
export async function POST(
  request: NextRequest,
): Promise<NextResponse<AnalyzeImageApiResponse>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(
      { code: "INVALID_INPUT", message: "요청 본문이 올바른 JSON이 아니에요." },
      400,
    );
  }

  const parsed = parseImageBody(body);
  if (!parsed.ok) {
    return errorResponse({ code: "INVALID_INPUT", message: parsed.message }, 400);
  }

  try {
    const { analysis } = await callGeminiForImage(parsed.image.mimeType, parsed.image.data);
    const candidates = sanitizeCandidates(analysis.candidates);

    if (!analysis.isMedicalImage || candidates.length === 0) {
      return errorResponse(
        {
          code: "NOT_RECOGNIZED",
          message:
            "사진에서 상처·피부 등 증상 부위로 인식되는 소견을 찾지 못했어요. 부위가 잘 보이는 다른 사진으로 다시 시도하거나 병명을 직접 입력해 주세요.",
        },
        422,
      );
    }

    const result: ImageAnalysisResult = {
      observation: analysis.observation,
      candidates,
      disclaimer: IMAGE_ANALYSIS_DISCLAIMER,
    };

    return jsonResponse({ ok: true, analysis: result }, 200);
  } catch (error) {
    if (error instanceof GeminiError) {
      return errorResponse(
        {
          code: error.code,
          message: error.message,
          ...(error.suggestions ? { suggestions: error.suggestions } : {}),
        },
        error.httpStatus,
      );
    }

    console.error("[medienfant] Unexpected analyze-image error:", error);
    return errorResponse(
      {
        code: "INTERNAL_ERROR",
        message: "사진을 분석하는 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
      },
      500,
    );
  }
}
