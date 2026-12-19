import MediMapApp from "@/components/MediMapApp";
import { EXAMPLE_RESULT, POPULAR_QUERIES } from "@/lib/example-data";

/**
 * 첫 화면: 서버에서 예시 결과(돌발성 난청)를 바로 렌더링한다.
 * 검색은 클라이언트에서 /api/search 로 요청한다.
 */
export default function HomePage() {
  return (
    <MediMapApp
      initialResult={EXAMPLE_RESULT}
      popularQueries={[...POPULAR_QUERIES]}
    />
  );
}
