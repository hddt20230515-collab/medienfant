import MediMapApp from "@/components/MediMapApp";
import { EXAMPLE_RESULT } from "@/lib/example-data";
import { getSeasonalRecommendedQueries } from "@/lib/seasonal-queries";

// 계절별 추천 병명은 요청 시점의 Asia/Seoul 월을 기준으로 정해진다.
export const dynamic = "force-dynamic";

const MAX_INITIAL_QUERY_LENGTH = 60;

/**
 * 첫 화면: 서버에서 예시 결과(돌발성 난청)를 바로 렌더링한다.
 * 검색은 클라이언트에서 /api/search 로 요청한다.
 * 공유 링크(/?q=병명)로 들어오면 initialQuery 를 넘겨 마운트 시 자동 검색한다.
 */
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const seasonal = getSeasonalRecommendedQueries();
  const params = await searchParams;
  const rawQ = Array.isArray(params?.q) ? params.q[0] : params?.q;
  const initialQuery =
    typeof rawQ === "string"
      ? [...rawQ.replace(/\s+/g, " ").trim()].slice(0, MAX_INITIAL_QUERY_LENGTH).join("")
      : "";

  return (
    <MediMapApp
      initialResult={EXAMPLE_RESULT}
      popularQueries={seasonal.queries}
      recommendedLabel={seasonal.label}
      initialQuery={initialQuery}
    />
  );
}
