import Link from "next/link";
import { DISCLAIMER_TEXT } from "@/lib/types";
import { AlertTriangleIcon } from "./icons";

interface DisclaimerProps {
  /** 결과 데이터의 면책 문구 (없으면 기본 문구 사용) */
  text?: string;
}

/** 화면 하단에 항상 표시되는 의학적 면책 안내 (1줄 요약 + 전문 접기) */
export default function Disclaimer({ text }: DisclaimerProps) {
  return (
    <footer className="mt-4 border-t border-mint-200 bg-white/70">
      <div className="mx-auto max-w-3xl px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-4">
        <div className="rounded-xl border border-amber-300/80 bg-amber-50 px-3.5 py-2.5 text-amber-950">
          <div className="flex items-center gap-2 text-sm font-extrabold leading-snug">
            <AlertTriangleIcon className="h-4 w-4 shrink-0 text-amber-600" />
            <p className="min-w-0">참고용 건강 정보 · 의학적 진단·치료 대체 아님 · 응급 시 119</p>
          </div>
          <details className="group mt-1">
            <summary className="ml-6 inline-flex cursor-pointer list-none items-center gap-1 text-[13px] font-semibold text-amber-900 underline decoration-amber-400 underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">면책 안내 전문 보기</span>
              <span className="hidden group-open:inline">면책 안내 접기</span>
            </summary>
            <div className="mt-1.5 ml-6 text-[13px] font-medium leading-relaxed text-amber-950">
              <p>{text || DISCLAIMER_TEXT}</p>
              <p className="mt-1">
                본문의 쉬운 해설·식단 안내는 AI 참고 정보이며, 하단 국내외 전문 자료는 추가 확인을
                위한 외부 연결 링크입니다.
              </p>
            </div>
          </details>
        </div>
        <p className="mt-3 text-center text-xs leading-relaxed text-slate-700">
          메디앙팡 MediEnfant · 정보 출처: Google Gemini · 카카오맵 · 질병관리청 국가건강정보포털 ·
          MedlinePlus · NIH (NLM·NIDCD·NIDDK·NINDS·NEI) · PubMed · Mayo Clinic · Cleveland Clinic ·
          Johns Hopkins Medicine · AAP·AAO·AAD·AAOS·ACG·AAN·AAAAI·ACOG · FDA · CDC
        </p>
        <nav
          aria-label="약관 및 개인정보 안내"
          className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm font-bold text-ink-800"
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
