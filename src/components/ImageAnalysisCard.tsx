"use client";

import {
  AlertTriangleIcon,
  ChevronRightIcon,
  ImageIcon,
  RefreshIcon,
} from "./icons";
import { IMAGE_ANALYSIS_DISCLAIMER, type ImageAnalysisResult } from "@/lib/types";

export type ImageAnalysisStatus = "analyzing" | "done" | "error";

interface ImageAnalysisCardProps {
  previewUrl: string | null;
  status: ImageAnalysisStatus;
  analysis: ImageAnalysisResult | null;
  errorMessage?: string;
  /** 후보를 눌렀을 때 해당 한글 병명으로 /api/search 를 호출한다. */
  onSelectCandidate: (koreanName: string) => void;
  /** 사진 분석을 닫고 다시 찍거나 고를 수 있게 초기화한다. */
  onReset: () => void;
}

export default function ImageAnalysisCard({
  previewUrl,
  status,
  analysis,
  errorMessage,
  onSelectCandidate,
  onReset,
}: ImageAnalysisCardProps) {
  return (
    <section
      aria-label="사진 분석 결과"
      aria-live="polite"
      className="animate-fade-up rounded-3xl border border-mint-200 bg-white p-5 shadow-sm shadow-ink-700/5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint-50 text-ink-700 ring-1 ring-mint-200">
          <ImageIcon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold text-mint-600">사진으로 찾기</p>
          <h2 className="mt-0.5 text-lg font-extrabold tracking-tight text-ink-900">
            {status === "analyzing"
              ? "사진을 분석하고 있어요"
              : status === "error"
                ? "사진을 분석하지 못했어요"
                : "사진에서 찾은 병명·증상 후보"}
          </h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-mint-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-ink-700 transition hover:border-mint-300 hover:bg-mint-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500"
        >
          <RefreshIcon className="h-3.5 w-3.5" />
          다른 사진
        </button>
      </div>

      {previewUrl ? (
        <div className="mt-4 overflow-hidden rounded-2xl border border-mint-200 bg-mint-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="업로드한 사진 미리보기"
            className="max-h-64 w-full object-contain"
          />
        </div>
      ) : null}

      {status === "analyzing" ? (
        <div className="mt-4 space-y-2.5" aria-busy="true">
          <p className="text-sm text-ink-800/70">
            사진 속 외상·피부·증상 부위를 살펴보고 있어요. 보통 몇 초 안에 끝나요…
          </p>
          <div className="h-16 animate-pulse rounded-2xl bg-mint-50" />
          <div className="h-16 animate-pulse rounded-2xl bg-mint-100" />
          <div className="h-16 animate-pulse rounded-2xl bg-mint-50" />
        </div>
      ) : null}

      {status === "error" ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-relaxed text-rose-900"
        >
          <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
          <div className="min-w-0">
            <p className="font-bold">{errorMessage || "사진을 분석하지 못했어요. 다시 시도해 주세요."}</p>
            <p className="mt-1 text-[13px] text-rose-800">
              위 검색창에 병명을 직접 입력해도 같은 결과를 볼 수 있어요.
            </p>
            <button
              type="button"
              onClick={onReset}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-700 active:scale-95"
            >
              다른 사진으로 다시 시도
            </button>
          </div>
        </div>
      ) : null}

      {status === "done" && analysis ? (
        <div className="mt-4">
          {analysis.observation ? (
            <div className="rounded-2xl bg-mint-50 p-3.5 ring-1 ring-mint-200">
              <p className="text-[11px] font-bold text-ink-700">사진 소견</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">{analysis.observation}</p>
            </div>
          ) : null}

          <p className="mt-4 text-[13px] font-bold text-ink-800">
            가능성이 있는 후보 {analysis.candidates.length}개 — 하나를 누르면 전체 해설·병원·의료진 결과로 이어져요.
          </p>

          <ol className="mt-2.5 space-y-2.5">
            {analysis.candidates.map((candidate, index) => (
              <li key={`${candidate.koreanName}-${index}`}>
                <button
                  type="button"
                  onClick={() => onSelectCandidate(candidate.koreanName)}
                  className="group w-full rounded-2xl border border-mint-200 bg-mint-50/60 p-4 text-left transition hover:border-mint-400 hover:bg-mint-50 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-ink-700 to-mint-600 text-[11px] font-extrabold text-white">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-[15px] font-extrabold text-ink-900 group-hover:text-ink-700">
                          {candidate.koreanName}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-slate-500">
                          {candidate.englishTerm}
                        </span>
                      </span>
                      {candidate.description ? (
                        <span className="mt-1 block text-[13px] leading-relaxed text-slate-600">
                          {candidate.description}
                        </span>
                      ) : null}
                      <span className="mt-2 flex flex-wrap gap-1.5">
                        {candidate.likelihood ? (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">
                            {candidate.likelihood}
                          </span>
                        ) : null}
                        {candidate.recommendedDepartment ? (
                          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-ink-700 ring-1 ring-mint-200">
                            추천 진료과 · {candidate.recommendedDepartment}
                          </span>
                        ) : null}
                      </span>
                    </span>
                    <ChevronRightIcon className="mt-1 h-4 w-4 shrink-0 text-ink-700/40 transition group-hover:translate-x-0.5 group-hover:text-mint-600" />
                  </div>
                </button>
              </li>
            ))}
          </ol>

          <p className="mt-4 flex items-start gap-1.5 rounded-2xl bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900 ring-1 ring-amber-200">
            <AlertTriangleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            {analysis.disclaimer || IMAGE_ANALYSIS_DISCLAIMER}
          </p>
        </div>
      ) : null}
    </section>
  );
}
