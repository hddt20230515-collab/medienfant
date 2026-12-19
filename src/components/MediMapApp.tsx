"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { compressImageFile } from "@/lib/image-compress";
import { getSeasonalRecommendedQueries } from "@/lib/seasonal-queries";
import type {
  AgeGroup,
  AnalyzeImageApiResponse,
  ApiError,
  ImageAnalysisResult,
  MediMapResult,
  SearchApiResponse,
} from "@/lib/types";
import Disclaimer from "./Disclaimer";
import ImageAnalysisCard, { type ImageAnalysisStatus } from "./ImageAnalysisCard";
import ResultView from "./ResultView";
import ResultSkeleton from "./Skeleton";
import {
  AlertTriangleIcon,
  CameraIcon,
  PhotoIcon,
  RefreshIcon,
  SearchIcon,
  ShieldIcon,
  SparklesIcon,
} from "./icons";

interface MediMapAppProps {
  /** 첫 화면에 바로 보여 줄 예시 결과 (돌발성 난청) */
  initialResult: MediMapResult;
  /** 추천 검색 칩 (계절별 유행·자주 찾는 병명) */
  popularQueries: string[];
  /** 추천 검색 칩 라벨 (예: "겨울철 유행 · 자주 찾는 병명") */
  recommendedLabel?: string;
  /** 공유 링크(/?q=병명)로 들어왔을 때 자동으로 검색할 초기 검색어 */
  initialQuery?: string;
}

const MAX_QUERY_LENGTH = 60;
/** 추천·증상 칩을 한 번에 보여 줄 기본 개수 (나머지는 '더보기'로 펼침) */
const CORE_CHIP_COUNT = 4;
const MOONLIGHT_HOSPITAL_URL = "https://www.e-gen.or.kr/moonlight/main.do";

/** 병명을 몰라도 1탭으로 검색할 수 있는 증상 빠른 진입 버튼 (연령대별 검색어) */
const SYMPTOM_SHORTCUTS: Array<{
  label: string;
  pediatricQuery: string;
  generalQuery: string;
}> = [
  { label: "🌡️ 열이 나요", pediatricQuery: "소아 고열 발열", generalQuery: "고열 발열" },
  { label: "😷 기침·콧물", pediatricQuery: "소아 기침 콧물", generalQuery: "기침 콧물" },
  { label: "🤢 구토·설사", pediatricQuery: "소아 구토 설사", generalQuery: "구토 설사" },
  { label: "🔴 발진·두드러기", pediatricQuery: "소아 발진 두드러기", generalQuery: "발진 두드러기" },
  { label: "🩹 다침·화상", pediatricQuery: "소아 다침 화상", generalQuery: "다침 화상" },
];

function normalizeInput(raw: string): string {
  return raw.normalize("NFC").replace(/\s+/g, " ").trim();
}

/** 주소 표시줄의 ?q= 를 현재 결과 병명에 맞게 갱신한다 (새 방문 기록은 남기지 않음). */
function replaceQueryUrl(query: string | null): void {
  if (typeof window === "undefined") return;
  window.history.replaceState(
    null,
    "",
    query ? `/?q=${encodeURIComponent(query)}` : "/",
  );
}

