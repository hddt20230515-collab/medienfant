import MediMapApp from "@/components/MediMapApp";
import { EXAMPLE_RESULT } from "@/lib/example-data";
import { getSeasonalRecommendedQueries } from "@/lib/seasonal-queries";

// 계절별 추천 병명은 요청 시점의 Asia/Seoul 월을 기준으로 정해진다.
export const dynamic = "force-dynamic";

/**
 * 첫 화면: 서버에서 예시 결과(돌발성 난청)를 바로 렌더링한다.
 * 검색은 클라이언트에서 /api/search 로 요청한다.
 */
export default function HomePage() {
  const seasonal = getSeasonalRecommendedQueries();

  return (
    <MediMapApp
      initialResult={EXAMPLE_RESULT}
      popularQueries={seasonal.queries}
      recommendedLabel={seasonal.label}
    />
  );
}
