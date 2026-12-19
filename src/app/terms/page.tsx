import type { Metadata } from "next";
import Link from "next/link";
import { BookOpenIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "이용약관",
  description:
    "메디앙팡(MediEnfant) 이용약관 — 참고용 건강 정보 성격, 응급 상황 시 119·129·의료기관 방문, 외부 링크 책임 한계, 서비스 변경·중단 안내를 확인하세요.",
  alternates: { canonical: "/terms" },
};

const EFFECTIVE_DATE = "2026년 12월 19일";

function Article({
  id,
  no,
  title,
  children,
}: {
  id: string;
  no: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="rounded-3xl border border-mint-200 bg-white p-5 shadow-sm shadow-ink-700/5 sm:p-6"
    >
      <h2
        id={`${id}-title`}
        className="text-lg font-extrabold tracking-tight text-ink-900 sm:text-xl"
      >
        <span className="mr-1.5 text-mint-700">{no}</span>
        {title}
      </h2>
      <div className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-slate-700 sm:text-base">
        {children}
      </div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-mint-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500"
            aria-label="메디앙팡 홈으로 돌아가기"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-mint-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="" className="h-full w-full object-cover" />
            </span>
            <span className="text-base font-extrabold tracking-tight text-ink-900">
              메디앙팡 <span className="text-mint-600">MediEnfant</span>
            </span>
          </Link>
          <Link
            href="/"
            className="ml-auto inline-flex items-center rounded-xl border border-mint-300 bg-white px-3.5 py-2 text-sm font-bold text-ink-800 shadow-sm transition hover:border-mint-500 hover:bg-mint-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500"
          >
            홈으로 돌아가기
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:py-8">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-mint-100 px-3 py-1 text-sm font-bold text-ink-800 ring-1 ring-mint-300">
          <BookOpenIcon className="h-4 w-4 text-mint-600" />
          서비스 이용 안내
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
          이용약관
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-800 sm:text-base">
          환영합니다. 이 약관은 <strong className="font-extrabold text-ink-900">메디앙팡
          (MediEnfant)</strong>(이하 &ldquo;서비스&rdquo;)를 이용할 때 지켜야 할 기준과
          서비스의 성격을 안내합니다. 서비스를 이용하시면 아래 내용에 동의하신 것으로
          봅니다.
        </p>

        <div className="mt-5 space-y-4">
          <Article id="terms-purpose" no="제1조" title="목적">
            <p>
              이 약관은 메디앙팡이 제공하는 웹 서비스의 이용 조건과 절차, 이용자와 서비스의
              권리·의무 및 책임 사항을 정하는 것을 목적으로 합니다.
            </p>
          </Article>

          <Article id="terms-nature" no="제2조" title="서비스의 성격 (참고 정보)">
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  메디앙팡은 병명과 증상을 이해하기 쉽게 풀어 주고, 진료과·주변 병원·국내외
                  전문 자료를 찾아 주는{" "}
                  <strong className="font-bold text-ink-900">참고용 건강 정보 도구</strong>
                  입니다.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  <strong className="font-bold text-ink-900">
                    의료 진단·처방·치료를 대체하지 않습니다.
                  </strong>{" "}
                  AI가 생성한 해설과 사진 분석 결과는 정확하지 않거나 일부 빠져 있을 수
                  있으므로, 반드시 의사·약사 등 의료 전문가와 상담한 뒤 의사결정을 해 주세요.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  사진으로 찾기는 병명을 확정하는 검사가 아니라, 사진에서 관찰되는 소견을
                  바탕으로 후보를 제안하는 기능입니다.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  메디앙팡이 제공하는 식단·생활 관리 안내는 일반적인 참고 정보이며, 질환이나
                  개인의 상태에 따라 달라질 수 있습니다.
                </span>
              </li>
            </ul>
          </Article>

          <Article id="terms-emergency" no="제3조" title="응급 상황에서의 의무">
            <p className="rounded-2xl bg-amber-50 p-4 font-semibold leading-relaxed text-amber-950 ring-1 ring-amber-200">
              호흡곤란, 의식 저하, 심한 출혈, 고열·탈수, 갑자기 한쪽 귀가 안 들리는 증상 등
              응급이 의심되는 상황에서는 메디앙팡의 설명이나 응답을 기다리지 말고 즉시{" "}
              <strong className="font-extrabold">119</strong>에 연락하거나, 보건복지상담센터{" "}
              <strong className="font-extrabold">129</strong> 또는 가까운 응급실·의료기관을
              바로 방문해 주세요.
            </p>
          </Article>

          <Article id="terms-external" no="제4조" title="외부 링크와 제3자 콘텐츠의 책임 한계">
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  질병관리청 국가건강정보포털을 비롯한 국내외 전문 자료, 병원·의료진 검색,
                  Google 이미지 검색, EBS 〈명의〉 영상, 카카오맵 등은 추가 확인을 위한 외부
                  연결 링크입니다.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  외부 사이트의 내용·정확성·이용 가능 여부·개인정보 처리에 대해 메디앙팡은
                  책임지지 않으며, 각 사이트의 이용약관과 정책이 적용됩니다.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  이미지·영상 등 외부 콘텐츠의 저작권은 원작자에게 있습니다. 검색 결과를
                  사용할 때는 출처와 라이선스를 꼭 확인해 주세요.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  이미지 검색에는 실제 증상·외상 사진이 포함되어 자극적이거나 불편할 수 있는
                  내용이 나올 수 있습니다. 열람 전에 이를 확인해 주세요.
                </span>
              </li>
            </ul>
          </Article>

          <Article id="terms-duties" no="제5조" title="이용자의 의무">
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  사진 업로드 시 본인 또는 보호자(법정대리인)의 동의를 받은 사진만 올려
                  주세요. 만 14세 미만 아동의 사진은 보호자 확인 후, 얼굴·이름표 등 개인을
                  식별할 수 있는 정보를 가려서 올려 주세요.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  타인의 사진이나 개인정보를 동의 없이 올리는 행위, 서비스 운영을 방해하거나
                  비정상적으로 많은 요청을 보내는 행위는 하지 않습니다.
                </span>
              </li>
            </ul>
          </Article>

          <Article id="terms-changes" no="제6조" title="서비스의 변경·중단">
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  메디앙팡은 기능을 추가·변경하거나, 유지보수·장애·외부 API 정책 변경·호스팅
                  상황에 따라 서비스의 전부 또는 일부를 사전 고지 없이 변경하거나 일시
                  중단할 수 있습니다.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  서비스는 참고용 정보 도구로 무상 제공되며, 서비스 변경·중단으로 생긴 손해에
                  대해서는 고의 또는 중대한 과실이 없는 한 책임지지 않습니다.
                </span>
              </li>
            </ul>
          </Article>

          <Article id="terms-liability" no="제7조" title="면책 및 지식재산권">
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  천재지변, 네트워크 장애, 제3자 API(Google Gemini·카카오 등)의 장애 등
                  서비스가 통제할 수 없는 사유로 응답이 지연되거나 제공되지 않을 수 있습니다.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  메디앙팡의 화면·문구·디자인 등 서비스 자체에 대한 권리는 서비스 운영자에게
                  있으며, 외부 자료의 권리는 각 원저작자에게 있습니다.
                </span>
              </li>
            </ul>
          </Article>

          <Article id="terms-law" no="제8조" title="준거법 및 분쟁 해결">
            <p>
              이 약관은 대한민국 법률에 따라 해석됩니다. 서비스 이용과 관련하여 분쟁이
              생기면 이용자와 서비스는 성실하게 협의하여 해결하며, 협의가 어려운 경우
              대한민국의 관할 법원에 따릅니다.
            </p>
          </Article>

          <Article id="terms-addendum" no="부칙" title="시행일">
            <p className="text-sm font-semibold text-ink-800">
              이 약관은 {EFFECTIVE_DATE}부터 시행합니다.
            </p>
          </Article>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-ink-700 to-mint-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-ink-700/15 transition hover:from-ink-800 hover:to-mint-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2"
          >
            홈으로 돌아가기
          </Link>
          <Link
            href="/privacy"
            className="inline-flex items-center justify-center rounded-xl border border-mint-300 bg-white px-4 py-2.5 text-sm font-bold text-ink-800 shadow-sm transition hover:border-mint-500 hover:bg-mint-50 hover:text-ink-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2"
          >
            개인정보처리방침 보기
          </Link>
        </div>
      </main>
    </div>
  );
}