function ErrorCard({
  error,
  query,
  onRetry,
  onSuggestion,
  onShowExample,
}: {
  error: ApiError;
  query: string;
  onRetry: () => void;
  onSuggestion: (query: string) => void;
  onShowExample: () => void;
}) {
  const isMissingKey = error.code === "MISSING_API_KEY";
  const isInvalidInput = error.code === "INVALID_INPUT";
  const suggestions = error.suggestions?.filter(Boolean) ?? [];
  const heading = isMissingKey
    ? "Gemini API 키가 아직 설정되지 않았어요"
    : isInvalidInput
      ? "병명을 다시 확인해 주세요"
      : query
        ? `'${query}' 결과를 불러오지 못했어요`
        : "결과를 불러오지 못했어요";

  return (
    <div
      role="alert"
      className="animate-fade-up rounded-3xl border border-rose-200 bg-white p-5 shadow-sm shadow-ink-700/5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
          <AlertTriangleIcon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-rose-600">
            {isMissingKey
              ? "설정이 필요해요"
              : isInvalidInput
                ? "입력을 확인해 주세요"
                : "검색하지 못했어요"}
          </p>
          <h2 className="mt-0.5 text-xl font-extrabold text-ink-900">
            {heading}
          </h2>
          <p className="mt-2 text-base leading-relaxed text-slate-700">{error.message}</p>

          {isMissingKey ? (
            <div className="mt-3 space-y-3 rounded-2xl bg-amber-50 p-3.5 text-sm leading-relaxed text-amber-950 ring-1 ring-amber-200">
              <div>
                <p className="font-extrabold">로컬에서 실행 중이라면</p>
                <ol className="mt-1 list-decimal space-y-1 pl-4">
                  <li>
                    프로젝트 폴더의 <code className="rounded bg-white px-1 py-0.5 font-mono">.env.example</code>을{" "}
                    <code className="rounded bg-white px-1 py-0.5 font-mono">.env.local</code>로 복사
                  </li>
                  <li>
                    <code className="rounded bg-white px-1 py-0.5 font-mono">GEMINI_API_KEY=발급받은키</code>{" "}
                    입력 (<span className="break-all">https://aistudio.google.com/apikey</span>에서 무료 발급)
                  </li>
                  <li>개발 서버를 껐다가 다시 실행 (<code className="rounded bg-white px-1 py-0.5 font-mono">npm run dev</code>)</li>
                </ol>
              </div>
              <div>
                <p className="font-extrabold">Vercel에 배포했다면</p>
                <p className="mt-1">
                  프로젝트 → <b>Settings → Environment Variables</b>에{" "}
                  <code className="rounded bg-white px-1 py-0.5 font-mono">GEMINI_API_KEY</code>를 추가하고{" "}
                  <b>Redeploy</b>하세요.
                </p>
              </div>
            </div>
          ) : null}

          {suggestions.length > 0 ? (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-bold text-ink-800">이런 병명은 어때요?</span>
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => onSuggestion(suggestion)}
                  className="rounded-full border border-mint-300 bg-mint-50 px-3 py-2 text-sm font-bold text-ink-800 transition hover:border-mint-500 hover:bg-mint-100 active:scale-95"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-2">
            {query ? (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-ink-700 to-mint-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-ink-700/15 transition hover:from-ink-800 hover:to-mint-700 active:scale-95"
              >
                <RefreshIcon className="h-4 w-4" />
                다시 시도
              </button>
            ) : null}
            <button
              type="button"
              onClick={onShowExample}
              className="inline-flex items-center gap-1.5 rounded-xl border border-mint-300 bg-white px-4 py-2.5 text-sm font-bold text-ink-800 shadow-sm transition hover:border-mint-500 hover:bg-mint-50 hover:text-ink-900 active:scale-95"
            >
              예시 결과 보기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MediMapApp({
  initialResult,
  popularQueries,
  recommendedLabel,
  initialQuery,
}: MediMapAppProps) {
  const [input, setInput] = useState(() => normalizeInput(initialQuery ?? ""));
  // 추천 병명 칩: 서버에서 내려준 계절 값으로 첫 렌더(하이드레이션 불일치 방지) 후,
  // 클라이언트에서도 현재 서울 날짜 기준으로 한 번 더 확인해 계절이 바뀌었으면 갱신한다.
  const [seasonalQueries, setSeasonalQueries] = useState<{
    label: string;
    queries: string[];
  }>(() => ({
    label: recommendedLabel ?? "추천 병명",
    queries: [...popularQueries],
  }));

  useEffect(() => {
    const current = getSeasonalRecommendedQueries();
    setSeasonalQueries((prev) => {
      const sameLabel = prev.label === current.label;
      const sameQueries =
        prev.queries.length === current.queries.length &&
        prev.queries.every((query, index) => query === current.queries[index]);
      return sameLabel && sameQueries
        ? prev
        : { label: current.label, queries: current.queries };
    });
  }, []);
  const [result, setResult] = useState<MediMapResult | null>(initialResult);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [pendingQuery, setPendingQuery] = useState("");

  // 사진 분석 상태
  const [imageStatus, setImageStatus] = useState<ImageAnalysisStatus | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageAnalysis, setImageAnalysis] = useState<ImageAnalysisResult | null>(null);
  const [imageError, setImageError] = useState("");

  // 대상 연령대 (기본: 성인·전체 = 기존 general 동작)
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("general");
  const ageGroupRef = useRef<AgeGroup>("general");
  // 마지막으로 검색한 원 검색어 — 연령 토글을 바꿀 때 같은 검색어를 새 기준으로 다시 검색한다.
  const lastQueryRef = useRef("");

  // 사진 업로드 전 필수 동의 체크
  const [photoConsent, setPhotoConsent] = useState(false);
  const [photoConsentError, setPhotoConsentError] = useState("");
  const photoConsentRef = useRef<HTMLInputElement | null>(null);
  // 추천·증상 칩은 핵심 4개만 먼저 보여 주고 나머지는 '더보기'로 펼친다.
  const [showAllSeasonal, setShowAllSeasonal] = useState(false);
  const [showAllSymptoms, setShowAllSymptoms] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const imageAbortRef = useRef<AbortController | null>(null);
  const requestSeq = useRef(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const albumInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      imageAbortRef.current?.abort();
    };
  }, []);

  const resetImageAnalysis = useCallback(() => {
    imageAbortRef.current?.abort();
    imageAbortRef.current = null;
    setImageStatus(null);
    setImagePreview(null);
    setImageAnalysis(null);
    setImageError("");
  }, []);

  const search = useCallback(
    async (raw: string, ageOverride?: AgeGroup) => {
      const query = normalizeInput(raw);
      const age = ageOverride ?? ageGroupRef.current;

      if (!query) {
        abortRef.current?.abort();
        requestSeq.current += 1;
        setLoading(false);
        setPendingQuery("");
        setResult(null);
        setError({ code: "INVALID_INPUT", message: "병명을 입력해 주세요. 예: 돌발성 난청" });
        inputRef.current?.focus();
        return;
      }

      if ([...query].length > MAX_QUERY_LENGTH) {
        abortRef.current?.abort();
        requestSeq.current += 1;
        setLoading(false);
        setPendingQuery("");
        setResult(null);
        setError({
          code: "INVALID_INPUT",
          message: `검색어가 너무 길어요. 병명만 ${MAX_QUERY_LENGTH}자 이내로 입력해 주세요.`,
        });
        return;
      }

      // 텍스트 병명 검색을 시작하면 이전 사진 분석 결과(setImageAnalysis(null))를 지우고
      // 사진 분석 카드를 닫아, 텍스트 검색 결과만 화면에 표시되게 한다.
      resetImageAnalysis();
      setImageAnalysis(null);
      lastQueryRef.current = query;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const seq = ++requestSeq.current;

      setPendingQuery(query);
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({ q: query });
        if (age === "pediatric") params.set("age", "pediatric");
        const response = await fetch(`/api/search?${params.toString()}`, {
          method: "GET",
          headers: { Accept: "application/json" },
          cache: "no-store",
          signal: controller.signal,
        });

        let data: SearchApiResponse | null = null;
        try {
          data = (await response.json()) as SearchApiResponse;
        } catch {
          data = null;
        }

        if (seq !== requestSeq.current) return;

        if (!data) {
          setResult(null);
          setError({
            code: "INTERNAL_ERROR",
            message: "서버 응답을 읽지 못했어요. 잠시 후 다시 시도해 주세요.",
          });
          return;
        }

        if (!data.ok) {
          setResult(null);
          setError(data.error);
          return;
        }

        setResult(data.result);
        // 검색이 끝나면 주소 복사·공유 시 현재 병명 링크가 바로 복사되도록 URL을 갱신한다.
        replaceQueryUrl(data.result.koreanName);
      } catch {
        if (controller.signal.aborted || seq !== requestSeq.current) return;
        setResult(null);
        setError({
          code: "UPSTREAM_ERROR",
          message: "네트워크 연결을 확인한 뒤 다시 시도해 주세요.",
        });
      } finally {
        if (seq === requestSeq.current) {
          setLoading(false);
          abortRef.current = null;
        }
      }
    },
    [resetImageAnalysis],
  );

  // 공유 링크(/?q=병명)로 들어오면 마운트 시 자동으로 검색한다.
  useEffect(() => {
    const query = normalizeInput(initialQuery ?? "");
    if (query) void search(query);
  }, [initialQuery, search]);

  const handleImageFile = useCallback(async (file: File) => {
    // 사진 분석을 시작하면 진행 중인 텍스트 검색을 멈추고, 이전 병명 검색 결과·에러를 지워
    // 사진 분석 결과(후보 리스트)만 화면에 표시되게 한다.
    abortRef.current?.abort();
    abortRef.current = null;
    requestSeq.current += 1;
    setLoading(false);
    setPendingQuery("");
    setResult(null);
    setError(null);
    // 사진 분석으로 넘어가면 마지막 텍스트 검색어를 비워 연령 토글이 옛 검색을 되살리지 않게 한다.
    lastQueryRef.current = "";
    // 사진 분석 화면에서는 이전 병명 공유 링크(?q=)가 남지 않게 기본 주소로 되돌린다.
    replaceQueryUrl(null);

    imageAbortRef.current?.abort();
    const controller = new AbortController();
    imageAbortRef.current = controller;

    setImageStatus("analyzing");
    setImageAnalysis(null);
    setImageError("");
    setImagePreview(null);

    try {
      const compressed = await compressImageFile(file);
      if (controller.signal.aborted) return;
      setImagePreview(compressed.dataUrl);

      const response = await fetch("/api/analyze-image", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ image: compressed.dataUrl }),
        cache: "no-store",
        signal: controller.signal,
      });

      let data: AnalyzeImageApiResponse | null = null;
      try {
        data = (await response.json()) as AnalyzeImageApiResponse;
      } catch {
        data = null;
      }

      if (controller.signal.aborted) return;

      if (!data) {
        setImageStatus("error");
        setImageError("서버 응답을 읽지 못했어요. 잠시 후 다시 시도해 주세요.");
        return;
      }
      if (!data.ok) {
        setImageStatus("error");
        setImageError(data.error.message);
        return;
      }

      setImageAnalysis(data.analysis);
      setImageStatus("done");
    } catch (caught) {
      if (controller.signal.aborted) return;
      if (caught instanceof Error && caught.name === "AbortError") return;
      setImageStatus("error");
      setImageError(
        caught instanceof Error
          ? caught.message
          : "사진을 분석하지 못했어요. 다시 시도해 주세요.",
      );
    } finally {
      if (imageAbortRef.current === controller) {
        imageAbortRef.current = null;
      }
    }
  }, []);

  function handleImageInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // 같은 파일을 다시 골라도 change 이벤트가 발생하도록 값을 비운다.
    event.target.value = "";
    // 동의 체크 없이 파일이 들어오는 경우를 막는 방어 코드
    if (!photoConsent) {
      if (file) {
        setPhotoConsentError(
          "사진 분석 전에 위 동의 항목에 체크해 주세요. 체크해야 사진을 찍거나 올릴 수 있어요.",
        );
        photoConsentRef.current?.focus();
      }
      return;
    }
    if (file) void handleImageFile(file);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void search(input);
  }

  function handleChip(query: string) {
    setInput(query);
    void search(query);
  }

  function handleAgeGroupChange(next: AgeGroup) {
    if (next === ageGroup) return;
    ageGroupRef.current = next;
    setAgeGroup(next);
    const lastQuery = lastQueryRef.current;
    if (lastQuery) void search(lastQuery, next);
  }

  /** 사진 버튼 클릭 — 동의 체크가 없으면 파일 선택기를 열지 않고 체크를 유도한다. */
  function requestImageInput(target: HTMLInputElement | null) {
    if (!photoConsent) {
      setPhotoConsentError(
        "사진 분석 전에 위 동의 항목에 체크해 주세요. 체크해야 사진을 찍거나 올릴 수 있어요.",
      );
      photoConsentRef.current?.focus();
      return;
    }
    setPhotoConsentError("");
    target?.click();
  }

  function handleResetImage() {
    resetImageAnalysis();
    setPhotoConsent(false);
    setPhotoConsentError("");
  }

  function handleShowExample() {
    abortRef.current?.abort();
    requestSeq.current += 1;
    resetImageAnalysis();
    setLoading(false);
    setError(null);
    setPendingQuery("");
    setResult(initialResult);
    setInput("");
    lastQueryRef.current = "";
    replaceQueryUrl(null);
  }

  function handleSelectCandidate(koreanName: string) {
    setInput(koreanName);
    void search(koreanName);
  }

  const imageAnalyzing = imageStatus === "analyzing";
  const visibleSeasonalQueries = showAllSeasonal
    ? seasonalQueries.queries
    : seasonalQueries.queries.slice(0, CORE_CHIP_COUNT);
  const visibleSymptoms = showAllSymptoms
    ? SYMPTOM_SHORTCUTS
    : SYMPTOM_SHORTCUTS.slice(0, CORE_CHIP_COUNT);
  const hasMoreSeasonal = seasonalQueries.queries.length > CORE_CHIP_COUNT;
  const hasMoreSymptoms = SYMPTOM_SHORTCUTS.length > CORE_CHIP_COUNT;

  return (
    <div className="flex min-h-dvh flex-col">
      {/* ── 헤더 ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-20 border-b border-mint-200/70 bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/70">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-mint-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="메디앙팡 로고"
              className="h-full w-full object-cover"
            />
          </span>
          <div className="min-w-0">
            <p className="text-lg font-extrabold leading-tight tracking-tight text-ink-900">
              메디앙팡 <span className="text-mint-600">MediEnfant</span>
            </p>
            <p className="truncate text-sm font-medium text-ink-800">
              아이부터 어른까지 우리 가족 건강 길잡이
            </p>
          </div>
          <span className="ml-auto hidden shrink-0 rounded-full bg-mint-50 px-3 py-1 text-sm font-bold text-ink-800 ring-1 ring-mint-300 sm:inline">
            참고용 건강 정보
          </span>
        </div>
      </header>

      {/* ── 상단 야간·응급 안내 바 ─────────────────────────────── */}
      <div className="border-b border-red-100 bg-gradient-to-r from-red-50 via-amber-50 to-mint-50">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-1.5 px-4 py-2 text-[13px] font-extrabold text-ink-900 sm:text-sm">
          <span className="mr-1 shrink-0 text-red-800" aria-hidden="true">
            야간·응급
          </span>
          <a
            href="tel:119"
            aria-label="응급 상황 119 전화 걸기"
            className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-red-700 ring-1 ring-red-200 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            🚨 응급 119
          </a>
          <a
            href="tel:129"
            aria-label="소아·보건상담 129 전화 걸기"
            className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-ink-800 ring-1 ring-mint-200 transition hover:bg-mint-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500"
          >
            📞 소아·보건상담 129
          </a>
          <a
            href={MOONLIGHT_HOSPITAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="달빛어린이병원 안내 열기 (새 창)"
            className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-indigo-700 ring-1 ring-indigo-200 transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            🌙 달빛어린이병원
          </a>
        </div>
      </div>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-8 pt-5 sm:pt-7">
        {/* ── 검색 영역 ─────────────────────────────────────── */}
        <section aria-label="병명·사진 검색">
          <h1 className="text-2xl font-extrabold leading-snug tracking-tight text-ink-900 text-balance sm:text-3xl">
            평소 쓰는 병명,{" "}
            <span className="text-mint-600">쉬운 해설과 주변 병원·명의</span>까지 한눈에
          </h1>
          <p className="mt-1.5 text-base leading-relaxed text-ink-800">
            증상·병명을 입력하거나 사진을 올려 보세요. (예: 돌발성 난청, 대상포진)
          </p>

          {/* ── 대상 연령 토글 (영유아·어린이 / 성인·전체) ─────────── */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span id="age-group-label" className="text-sm font-extrabold text-ink-900">
              대상 연령
            </span>
            <div
              role="group"
              aria-labelledby="age-group-label"
              className="inline-flex rounded-full bg-mint-50 p-1 ring-1 ring-mint-300"
            >
              <button
                type="button"
                aria-pressed={ageGroup === "pediatric"}
                onClick={() => handleAgeGroupChange("pediatric")}
                className={`rounded-full px-4 py-2 text-sm font-bold transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 ${
                  ageGroup === "pediatric"
                    ? "bg-gradient-to-r from-ink-700 to-mint-600 text-white shadow-sm shadow-ink-700/15"
                    : "text-ink-800 hover:bg-white"
                }`}
              >
                👶 영유아·어린이
              </button>
              <button
                type="button"
                aria-pressed={ageGroup === "general"}
                onClick={() => handleAgeGroupChange("general")}
                className={`rounded-full px-4 py-2 text-sm font-bold transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 ${
                  ageGroup === "general"
                    ? "bg-gradient-to-r from-ink-700 to-mint-600 text-white shadow-sm shadow-ink-700/15"
                    : "text-ink-800 hover:bg-white"
                }`}
              >
                🧑 성인·전체
              </button>
            </div>
            <span className="text-sm font-semibold text-ink-800">
              {ageGroup === "pediatric" ? "소아 기준으로 안내해요" : "아이 증상이면 👶 선택"}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* ── 카드 1: 병명으로 찾기 ─────────────────────── */}
            <form
              onSubmit={handleSubmit}
              role="search"
              className="flex flex-col justify-between rounded-2xl border-2 border-mint-300 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mint-100 text-mint-700 ring-1 ring-mint-200">
                  <SearchIcon className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <label
                    htmlFor="medimap-query"
                    className="block text-lg font-bold leading-snug text-ink-900 sm:text-xl"
                  >
                    병명으로 찾기
                  </label>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-800 sm:text-base">
                    증상이나 병명을 입력하세요
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <div className="relative min-w-0 flex-1">
                  <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-mint-500/70" />
                  <input
                    id="medimap-query"
                    ref={inputRef}
                    type="search"
                    name="q"
                    inputMode="search"
                    enterKeyHint="search"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={MAX_QUERY_LENGTH}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder="병명을 입력하세요 (예: 이석증)"
                    className="h-12 w-full rounded-xl border border-mint-300 bg-white pl-10 pr-3 text-base text-ink-900 shadow-sm shadow-ink-700/5 outline-none transition placeholder:text-slate-600 focus:border-mint-500 focus:ring-4 focus:ring-mint-100 sm:h-13"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-ink-700 to-mint-600 px-5 text-base font-bold text-white shadow-sm shadow-ink-700/15 transition hover:from-ink-800 hover:to-mint-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2 sm:h-13"
                >
                  {loading ? "찾는 중…" : "검색"}
                </button>
              </div>
            </form>

            {/* ── 카드 2: 사진으로 찾기 (외상·증상 사진 업로드) ── */}
            <div className="flex flex-col justify-between rounded-2xl border-2 border-mint-300 bg-mint-50/40 p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mint-600 text-white shadow-sm">
                  <PhotoIcon className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <p className="text-lg font-bold leading-snug text-ink-900 sm:text-xl">
                    사진으로 찾기
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-800 sm:text-base">
                    다친 부위·발진·외상 사진
                  </p>
                </div>
              </div>

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleImageInputChange}
                aria-hidden="true"
                tabIndex={-1}
              />
              <input
                ref={albumInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageInputChange}
                aria-hidden="true"
                tabIndex={-1}
              />
              {/* 사진 업로드 전 필수 동의 체크박스 */}
              <label
                htmlFor="photo-consent"
                className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-mint-300 bg-white px-3.5 py-3 text-[13px] leading-relaxed text-ink-900 shadow-sm transition hover:border-mint-400"
              >
                <input
                  id="photo-consent"
                  ref={photoConsentRef}
                  type="checkbox"
                  checked={photoConsent}
                  onChange={(event) => {
                    setPhotoConsent(event.target.checked);
                    if (event.target.checked) setPhotoConsentError("");
                  }}
                  aria-describedby={photoConsentError ? "photo-consent-error" : undefined}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-mint-600"
                />
                <span>
                  AI 진단 아님 · 사진 Google Gemini(미국) 일시 전송 · 만 14세 미만 보호자 동의
                </span>
              </label>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => requestImageInput(cameraInputRef.current)}
                  disabled={imageAnalyzing}
                  aria-describedby="photo-consent"
                  className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-mint-600 to-mint-500 px-3 text-base font-semibold text-white shadow-sm shadow-mint-700/20 transition hover:from-mint-700 hover:to-mint-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2 sm:h-13"
                >
                  <CameraIcon className="h-5 w-5 shrink-0" />
                  사진 찍기
                </button>
                <button
                  type="button"
                  onClick={() => requestImageInput(albumInputRef.current)}
                  disabled={imageAnalyzing}
                  aria-describedby="photo-consent"
                  className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl bg-white px-3 text-base font-semibold text-mint-700 shadow-sm ring-2 ring-mint-400 transition hover:bg-mint-50 hover:text-ink-900 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2 sm:h-13"
                >
                  <PhotoIcon className="h-5 w-5 shrink-0" />
                  사진 올리기
                </button>
              </div>

              {photoConsentError ? (
                <p
                  id="photo-consent-error"
                  role="alert"
                  className="mt-2 flex items-start gap-1.5 rounded-xl bg-rose-50 px-3 py-2.5 text-[13px] font-bold leading-relaxed text-rose-800 ring-1 ring-rose-200"
                >
                  <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{photoConsentError}</span>
                </p>
              ) : null}

              {/* 응급 상황·민감 부위 촬영 금지 경고 */}
              <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-red-50 px-3 py-2.5 text-[13px] font-bold leading-relaxed text-red-900 ring-1 ring-red-200">
                <span aria-hidden="true" className="shrink-0">⚠️</span>
                <span>
                  출혈·호흡곤란·화상 등 응급 상황, 얼굴·생식기 부위는 촬영 금지 · 바로 119·병원
                </span>
              </p>

              {/* 사진 개인정보·전송 고지 */}
              <p className="mt-3 flex items-start gap-1.5 text-[13px] leading-relaxed text-ink-800">
                <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-mint-600" />
                <span>
                  사진은 분석 후 서버에 저장하지 않아요 · 얼굴·이름표는 가려 주세요
                </span>
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-sm font-bold text-ink-800">
              <SparklesIcon className="h-4 w-4 text-mint-600" />
              {seasonalQueries.label}
            </span>
            {visibleSeasonalQueries.map((query) => (
              <button
                key={query}
                type="button"
                onClick={() => handleChip(query)}
                disabled={loading}
                className="rounded-full border border-mint-300 bg-white px-3 py-1.5 text-sm font-bold text-ink-800 shadow-sm transition hover:border-mint-500 hover:bg-mint-50 hover:text-ink-900 active:scale-95 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500"
              >
                {query}
              </button>
            ))}
            {hasMoreSeasonal ? (
              <button
                type="button"
                onClick={() => setShowAllSeasonal((prev) => !prev)}
                aria-expanded={showAllSeasonal}
                className="rounded-full border border-dashed border-mint-400 px-3 py-1.5 text-sm font-bold text-ink-800 transition hover:bg-mint-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500"
              >
                {showAllSeasonal
                  ? "접기"
                  : `+${seasonalQueries.queries.length - CORE_CHIP_COUNT} 더보기`}
              </button>
            ) : null}
          </div>

          {/* 증상 빠른 진입 버튼 — 병명을 몰라도 1탭으로 연령대에 맞춰 검색 */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-sm font-bold text-ink-800">
              🩺 증상으로 바로 찾기
            </span>
            {visibleSymptoms.map((symptom) => {
              const query =
                ageGroup === "pediatric" ? symptom.pediatricQuery : symptom.generalQuery;
              return (
                <button
                  key={symptom.label}
                  type="button"
                  onClick={() => handleChip(query)}
                  disabled={loading}
                  aria-label={`${symptom.label} — ${query} 검색`}
                  className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-sm font-bold text-ink-900 shadow-sm transition hover:border-amber-400 hover:bg-amber-100 active:scale-95 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  {symptom.label}
                </button>
              );
            })}
            {hasMoreSymptoms ? (
              <button
                type="button"
                onClick={() => setShowAllSymptoms((prev) => !prev)}
                aria-expanded={showAllSymptoms}
                className="rounded-full border border-dashed border-amber-400 px-3 py-1.5 text-sm font-bold text-ink-800 transition hover:bg-amber-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                {showAllSymptoms ? "접기" : `+${SYMPTOM_SHORTCUTS.length - CORE_CHIP_COUNT} 더보기`}
              </button>
            ) : null}
          </div>
        </section>

        {/* ── 결과 영역 ─────────────────────────────────────── */}
        <div className="mt-6">
          {imageStatus ? (
            <div className="mb-5">
              <ImageAnalysisCard
                previewUrl={imagePreview}
                status={imageStatus}
                analysis={imageAnalysis}
                errorMessage={imageError}
                onSelectCandidate={handleSelectCandidate}
                onReset={handleResetImage}
              />
            </div>
          ) : null}

          {loading ? <ResultSkeleton query={pendingQuery} /> : null}

          {!loading && error ? (
            <ErrorCard
              error={error}
              query={pendingQuery}
              onRetry={() => void search(pendingQuery)}
              onSuggestion={handleChip}
              onShowExample={handleShowExample}
            />
          ) : null}

          {!loading && !error && result ? <ResultView result={result} /> : null}
        </div>
      </main>

      <Disclaimer text={result?.disclaimer} />
    </div>
  );
}
