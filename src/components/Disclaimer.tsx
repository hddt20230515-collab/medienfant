import { DISCLAIMER_TEXT } from "@/lib/types";
import { AlertTriangleIcon } from "./icons";

interface DisclaimerProps {
  /** 결과 데이터의 면책 문구 (없으면 기본 문구 사용) */
  text?: string;
}

/** 화면 하단에 항상 표시되는 의학적 면책 안내 */
export default function Disclaimer({ text }: DisclaimerProps) {
  return (
    <footer className="mt-4 border-t border-slate-200 bg-white/70">
      <div className="mx-auto max-w-3xl px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6">
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300/80 bg-amber-50 p-4 text-amber-950">
          <AlertTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="text-[13px] leading-relaxed">
            <p className="font-extrabold">꼭 읽어 주세요 · 의학적 면책 안내</p>
            <p className="mt-1">{text || DISCLAIMER_TEXT}</p>
          </div>
        </div>
        <p className="mt-4 text-center text-[11px] leading-relaxed text-slate-400">
          메디앙팡 MediEnfant · 참고용 건강 정보 도구
          <br className="sm:hidden" />{" "}
          <span className="hidden sm:inline">· </span>
          정보 출처: Google Gemini · Wikimedia Commons · 카카오맵 · MedlinePlus · NIH/NIDCD · Mayo
          Clinic · Cleveland Clinic · MSD Manuals
        </p>
      </div>
    </footer>
  );
}
