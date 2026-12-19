"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangleIcon, HomeIcon, RefreshIcon } from "@/components/icons";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[medienfant] 페이지 오류:", error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-10 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 shadow-sm ring-1 ring-amber-200">
        <AlertTriangleIcon className="h-8 w-8" />
      </span>
      <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.22em] text-amber-700">
        ERROR · 문제가 생겼어요
      </p>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 text-balance sm:text-3xl">
        잠시 문제가 생겼어요
      </h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-ink-800">
        페이지를 불러오는 중 예상치 못한 오류가 발생했어요. 잠시 후 다시 시도해 주세요.
        문제가 계속되면 홈으로 돌아가 다시 검색해 주세요.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-ink-700 to-mint-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-ink-700/15 transition hover:from-ink-800 hover:to-mint-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2"
        >
          <RefreshIcon className="h-4 w-4" />
          다시 시도
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-mint-300 bg-white px-4 py-2.5 text-sm font-bold text-ink-800 shadow-sm transition hover:border-mint-500 hover:bg-mint-50 hover:text-ink-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2"
        >
          <HomeIcon className="h-4 w-4" />
          홈으로 돌아가기
        </Link>
      </div>
    </main>
  );
}
