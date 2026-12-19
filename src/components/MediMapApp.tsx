"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiError, MediMapResult, SearchApiResponse } from "@/lib/types";
import Disclaimer from "./Disclaimer";
import ResultView from "./ResultView";
import ResultSkeleton from "./Skeleton";
import {
  AlertTriangleIcon,
  LogoIcon,
  RefreshIcon,
  SearchIcon,
  SparklesIcon,
} from "./icons";

interface MediMapAppProps {
  /** 첫 화면에 바로 보여 줄 예시 결과 (돌발성 난청) */
  initialResult: MediMapResult;
  /** 추천 검색 칩 */
  popularQueries: string[];
}

const MAX_QUERY_LENGTH = 60;

function normalizeInput(raw: string): string {
  return raw.normalize("NFC").replace(/\s+/g, " ").trim();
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
      className="animate-fade-up rounded-3xl border border-rose-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
          <AlertTriangleIcon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold text-rose-500">
            {isMissingKey
              ? "설정이 필요해요"
              : isInvalidInput
                ? "입력을 확인해 주세요"
                : "검색하지 못했어요"}
          </p>
          <h2 className="mt-0.5 text-base font-extrabold text-slate-900 sm:text-lg">
            {heading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{error.message}</p>

          {isMissingKey ? (
            <div className="mt-3 space-y-3 rounded-2xl bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950 ring-1 ring-amber-200">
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
              <span className="text-xs font-bold text-slate-500">이런 병명은 어때요?</span>
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => onSuggestion(suggestion)}
                  className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 transition hover:bg-teal-100 active:scale-95"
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
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-teal-700 active:scale-95"
              >
                <RefreshIcon className="h-3.5 w-3.5" />
                다시 시도
              </button>
            ) : null}
            <button
              type="button"
              onClick={onShowExample}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:border-teal-300 hover:text-teal-800 active:scale-95"
            >
              예시 결과 보기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MediMapApp({ initialResult, popularQueries }: MediMapAppProps) {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<MediMapResult | null>(initialResult);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [pendingQuery, setPendingQuery] = useState("");

  const abortRef = useRef<AbortController | null>(null);
  const requestSeq = useRef(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const search = useCallback(async (raw: string) => {
    const query = normalizeInput(raw);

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

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = ++requestSeq.current;

    setPendingQuery(query);
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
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
  }, []);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void search(input);
  }

  function handleChip(query: string) {
    setInput(query);
    void search(query);
  }

  function handleShowExample() {
    abortRef.current?.abort();
    requestSeq.current += 1;
    setLoading(false);
    setError(null);
    setPendingQuery("");
    setResult(initialResult);
    setInput("");
  }

  return (
    <div className="flex min-h-dvh flex-col">
      {/* ── 헤더 ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/70">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <LogoIcon className="h-10 w-10 shrink-0 rounded-xl shadow-sm" />
          <div className="min-w-0">
            <p className="text-base font-extrabold leading-tight tracking-tight text-slate-900">
              메디맵 <span className="text-teal-600">MediMap</span>
            </p>
            <p className="truncate text-[11px] text-slate-500">
              병명 하나로 영문 의학용어 · 쉬운 해설 · 믿을 자료
            </p>
          </div>
          <span className="ml-auto hidden shrink-0 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-700 ring-1 ring-teal-100 sm:inline">
            참고용 건강 정보
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-8 pt-5 sm:pt-7">
        {/* ── 검색 영역 ─────────────────────────────────────── */}
        <section aria-label="병명 검색">
          <h1 className="text-xl font-extrabold leading-snug tracking-tight text-slate-900 text-balance sm:text-2xl">
            평소 쓰는 병명을,{" "}
            <span className="text-teal-600">영문 의학용어와 쉬운 말</span>로
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            예: 돌발성 난청, 역류성 식도염, 대상포진처럼 익숙한 병명을 입력해 보세요.
          </p>

          <form onSubmit={handleSubmit} role="search" className="mt-4">
            <label htmlFor="medimap-query" className="sr-only">
              병명 검색
            </label>
            <div className="relative flex items-center">
              <SearchIcon className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400" />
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
                className="h-14 w-full rounded-2xl border border-slate-300 bg-white pl-11 pr-28 text-base text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-1.5 inline-flex h-11 items-center gap-1 rounded-xl bg-teal-600 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"
              >
                {loading ? "찾는 중…" : "검색"}
              </button>
            </div>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
              <SparklesIcon className="h-3.5 w-3.5 text-teal-500" />
              추천 병명
            </span>
            {popularQueries.map((query) => (
              <button
                key={query}
                type="button"
                onClick={() => handleChip(query)}
                disabled={loading}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 active:scale-95 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
              >
                {query}
              </button>
            ))}
          </div>
        </section>

        {/* ── 결과 영역 ─────────────────────────────────────── */}
        <div className="mt-6">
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
