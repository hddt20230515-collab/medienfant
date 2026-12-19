import type { ReactNode } from "react";
import {
  buildEbsMyeongUiDoctorUrl,
  buildEbsMyeongUiUrl,
  buildGoogleSearchUrl,
  buildNaverSearchUrl,
} from "@/lib/links";
import {
  TOP_DOCTORS_DISCLAIMER,
  type MediMapResult,
} from "@/lib/types";
import CopyButton from "./CopyButton";
import HospitalFinder from "./HospitalFinder";
import SpeakButton from "./SpeakButton";
import {
  BookOpenIcon,
  CheckIcon,
  ExternalIcon,
  GlobeIcon,
  HospitalIcon,
  ImageIcon,
  ListChecksIcon,
  LocationIcon,
  MessageIcon,
  ShieldIcon,
  SparklesIcon,
  YouTubeIcon,
  AlertTriangleIcon,
} from "./icons";

const HERO_BUTTON =
  "bg-white/15 text-white ring-1 ring-inset ring-white/25 hover:bg-white/25 focus-visible:ring-white";

const STEP_BADGE =
  "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white";

const CARD =
  "rounded-3xl border border-mint-200 bg-white p-5 shadow-sm shadow-ink-700/5 sm:p-6";

const PRIMARY_LINK =
  "inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-ink-700 to-mint-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-ink-700/15 transition hover:from-ink-800 hover:to-mint-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2";

const SMALL_LINK =
  "inline-flex items-center gap-1 rounded-xl border border-mint-300 bg-white px-3.5 py-2 text-sm font-bold text-ink-800 shadow-sm transition hover:border-mint-500 hover:bg-mint-50 hover:text-ink-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2";

