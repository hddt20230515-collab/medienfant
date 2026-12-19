import type { Metadata } from "next";
import Link from "next/link";
import { ShieldIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description:
    "메디앙팡(MediEnfant)이 검색어·업로드 사진·위치 좌표를 어떻게 처리하는지, Google Gemini·카카오 등 외부 서비스로의 전송과 만 14세 미만 아동 정보 보호 기준을 안내합니다.",
  alternates: { canonical: "/privacy" },
};

const ISSUES_URL = "https://github.com/hddt20230515-collab/medienfant/issues";
const EFFECTIVE_DATE = "2026년 12월 19일";

function Section({
  id,
  title,
  children,
}: {
  id: string;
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
        {title}
      </h2>
      <div className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-slate-700 sm:text-base">
        {children}
      </div>
    </section>
  );
}

function Item({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-mint-50/70 p-4 ring-1 ring-mint-200">
      <p className="font-bold text-ink-900">{title}</p>
      <p className="mt-1">{children}</p>
    </div>
  );
}

export default function PrivacyPage() {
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
          <ShieldIcon className="h-4 w-4 text-mint-600" />
          개인정보 보호 안내
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
          개인정보처리방침
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-800 sm:text-base">
          <strong className="font-extrabold text-ink-900">메디앙팡 (MediEnfant)</strong>
          은 우리 가족의 증상·병명을 쉬운 말로 풀어 주고 주변 병원·명의 정보를 함께
          안내하는 참고용 건강 정보 도구입니다. 회원가입과 로그인이 없으며, 서비스가
          다루는 정보와 그 처리 방법을 아래와 같이 알려 드립니다.
        </p>

        <div className="mt-5 space-y-4">
          <Section id="privacy-items" title="1. 처리하는 정보, 목적 및 보유 기간">
            <Item title="① 검색어 (병명·증상 입력값)">
              병명 해설과 주변 병원·명의 안내를 제공하기 위해 사용합니다. 검색 결과는
              서버 메모리 캐시에만 최대 6시간·최대 200건까지 일시 보관되어 같은 검색을
              빠르게 다시 보여 주는 데 쓰이고, 캐시에서 빠지거나 서버가 재시작되면 바로
              삭제됩니다. 디스크나 회원 데이터베이스에 장기 저장하지 않습니다.
            </Item>
            <Item title="② 업로드 사진 (사진으로 찾기)">
              사진에서 병명 후보를 찾아 주는 사진 분석에만 사용합니다. 사진은 올리는
              기기의 브라우저에서 먼저 긴 변 1024px 이하로 줄이고 EXIF(GPS 위치·촬영
              정보 등)를 제거한 뒤 전송되며, 원본 파일은 전송되지 않습니다. 서버에
              사진을 저장하지 않고 분석이 끝나면 즉시 폐기합니다.
            </Item>
            <Item title="③ 현재 위치 좌표 (내 주변 병원 검색)">
              사용자가 기기의 위치 권한을 허용한 경우에만 현재 좌표를 읽어 가까운 병원을
              찾는 데 일시적으로 사용합니다. 서버에 저장하지 않으며, 위치 권한을 허용하지
              않아도 지역명을 입력해 병원을 찾을 수 있습니다.
            </Item>
            <Item title="④ 쿠키·광고 추적">
              쿠키, 광고·행태 정보 수집 도구, 자체 방문 분석 도구를 사용하지 않습니다.
              브라우저 저장소에 이용 기록을 남기지 않습니다(쿠키·광고 추적 0건).
            </Item>
            <Item title="⑤ 접속 로그 (호스팅 기본 기록)">
              서비스는 Vercel Inc.의 호스팅을 이용하며, 호스팅 사업자의 기본 접속 로그
              (IP 주소, 접속 시각, 브라우저·기기 정보, 요청 경로 등)가 서비스 운영·보안·
              장애 대응 목적으로 자동 기록될 수 있습니다. 보유 기간은 Vercel의 정책을
              따릅니다.
            </Item>
          </Section>

          <Section id="privacy-transfer" title="2. 국외 이전 및 외부 서비스 이용">
            <p>
              메디앙팡은 AI 분석과 병원·근거 자료 조회를 위해 아래 외부 서비스에 필요한
              정보만 일시 전송합니다. 전송은 해당 기능을 이용할 때만 일어나며, 전송 구간은
              HTTPS로 암호화됩니다.
            </p>
            <div className="overflow-x-auto">
              <table className="mt-2 w-full min-w-[520px] border-collapse text-left text-sm sm:text-[15px]">
                <thead>
                  <tr className="border-b border-mint-200 text-ink-900">
                    <th scope="col" className="py-2 pr-3 font-extrabold">
                      받는 곳
                    </th>
                    <th scope="col" className="py-2 pr-3 font-extrabold">
                      이전 국가
                    </th>
                    <th scope="col" className="py-2 pr-3 font-extrabold">
                      이전 항목
                    </th>
                    <th scope="col" className="py-2 font-extrabold">
                      목적
                    </th>
                  </tr>
                </thead>
                <tbody className="align-top">
                  <tr className="border-b border-mint-100">
                    <td className="py-2.5 pr-3 font-bold text-ink-900">
                      Google LLC (Google Gemini API)
                    </td>
                    <td className="py-2.5 pr-3">미국</td>
                    <td className="py-2.5 pr-3">검색어, 업로드 사진(EXIF 제거본)</td>
                    <td className="py-2.5">
                      AI 기반 질환 해설·사진 병명 후보 분석
                    </td>
                  </tr>
                  <tr className="border-b border-mint-100">
                    <td className="py-2.5 pr-3 font-bold text-ink-900">
                      Google LLC (YouTube 검색)
                    </td>
                    <td className="py-2.5 pr-3">미국</td>
                    <td className="py-2.5 pr-3">검색어</td>
                    <td className="py-2.5">
                      EBS 〈명의〉 공식 영상 확인을 위한 검색
                    </td>
                  </tr>
                  <tr className="border-b border-mint-100">
                    <td className="py-2.5 pr-3 font-bold text-ink-900">
                      카카오 (Kakao Local·Kakao 웹 검색 API)
                    </td>
                    <td className="py-2.5 pr-3">대한민국</td>
                    <td className="py-2.5 pr-3">현재 위치 좌표, 검색어</td>
                    <td className="py-2.5">
                      주변 병원 검색, 병원·의료진 웹 근거 조회
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-bold text-ink-900">
                      Vercel Inc.
                    </td>
                    <td className="py-2.5 pr-3">미국</td>
                    <td className="py-2.5 pr-3">접속 로그(IP 주소, 접속 시각 등)</td>
                    <td className="py-2.5">웹 호스팅 및 서비스 운영</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2">
              Google LLC와 Vercel Inc.가 받은 정보의 보관 기간은 각 사의 개인정보 처리
              정책과 API 약관에 따르며, 메디앙팡은 자체 서버에 이를 보관하지 않습니다.
            </p>
            <p className="rounded-2xl bg-amber-50 p-3.5 text-sm font-semibold leading-relaxed text-amber-950 ring-1 ring-amber-200">
              국외 이전을 원하지 않으시면 검색이나 사진 업로드 기능을 이용하지 않으시면
              됩니다. 기기의 위치 권한은 언제든지 설정에서 끌 수 있습니다. 다만 이 경우
              해당 기능은 이용할 수 없습니다.
            </p>
          </Section>

          <Section id="privacy-children" title="3. 만 14세 미만 아동의 개인정보 보호">
            <p>
              메디앙팡은 아이부터 어른까지 이용할 수 있지만, 만 14세 미만 아동의 사진에는
              개인을 식별할 수 있는 정보가 담길 수 있어 다음과 같이 보호하고 있습니다.
            </p>
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  <strong className="font-bold text-ink-900">
                    만 14세 미만 아동 사진은 보호자 확인 후, 얼굴·이름표가 보이지 않게 올려
                    주세요.
                  </strong>{" "}
                  보호자(법정대리인)의 동의와 확인을 받은 뒤에만 올려 주세요.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  얼굴, 이름표, 병원 팔찌, 처방전·문서 등 아동을 식별할 수 있는 정보는
                  가린 뒤 촬영·업로드해 주세요.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  아동의 사진 역시 분석 목적으로만 일시 전송되고 서버에 저장되지 않습니다.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  보호자는 만 14세 미만 아동의 개인정보 처리 동의를 거부할 수 있으며, 이
                  경우 사진으로 찾기 기능만 이용할 수 없습니다. 병명 검색·주변 병원 찾기는
                  그대로 이용할 수 있습니다.
                </span>
              </li>
            </ul>
          </Section>

          <Section id="privacy-security" title="4. 정보의 파기 및 안전성 확보">
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  사진과 위치 좌표는 서버에 저장하지 않으며, 검색어 캐시는 보관 시간(최대
                  6시간)이 지나거나 서버가 재시작·배포되면 자동으로 삭제됩니다.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                <span>
                  모든 통신 구간은 HTTPS로 암호화하고, 외부 서비스 접속에 필요한 키는 서버
                  환경변수로만 관리합니다.
                </span>
              </li>
            </ul>
          </Section>

          <Section id="privacy-rights" title="5. 이용자의 권리와 문의 방법">
            <p>
              이용자는 언제든지 검색·사진 업로드·위치 권한 이용을 중단할 수 있으며, 자신의
              정보 처리에 대해 문의하거나 삭제를 요청할 수 있습니다. 만 14세 미만 아동의
              보호자도 같은 권리를 가집니다.
            </p>
            <p>
              운영 문의:{" "}
              <a
                href={ISSUES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-ink-700 underline decoration-mint-500 underline-offset-2 hover:text-ink-900"
              >
                GitHub 저장소 이슈
              </a>
              로 남겨 주세요. 공식 문의 이메일 주소는 추후 이 페이지에 안내할 예정입니다.
            </p>
          </Section>

          <Section id="privacy-changes" title="6. 방침의 변경 및 공지">
            <p>
              이 방침의 내용이 바뀌면 메디앙팡이 제공하는 이 페이지에서 즉시 공지합니다.
              중요한 변경이 있을 때에는 서비스 화면에서도 함께 안내합니다.
            </p>
            <p className="text-sm font-semibold text-ink-800">
              시행일: {EFFECTIVE_DATE}
            </p>
          </Section>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-ink-700 to-mint-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-ink-700/15 transition hover:from-ink-800 hover:to-mint-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2"
          >
            홈으로 돌아가기
          </Link>
          <Link
            href="/terms"
            className="inline-flex items-center justify-center rounded-xl border border-mint-300 bg-white px-4 py-2.5 text-sm font-bold text-ink-800 shadow-sm transition hover:border-mint-500 hover:bg-mint-50 hover:text-ink-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2"
          >
            이용약관 보기
          </Link>
        </div>
      </main>
    </div>
  );
}
