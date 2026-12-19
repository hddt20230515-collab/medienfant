/** 검색 중 보여 주는 로딩 스켈레톤 */
export default function ResultSkeleton({ query }: { query: string }) {
  return (
    <div className="space-y-5" aria-busy="true">
      <p className="text-center text-base font-medium text-ink-800">
        <span className="font-bold text-mint-600">&apos;{query}&apos;</span> 정보를
        찾고 있어요…
      </p>

      <div className="h-52 animate-pulse rounded-3xl bg-gradient-to-br from-mint-100 via-mint-50 to-mint-100" />

      <div className="rounded-3xl border border-mint-200 bg-white p-5 shadow-sm shadow-ink-700/5">
        <div className="h-5 w-2/3 animate-pulse rounded-lg bg-mint-100" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="h-24 animate-pulse rounded-2xl bg-mint-50" />
          <div className="h-24 animate-pulse rounded-2xl bg-mint-50" />
        </div>
      </div>

      <div className="rounded-3xl border border-mint-200 bg-white p-5 shadow-sm shadow-ink-700/5">
        <div className="h-5 w-1/2 animate-pulse rounded-lg bg-mint-100" />
        <div className="mt-4 space-y-2.5">
          <div className="h-4 w-full animate-pulse rounded bg-mint-50" />
          <div className="h-4 w-11/12 animate-pulse rounded bg-mint-50" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-mint-50" />
          <div className="mt-4 h-32 animate-pulse rounded-2xl bg-mint-100" />
          <div className="h-32 animate-pulse rounded-2xl bg-mint-50" />
        </div>
      </div>
    </div>
  );
}
