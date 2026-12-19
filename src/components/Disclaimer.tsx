import Link from "next/link";
import { DISCLAIMER_TEXT } from "@/lib/types";
import { AlertTriangleIcon } from "./icons";

interface DisclaimerProps {
  /** 결과 데이터의 면책 문구 (없으면 기본 문구 사용) */
  text?: string;
}

/** 화면 하단에 항상 표시되는 의학적 면책 안내 */
export default function Disclaimer({ text }: DisclaimerProps) {
  return (
    <footer className="mt-4 border-t border-mint-200 bg-white/70">
      <div className="mx-auto max-w-3xl px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6">
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300/80 bg-amber-50 p-4 text-amber-950">
          <AlertTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="text-[15px] leading-relaxed sm:text-base">
            <p className="text-base font-extrabold">꼭 읽어 주세요 · 의학적 면책 안내</p>
            <p className="mt-1">{text || DISCLAIMER_TEXT}</p>
            <p className="mt-2 rounded-xl bg-amber-100/80 px-3 py-2 text-sm font-semibold leading-relaxed text-amber-950">
              본문의 쉬운 해설·식단 안내는 AI 참고 정보이며, 하단 국내외 전문 자료는 추가 확인을 위한 외부 연결 링크입니다.
            </p>
          </div>
        </div>
        <p className="mt-4 text-center text-sm leading-relaxed text-slate-700">
          메디앙팡 MediEnfant · 참고용 건강 정보 도구
          <br className="sm:hidden" />{" "}
          <span className="hidden sm:inline">· </span>
          정보 출처: Google Gemini · 카카오맵 · 질병관리청 국가건강정보포털 · MedlinePlus ·
          NIH (NLM·NIDCD·NIDDK·NINDS·NEI) · PubMed · Mayo Clinic · Cleveland Clinic · Johns
          Hopkins Medicine · AAP·AAO·AAD·AAOS·ACG·AAN·AAAAI·ACOG · FDA · CDC
        </p>
        <nav
          aria-label="약관 및 개인정보 안내"
          className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm font-bold text-ink-800"
        >
          <Link
            href="/privacy"
            className="rounded px-1 py-1 underline decoration-mint-500 underline-offset-2 transition hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500"
          >
            개인정보처리방침
          </Link>
          <span aria-hidden="true" className="text-slate-400">
            ·
          </span>
          <Link
            href="/terms"
            className="rounded px-1 py-1 underline decoration-mint-500 underline-offset-2 transition hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500"
          >
            이용약관
          </Link>
        </nav>
      </div>
    </footer>
  );
}