/** 유튜브 검색용 작은 버튼 — 민트 테두리는 유지하고 유튜브 색을 은은하게 입힌다 */
const YOUTUBE_SMALL_LINK =
  "inline-flex items-center gap-1 rounded-xl border border-mint-300 bg-white px-3.5 py-2 text-sm font-bold text-ink-800 shadow-sm transition hover:border-red-300 hover:bg-red-50 hover:text-ink-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2";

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
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-mint-50 text-ink-700 ring-1 ring-mint-200">
        {icon}
      </span>
      <div className="min-w-0">
        <h2 className="text-xl font-bold tracking-tight text-ink-900">
          {title}
        </h2>
        {desc ? (
          <p className="mt-1 text-[15px] leading-relaxed text-ink-800">{desc}</p>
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
      {/* ── 1. 쉬운 한국어 해설 (① 쉬운 요약 + ② 진료 전 체크포인트·질문) ── */}
      <section
        className="overflow-hidden rounded-3xl border border-mint-200 bg-white shadow-sm shadow-ink-700/5"
        aria-label="쉬운 한국어 해설"
      >
        <div className="border-b border-mint-100 bg-gradient-to-r from-mint-100 via-mint-50 to-white px-5 py-4 sm:px-6">
          <SectionHeading
            icon={<BookOpenIcon className="h-5 w-5" />}
            title="쉬운 한국어 해설"
            desc="① 한눈에 보는 쉬운 요약 → ② 진료 전 핵심 체크포인트 & 의사에게 물어볼 질문 리스트 순서로 읽어 보세요."
          />

          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm font-bold">
            <span className="inline-flex items-center gap-1 rounded-full bg-mint-500 px-2.5 py-1 text-white shadow-sm shadow-mint-500/20">
              <SparklesIcon className="h-3.5 w-3.5" />
              {isExample ? "예시 결과" : "AI 검색 결과"}
            </span>
            {result.meta.cached ? (
              <span className="rounded-full bg-white px-2.5 py-1 text-ink-700 ring-1 ring-inset ring-mint-200">
                캐시에서 불러옴
              </span>
            ) : null}
            <span className="ml-auto font-semibold text-ink-800">
              검색어 · {result.query}
            </span>
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          {/* ① 한눈에 보는 쉬운 요약 */}
          <div className="rounded-2xl bg-gradient-to-br from-mint-50 to-mint-100 p-4 ring-1 ring-mint-200 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`${STEP_BADGE} bg-ink-700`}>1</span>
              <h3 className="text-lg font-extrabold text-ink-900">
                한눈에 보는 쉬운 요약
              </h3>
              <span className="rounded-full bg-white px-2.5 py-1 text-sm font-bold text-ink-800 ring-1 ring-mint-300">
                {result.koreanName} · 환자·보호자용
              </span>
            </div>

            {result.summary.body ? (
              <p className="mt-3 whitespace-pre-line text-base leading-8 text-slate-700">
                {result.summary.body}
              </p>
            ) : null}

            {result.summary.points.length > 0 ? (
              <ul className="mt-4 grid gap-2">
                {result.summary.points.map((point, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2.5 rounded-xl bg-white/90 px-3.5 py-3 text-base leading-relaxed text-slate-700 ring-1 ring-mint-200"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {/* ② 진료 전 핵심 체크포인트 & 의사에게 물어볼 질문 리스트 */}
          <div className="rounded-2xl bg-white p-4 ring-1 ring-mint-200 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`${STEP_BADGE} bg-ink-700`}>2</span>
              <h3 className="text-lg font-extrabold text-ink-900">
                진료 전 핵심 체크포인트 &amp; 의사에게 물어볼 질문 리스트
              </h3>
              <span className="rounded-full bg-mint-50 px-2.5 py-1 text-sm font-bold text-ink-800 ring-1 ring-mint-300">
                <ListChecksIcon className="mr-0.5 inline h-3 w-3" />
                질문 리스트 포함
              </span>
            </div>

            {result.checklist.length > 0 ? (
              <div className="mt-3">
                <h4 className="flex items-center gap-1.5 text-base font-extrabold text-ink-900">
                  <CheckIcon className="h-4 w-4 text-mint-600" />
                  진료 전 핵심 체크포인트
                </h4>
                <ul className="mt-2 space-y-2">
                  {result.checklist.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 text-base leading-relaxed text-slate-700"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-mint-500 text-white">
                        <CheckIcon className="h-3.5 w-3.5" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {result.questions.length > 0 ? (
              <div className="mt-5">
                <h4 className="flex items-center gap-1.5 text-base font-extrabold text-ink-900">
                  <MessageIcon className="h-4 w-4 text-ink-700" />
                  의사에게 물어볼 질문 리스트
                </h4>
                <ol className="mt-2.5 space-y-2">
                  {result.questions.map((question, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 rounded-xl bg-mint-50 p-3 ring-1 ring-mint-200"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink-700 text-sm font-extrabold text-white">
                        {index + 1}
                      </span>
                      <span className="text-base leading-relaxed text-slate-700">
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

      {/* ── 2. 진료받을 곳 (추천 진료과 + 내 주변 병원 찾기) ─────────── */}
      <section className={CARD}>
        <SectionHeading
          icon={<LocationIcon className="h-5 w-5" />}
          title="진료받을 곳"
          desc="이 병명은 아래 진료과에서 진료받는 것이 일반적이에요. 내 주변 병원을 바로 찾아볼 수 있어요."
        />

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-ink-800">추천 진료과</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-ink-700 to-mint-600 px-3 py-1.5 text-sm font-extrabold text-white shadow-sm shadow-ink-700/15">
            <HospitalIcon className="h-4 w-4" />
            {result.recommendedDepartment}
          </span>
        </div>

        <HospitalFinder
          department={result.recommendedDepartment}
          koreanName={result.koreanName}
          links={result.departmentLinks}
        />
      </section>

      {/* ── 3. 국내 주요 의료진 Top 5 : '명의' ─────────────────────── */}
      <section className={CARD}>
        <SectionHeading
          icon={<HospitalIcon className="h-5 w-5" />}
          title={"국내 주요 의료진 Top 5 : '명의'"}
          desc="이 분야 진료를 활발히 하는 국내 대학병원·대형병원 의료진을 참고용으로 정리했어요."
        />

        {/* EBS 〈명의〉 유튜브 영상 바로가기 (섹션 상단 강조 버튼) */}
        <a
          href={buildEbsMyeongUiUrl(result.koreanName)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`EBS 명의 ${result.koreanName} 유튜브 영상 보기`}
          className="group mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-mint-300 bg-gradient-to-r from-mint-50 via-mint-50/70 to-white p-4 shadow-sm shadow-ink-700/5 transition hover:border-mint-400 hover:shadow-md sm:flex-nowrap sm:gap-4"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white ring-1 ring-red-200">
            <YouTubeIcon className="h-7 w-7 text-red-600" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-base font-extrabold text-ink-900 group-hover:text-ink-700 sm:text-lg">
              EBS 〈명의〉 &lsquo;{result.koreanName}&rsquo; 유튜브 영상 보기
              <ExternalIcon className="h-4 w-4 text-ink-700/70" />
            </span>
            <span className="mt-1 block text-sm leading-relaxed text-slate-700">
              EBS 〈명의〉가 이 병명을 다룬 방송 영상을 유튜브에서 찾아볼 수 있어요.
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-red-600/25 transition group-hover:bg-red-700">
            <YouTubeIcon className="h-4 w-4" />
            유튜브에서 보기
          </span>
        </a>

        {result.topDoctors.length > 0 ? (
          <ol className="mt-4 space-y-3">
            {result.topDoctors.map((doctor, index) => {
              const searchQuery = `${doctor.hospital} ${doctor.name}`.trim();
              return (
                <li
                  key={`${doctor.name}-${doctor.hospital}-${index}`}
                  className="rounded-2xl border border-mint-200 bg-mint-50/60 p-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-ink-700 to-mint-600 text-sm font-extrabold text-white shadow-sm">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <h3 className="text-lg font-extrabold text-ink-900">{doctor.name}</h3>
                        <span className="text-sm font-bold text-ink-800">{doctor.hospital}</span>
                        {doctor.department ? (
                          <span className="rounded-full bg-white px-2.5 py-1 text-sm font-bold text-ink-800 ring-1 ring-mint-300">
                            {doctor.department}
                          </span>
                        ) : null}
                      </div>
                      {doctor.specialty ? (
                        <p className="mt-1 text-[15px] leading-relaxed text-slate-700">
                          <span className="font-bold text-ink-800">전문분야 · </span>
                          {doctor.specialty}
                        </p>
                      ) : null}
                      {doctor.reason ? (
                        <p className="mt-1 text-[15px] leading-relaxed text-slate-700">
                          {doctor.reason}
                        </p>
                      ) : null}
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <a
                          href={buildNaverSearchUrl(searchQuery)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${doctor.hospital} ${doctor.name} 네이버 검색`}
                          className={SMALL_LINK}
                        >
                          <GlobeIcon className="h-3.5 w-3.5 text-mint-600" />
                          네이버에서 검색
                        </a>
                        <a
                          href={buildGoogleSearchUrl(searchQuery)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${doctor.hospital} ${doctor.name} 구글 검색`}
                          className={SMALL_LINK}
                        >
                          <ExternalIcon className="h-3.5 w-3.5 text-ink-500" />
                          구글에서 검색
                        </a>
                        <a
                          href={buildEbsMyeongUiDoctorUrl(doctor.hospital, doctor.name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${doctor.hospital} ${doctor.name} EBS 명의 유튜브 검색`}
                          className={YOUTUBE_SMALL_LINK}
                        >
                          <YouTubeIcon className="h-3.5 w-3.5 text-red-600" />
                          유튜브
                        </a>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="mt-4 rounded-2xl bg-mint-50 p-4 text-base leading-relaxed text-ink-800 ring-1 ring-mint-200">
            이 병명에 대한 참고 의료진 정보가 없어요. 위 &lsquo;진료받을 곳&rsquo;에서 추천 진료과(
            {result.recommendedDepartment}) 병원을 찾아보세요.
          </p>
        )}

        <p className="mt-3 flex items-start gap-1.5 rounded-2xl bg-amber-50 p-3.5 text-sm leading-relaxed text-amber-900 ring-1 ring-amber-200">
          <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          {TOP_DOCTORS_DISCLAIMER}
        </p>
      </section>

      {/* ── 4. 영문 의학용어 카드 (표준 영문명·약어·발음·복사·듣기) ────── */}
      <section
        className="overflow-hidden rounded-3xl bg-gradient-to-br from-ink-700 via-mint-600 to-mint-400 text-white shadow-lg shadow-ink-700/20"
        aria-label="영문 의학용어 카드"
      >
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 ring-1 ring-inset ring-white/25">
              <SparklesIcon className="h-3.5 w-3.5" />
              영문 의학용어 카드
            </span>
          </div>

          <p className="mt-4 text-base font-semibold text-mint-100">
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
              <span className="text-sm text-mint-100">
                약어 발음 [ {result.abbreviationPronunciation} ]
              </span>
            ) : null}
            {result.ipa ? (
              <span className="font-mono text-sm text-mint-100">{result.ipa}</span>
            ) : null}
          </div>

          {result.oneLiner ? (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white sm:text-lg">
              {result.oneLiner}
            </p>
          ) : null}

          <div className="mt-5 rounded-2xl bg-white/10 p-3.5 ring-1 ring-inset ring-white/15 sm:p-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
              <span className="rounded-md bg-white/15 px-2 py-0.5 text-sm font-bold text-mint-100">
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

      {/* ── 5. 이미지 · 의학 다이어그램 ──────────────────────────── */}
      <section className={CARD}>
        <SectionHeading
          icon={<ImageIcon className="h-5 w-5" />}
          title="이미지 · 의학 다이어그램"
          desc="정확한 영문 의학용어로 Google 이미지 검색을 바로 열어 증상 사진·해부 그림·도표를 찾아볼 수 있어요."
        />

        <div className="mt-4">
          <a
            href={result.links.googleImages}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-wrap items-center gap-3 rounded-2xl border border-mint-200 bg-gradient-to-r from-mint-50 to-white p-4 transition hover:border-mint-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 sm:flex-nowrap sm:gap-4 sm:p-5"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-ink-700 ring-1 ring-mint-200">
              <ImageIcon className="h-6 w-6" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-lg font-extrabold text-ink-900 group-hover:text-ink-700">
                Google 이미지 검색
                <ExternalIcon className="h-4 w-4 text-ink-700/70" />
              </span>
              <span className="mt-1 block break-words text-sm leading-relaxed text-slate-700">
                검색어 · {result.links.googleImagesQuery}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-slate-700">
                증상 사진·해부 그림·도표를 폭넓게 찾아볼 수 있어요.
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-ink-700 to-mint-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-ink-700/15 transition group-hover:from-ink-800 group-hover:to-mint-700">
              이미지 검색
              <ExternalIcon className="h-3.5 w-3.5" />
            </span>
          </a>
        </div>

        <p className="mt-3 flex items-start gap-1.5 text-sm leading-relaxed text-slate-700">
          <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" />
          이미지의 저작권은 원작자에게 있어요. 검색 결과를 사용할 때는 이미지의 출처와 라이선스를 꼭 확인하세요.
        </p>
      </section>

      {/* ── 6. 믿을 수 있는 영문 의료 사이트 ─────────────────────── */}
      <section className={CARD}>
        <SectionHeading
          icon={<ShieldIcon className="h-5 w-5" />}
          title="믿을 수 있는 영문 의료 사이트"
          desc="공신력 있는 기관의 원문을 확인하고, 이 사이트에서 관련 글을 더 찾아보세요."
        />

        <div className="mt-4 grid gap-3">
          {result.sources.map((source) => (
            <div
              key={source.id}
              className="rounded-2xl border border-mint-200 bg-mint-50/60 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <h3 className="text-lg font-extrabold text-ink-900">
                  {source.name}
                </h3>
                <span className="text-sm font-bold text-ink-800">{source.nameKo}</span>
                <span className="w-full text-sm text-slate-700 sm:ml-auto sm:w-auto">
                  {source.org}
                </span>
              </div>

              <p className="mt-2 text-base leading-relaxed text-slate-700">{source.tip}</p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={PRIMARY_LINK}
                >
                  <ExternalIcon className="h-3.5 w-3.5" />
                  {source.isSearchFallback ? "사이트에서 찾기" : "원문 보기"}
                </a>

                {!source.isSearchFallback ? (
                  <a
                    href={source.searchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-1.5 py-1 text-sm font-semibold text-slate-700 underline decoration-slate-400 underline-offset-2 transition hover:text-ink-700"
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
