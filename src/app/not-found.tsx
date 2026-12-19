import type { Metadata } from "next";
import Link from "next/link";
import { HomeIcon, SearchIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "페이지를 찾을 수 없어요",
  description: "요청하신 페이지를 찾을 수 없습니다. 메디앙팡 홈에서 병명을 검색해 보세요.",
};

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-10 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-mint-600 shadow-sm ring-1 ring-mint-200">
        <SearchIcon className="h-8 w-8" />
      </span>
      <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.22em] text-mint-700">
        404 · PAGE NOT FOUND
      </p>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 text-balance sm:text-3xl">
        페이지를 찾을 수 없어요
      </h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-ink-800">
        주소가 바뀌었거나 삭제된 페이지예요. 아래 버튼으로 메디앙팡 홈으로 돌아가 병명을
        다시 검색해 보세요.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-ink-700 to-mint-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-ink-700/15 transition hover:from-ink-800 hover:to-mint-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2"
        >
          <HomeIcon className="h-4 w-4" />
          홈으로 돌아가기
        </Link>
      </div>
    </main>
  );
}
