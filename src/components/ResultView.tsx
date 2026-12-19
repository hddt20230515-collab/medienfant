import type { ReactNode } from "react";
import type { MediMapResult } from "@/lib/types";
import CopyButton from "./CopyButton";
import SpeakButton from "./SpeakButton";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckIcon,
  ExternalIcon,
  GlobeIcon,
  ImageIcon,
  ListChecksIcon,
  MessageIcon,
  ShieldIcon,
  SparklesIcon,
  AlertTriangleIcon,
} from "./icons";

const HERO_BUTTON =
  "bg-white/15 text-white ring-1 ring-inset ring-white/25 hover:bg-white/25 focus-visible:ring-white";

const STEP_BADGE =
  "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white";

function SectionHeading({
  icon,
  title,
  desc,
}: {
  icon: ReactNode;
  title: string;
  desc?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-teal-100">
        {icon}
      </span>
      <div className="min-w-0">
        <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
          {title}
        </h2>
        {desc ? (
          <p className="mt-1 text-[13px] leading-relaxed text-slate-500">{desc}</p>
        ) : null}
      </div>
    </div>
  );
}

export default function ResultView({ result }: { result: MediMapResult }) {
  const isExample = result.meta.origin === "example";
  const { abbreviation } = result;

  return (
    <article className="space-y-5 animate-fade-up" aria-label={`${result.koreanName} 검색 결과`}>
      {/* ── 1. 표준 영문 의학용어 & 약어 ─────────────────────────── */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-sky-600 via-teal-600 to-teal-500 text-white shadow-lg shadow-teal-900/10">
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 ring-1 ring-inset ring-white/25">
              <SparklesIcon className="h-3.5 w-3.5" />
              {isExample ? "예시 결과" : "AI 검색 결과"}
            </span>
            {result.meta.cached ? (
              <span className="rounded-full bg-white/15 px-2.5 py-1 ring-1 ring-inset ring-white/25">
                캐시에서 불러옴
              </span>
            ) : null}
            <span className="ml-auto font-medium text-sky-100/90">
              검색어 · {result.query}
            </span>
          </div>

          <p className="mt-4 text-sm font-semibold text-sky-100">
            {result.koreanName}
          </p>
          <h2 className="mt-1 text-[28px] font-extrabold leading-tight tracking-tight text-balance sm:text-4xl">
            {result.englishTerm}
          </h2>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            {abbreviation ? (
              <span className="rounded-lg bg-white/20 px-2.5 py-1 font-mono text-sm font-bold tracking-wide ring-1 ring-inset ring-white/25">
                {abbreviation}
              </span>
            ) : null}
            {result.abbreviationPronunciation ? (
              <span className="text-xs text-sky-100">
                약어 발음 [ {result.abbreviationPronunciation} ]
              </span>
            ) : null}
            {result.ipa ? (
              <span className="font-mono text-xs text-sky-100/90">{result.ipa}</span>
            ) : null}
          </div>

          {result.oneLiner ? (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/95 sm:text-[15px]">
              {result.oneLiner}
            </p>
          ) : null}

          <div className="mt-5 rounded-2xl bg-white/10 p-3.5 ring-1 ring-inset ring-white/15 sm:p-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
              <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[11px] font-bold text-sky-100">
                한국어 발음
              </span>
              <span className="text-base font-bold sm:text-lg">
                {result.pronunciation || "발음 정보 없음"}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <CopyButton
                text={result.englishTerm}
                label="영문 용어 복사"
                className={HERO_BUTTON}
              />
              {abbreviation ? (
                <CopyButton text={abbreviation} label="약어 복사" className={HERO_BUTTON} />
              ) : null}
              <CopyButton
                text={abbreviation ? `${result.englishTerm} (${abbreviation})` : result.englishTerm}
                label="용어+약어 복사"
                className={HERO_BUTTON}
              />
              <SpeakButton text={result.englishTerm} className={HERO_BUTTON} />
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. 이미지 · 의학 다이어그램 검색 ──────────────────────── */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeading
          icon={<ImageIcon className="h-5 w-5" />}
          title="이미지 · 의학 다이어그램 찾기"
          desc="이미지를 직접 퍼오지 않고 안전한 외부 검색으로 연결해요. 저작권·핫링크 문제 없이 자료를 찾아볼 수 있어요."
        />

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <a
            href={result.links.googleImages}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-teal-300 hover:bg-teal-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-sky-600 ring-1 ring-slate-200">
              <ImageIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1 text-sm font-extrabold text-slate-900 group-hover:text-teal-800">
                Google 이미지 검색
                <ExternalIcon className="h-3.5 w-3.5 text-slate-400" />
              </span>
              <span className="mt-1 block break-words text-xs leading-relaxed text-slate-500">
                검색어 · {result.links.googleImagesQuery}
              </span>
              <span className="mt-1 block text-[11px] text-slate-400">
                증상 사진·해부 그림·도표를 폭넓게 찾아볼 수 있어요.
              </span>
            </span>
          </a>

          <a
            href={result.links.wikimediaCommons}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-teal-300 hover:bg-teal-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-teal-600 ring-1 ring-slate-200">
              <GlobeIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1 text-sm font-extrabold text-slate-900 group-hover:text-teal-800">
                Wikimedia Commons
                <ExternalIcon className="h-3.5 w-3.5 text-slate-400" />
              </span>
              <span className="mt-1 block break-words text-xs leading-relaxed text-slate-500">
                검색어 · {result.links.wikimediaCommonsQuery}
              </span>
              <span className="mt-1 block text-[11px] text-slate-400">
                무료 라이선스 의학 다이어그램·해부 그림을 찾을 수 있어요.
              </span>
            </span>
          </a>
        </div>

        <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-400">
          <AlertTriangleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          이미지의 저작권은 원작자에게 있어요. 사용할 때는 검색 결과에서 출처와 라이선스를 꼭 확인하세요.
        </p>
      </section>

      {/* ── 3. 쉬운 한국어 3단 해설 ──────────────────────────────── */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeading
          icon={<BookOpenIcon className="h-5 w-5" />}
          title="쉬운 한국어 3단 해설"
          desc="① 쉬운 요약 → ② 의학용어 분해 → ③ 진료 전 체크포인트 순서로 읽어 보세요."
        />

        <div className="mt-5 space-y-4">
          {/* ① 한눈에 보는 쉬운 요약 */}
          <div className="rounded-2xl bg-sky-50/70 p-4 ring-1 ring-sky-100 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`${STEP_BADGE} bg-sky-600`}>1</span>
              <h3 className="text-base font-extrabold text-slate-900">
                한눈에 보는 쉬운 요약
              </h3>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-sky-700 ring-1 ring-sky-200">
                환자 · 보호자용
              </span>
            </div>

            {result.summary.body ? (
              <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-slate-700">
                {result.summary.body}
              </p>
            ) : null}

            {result.summary.points.length > 0 ? (
              <ul className="mt-4 grid gap-2">
                {result.summary.points.map((point, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2.5 rounded-xl bg-white/80 px-3 py-2.5 text-sm leading-relaxed text-slate-700 ring-1 ring-sky-100"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {/* ② 의학용어 쪼개서 보기 */}
          <div className="rounded-2xl bg-teal-50/60 p-4 ring-1 ring-teal-100 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`${STEP_BADGE} bg-teal-600`}>2</span>
              <h3 className="text-base font-extrabold text-slate-900">
                의학용어 쪼개서 보기
              </h3>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-teal-700 ring-1 ring-teal-200">
                어원 · 단어별 풀이
              </span>
            </div>

            {result.wordBreakdown.length > 0 ? (
              <ul className="mt-3 space-y-2.5">
                {result.wordBreakdown.map((part, index) => (
                  <li
                    key={index}
                    className="rounded-xl bg-white p-3.5 ring-1 ring-teal-100"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span className="break-all font-mono text-[15px] font-bold text-teal-700">
                        {part.term}
                      </span>
                      <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-teal-400" />
                      <span className="text-sm font-bold text-slate-800">
                        {part.meaning}
                      </span>
                    </div>
                    {part.note ? (
                      <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                        {part.note}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-500">단어 풀이 정보가 없어요.</p>
            )}
          </div>

          {/* ③ 병원 진료 전 핵심 체크포인트 */}
          <div className="rounded-2xl bg-indigo-50/60 p-4 ring-1 ring-indigo-100 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`${STEP_BADGE} bg-indigo-600`}>3</span>
              <h3 className="text-base font-extrabold text-slate-900">
                병원 진료 전 핵심 체크포인트
              </h3>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200">
                <ListChecksIcon className="mr-0.5 inline h-3 w-3" />
                질문 리스트 포함
              </span>
            </div>

            {result.checklist.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {result.checklist.map((item, index) => (
                  <li key={index} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-indigo-600 text-white">
                      <CheckIcon className="h-3.5 w-3.5" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {result.questions.length > 0 ? (
              <div className="mt-5">
                <h4 className="flex items-center gap-1.5 text-sm font-extrabold text-indigo-900">
                  <MessageIcon className="h-4 w-4" />
                  의사에게 물어볼 질문 리스트
                </h4>
                <ol className="mt-2.5 space-y-2">
                  {result.questions.map((question, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 rounded-xl bg-white p-3 ring-1 ring-indigo-100"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-extrabold text-white">
                        {index + 1}
                      </span>
                      <span className="text-sm leading-relaxed text-slate-700">
                        {question}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* ── 4. 믿을 수 있는 영문 의료 사이트 ─────────────────────── */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeading
          icon={<ShieldIcon className="h-5 w-5" />}
          title="믿을 수 있는 영문 의료 사이트"
          desc="공신력 있는 기관의 원문을 확인하고, 필요하면 '구글 번역으로 보기'로 한국어 번역 페이지를 바로 열어 보세요."
        />

        <div className="mt-4 grid gap-3">
          {result.sources.map((source) => (
            <div
              key={source.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <h3 className="text-base font-extrabold text-slate-900">
                  {source.name}
                </h3>
                <span className="text-xs font-bold text-teal-700">{source.nameKo}</span>
                <span className="w-full text-[11px] text-slate-500 sm:ml-auto sm:w-auto">
                  {source.org}
                </span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-slate-700">{source.tip}</p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-teal-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"
                >
                  <ExternalIcon className="h-3.5 w-3.5" />
                  {source.isSearchFallback ? "사이트에서 찾기" : "원문 보기"}
                </a>

                {source.translateUrl ? (
                  <a
                    href={source.translateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-white px-3.5 py-2 text-xs font-bold text-teal-800 shadow-sm transition hover:border-teal-300 hover:bg-teal-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2"
                  >
                    <GlobeIcon className="h-3.5 w-3.5" />
                    구글 번역으로 보기
                  </a>
                ) : null}

                {!source.isSearchFallback ? (
                  <a
                    href={source.searchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-1 py-1 text-[11px] font-semibold text-slate-500 underline decoration-slate-300 underline-offset-2 transition hover:text-teal-700"
                  >
                    이 사이트에서 더 찾기
                    <ExternalIcon className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
