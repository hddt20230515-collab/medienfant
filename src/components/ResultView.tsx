import type { ReactNode } from "react";
import { buildGoogleSearchUrl, buildNaverSearchUrl } from "@/lib/links";
import {
  TOP_DOCTORS_DISCLAIMER,
  type MediMapResult,
} from "@/lib/types";
import HospitalFinder from "./HospitalFinder";
import {
  AlertTriangleIcon,
  AppleIcon,
  BookOpenIcon,
  BowlIcon,
  CheckIcon,
  ExternalIcon,
  GlobeIcon,
  HomeIcon,
  HospitalIcon,
  ImageIcon,
  LeafIcon,
  ListChecksIcon,
  LocationIcon,
  MessageIcon,
  SparklesIcon,
  YouTubeIcon,
} from "./icons";

const STEP_BADGE =
  "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white";

const CARD =
  "rounded-3xl border border-mint-200 bg-white p-5 shadow-sm shadow-ink-700/5 sm:p-6";

const PRIMARY_LINK =
  "inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-ink-700 to-mint-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-ink-700/15 transition hover:from-ink-800 hover:to-mint-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2";

const SMALL_LINK =
  "inline-flex items-center gap-1 rounded-xl border border-mint-300 bg-white px-3.5 py-2 text-sm font-bold text-ink-800 shadow-sm transition hover:border-mint-500 hover:bg-mint-50 hover:text-ink-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2";

/** 보정 배지 판단용: 공백·문장부호를 뗀 비교 문자열 (역류성식도염 == 역류성 식도염) */
function compactForCompare(text: string): string {
  return text.toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "");
}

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

/** "음식명 — 이유" 형식에서 음식명 부분을 굵게 보여 준다. 구분자가 없으면 그대로 보여 준다. */
function FoodLine({
  text,
  nameClass = "font-bold text-ink-900",
  descClass = "text-slate-700",
}: {
  text: string;
  nameClass?: string;
  descClass?: string;
}) {
  const dashIndex = text.indexOf("—");
  if (dashIndex <= 0) return <span>{text}</span>;
  const head = text.slice(0, dashIndex).trimEnd();
  const tail = text.slice(dashIndex + 1).trimStart();
  if (!head || !tail) return <span>{text}</span>;
  return (
    <>
      <span className={nameClass}>{head}</span>
      <span className={descClass}> — {tail}</span>
    </>
  );
}

export default function ResultView({ result }: { result: MediMapResult }) {
  const isExample = result.meta.origin === "example";
  const diet = result.dietGuide ?? {
    helpfulFoods: [],
    helpfulFruits: [],
    mealTips: [],
    avoidFoods: [],
    lifestyleTips: [],
  };
  const hasDietGuide =
    diet.helpfulFoods.length > 0 ||
    diet.helpfulFruits.length > 0 ||
    diet.mealTips.length > 0 ||
    diet.avoidFoods.length > 0 ||
    diet.lifestyleTips.length > 0;
  // 실제 EBS 〈명의〉 공식 유튜브 영상이 확인된 경우에만 직접 링크를 보여 준다.
  // 확인되지 않으면 유튜브 버튼 자체를 렌더링하지 않는다.
  const ebsYoutubeUrl = result.links.ebsYoutubeUrl || null;
  const ebsYoutubeTitle = result.links.ebsYoutubeTitle || null;

  // 입력과 표준 병명이 공백·문장부호를 빼고도 다르면(예: 중의염 → 중이염, 눈다래끼 → 다래끼)
  // 자동 보정 안내 배지를 보여 준다. 공백 차이만 있는 경우는 띄우지 않는다.
  const queryCompact = compactForCompare(result.query);
  const koreanCompact = compactForCompare(result.koreanName);
  const wasCorrected =
    !isExample && queryCompact.length > 0 && koreanCompact.length > 0 && queryCompact !== koreanCompact;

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

          <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <p className="text-2xl font-extrabold tracking-tight text-ink-900">
              {result.koreanName}
            </p>
            {result.oneLiner ? (
              <p className="text-base font-semibold leading-relaxed text-ink-800">
                {result.oneLiner}
              </p>
            ) : null}
          </div>

          {wasCorrected ? (
            <p className="mt-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-mint-50 px-2.5 py-1 text-xs font-bold text-ink-700 ring-1 ring-inset ring-mint-300">
                <SparklesIcon className="h-3 w-3 text-mint-600" />
                {`입력한 '${result.query}' → '${result.koreanName}'(으)로 찾아드렸어요`}
              </span>
            </p>
          ) : null}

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

        {/* EBS 〈명의〉 영상 바로 보기 — 실제 공식 영상이 확인된 경우에만 렌더링 */}
        {ebsYoutubeUrl ? (
          <a
            href={ebsYoutubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`EBS 명의 영상 바로 보기: ${ebsYoutubeTitle ?? result.koreanName}`}
            className="group mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-mint-300 bg-gradient-to-r from-mint-50 via-mint-50/70 to-white p-4 shadow-sm shadow-ink-700/5 transition hover:border-mint-400 hover:shadow-md sm:flex-nowrap sm:gap-4"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white ring-1 ring-red-200">
              <YouTubeIcon className="h-7 w-7 text-red-600" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-base font-extrabold text-ink-900 group-hover:text-ink-700 sm:text-lg">
                EBS 〈명의〉 영상 바로 보기
                <ExternalIcon className="h-4 w-4 text-ink-700/70" />
              </span>
              {ebsYoutubeTitle ? (
                <span className="mt-1 block break-words text-sm font-semibold leading-relaxed text-ink-800">
                  {ebsYoutubeTitle}
                </span>
              ) : null}
              <span className="mt-0.5 block text-sm leading-relaxed text-slate-700">
                EBS 공식 유튜브 영상으로 확인된 〈명의〉 방송 영상으로 바로 이동해요.
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-red-600/25 transition group-hover:bg-red-700">
              <YouTubeIcon className="h-4 w-4" />
              유튜브에서 보기
            </span>
          </a>
        ) : null}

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

      {/* ── 4. 🥗 음식 · 과일 · 식단 & 생활 관리 ───────────────────── */}
      {hasDietGuide ? (
        <section
          className="overflow-hidden rounded-3xl border border-mint-200 bg-white shadow-sm shadow-ink-700/5"
          aria-label="음식 · 과일 · 식단 & 생활 관리"
        >
          <div className="border-b border-mint-100 bg-gradient-to-r from-mint-100 via-mint-50 to-white px-5 py-4 sm:px-6">
            <SectionHeading
              icon={<LeafIcon className="h-5 w-5" />}
              title="🥗 음식 · 과일 · 식단 & 생활 관리"
              desc="회복에 도움이 되는 음식·과일과 하루 식단 예시, 피해야 할 음식, 집에서 챙길 생활 관리 팁을 모았어요."
            />
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <div className="grid gap-4 md:grid-cols-2">
              {diet.helpfulFoods.length > 0 ? (
                <div className="rounded-2xl bg-gradient-to-br from-mint-50 to-mint-100 p-4 ring-1 ring-mint-200 sm:p-5">
                  <h3 className="flex items-center gap-2 text-lg font-extrabold text-ink-900">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-mint-500 text-white shadow-sm shadow-mint-500/20">
                      <BowlIcon className="h-5 w-5" />
                    </span>
                    추천 음식
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {diet.helpfulFoods.map((item, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2.5 rounded-xl bg-white/90 px-3.5 py-3 text-base leading-relaxed ring-1 ring-mint-200"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
                        <span>
                          <FoodLine text={item} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {diet.helpfulFruits.length > 0 ? (
                <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-mint-50 p-4 ring-1 ring-mint-200 sm:p-5">
                  <h3 className="flex items-center gap-2 text-lg font-extrabold text-ink-900">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm shadow-emerald-500/20">
                      <AppleIcon className="h-5 w-5" />
                    </span>
                    추천 과일 · 수분
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {diet.helpfulFruits.map((item, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2.5 rounded-xl bg-white/90 px-3.5 py-3 text-base leading-relaxed ring-1 ring-mint-200"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                        <span>
                          <FoodLine text={item} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            {diet.mealTips.length > 0 ? (
              <div className="rounded-2xl bg-white p-4 ring-1 ring-mint-200 sm:p-5">
                <h3 className="flex items-center gap-2 text-lg font-extrabold text-ink-900">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-ink-700 text-white">
                    <BowlIcon className="h-5 w-5" />
                  </span>
                  추천 식단 · 조리 팁
                </h3>
                <ol className="mt-3 space-y-2">
                  {diet.mealTips.map((tip, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 rounded-xl bg-mint-50 p-3 ring-1 ring-mint-200"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink-700 text-sm font-extrabold text-white">
                        {index + 1}
                      </span>
                      <span className="text-base leading-relaxed text-slate-700">{tip}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}

            {diet.avoidFoods.length > 0 ? (
              <div className="rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200 sm:p-5">
                <h3 className="flex items-center gap-2 text-lg font-extrabold text-amber-950">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 ring-1 ring-amber-300">
                    <AlertTriangleIcon className="h-5 w-5" />
                  </span>
                  피해야 할 음식
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {diet.avoidFoods.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 rounded-xl bg-white/80 px-3.5 py-3 text-base leading-relaxed ring-1 ring-amber-200"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                      <span>
                        <FoodLine
                          text={item}
                          nameClass="font-bold text-amber-950"
                          descClass="text-amber-900"
                        />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {diet.lifestyleTips.length > 0 ? (
              <div className="rounded-2xl bg-white p-4 ring-1 ring-mint-200 sm:p-5">
                <h3 className="flex items-center gap-2 text-lg font-extrabold text-ink-900">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-mint-50 text-ink-700 ring-1 ring-mint-200">
                    <HomeIcon className="h-5 w-5" />
                  </span>
                  집에서 챙길 생활 관리 팁
                </h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {diet.lifestyleTips.map((tip, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 rounded-xl bg-mint-50 px-3.5 py-3 text-base leading-relaxed text-slate-700 ring-1 ring-mint-200"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-mint-500 text-white">
                        <CheckIcon className="h-3.5 w-3.5" />
                      </span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <p className="flex items-start gap-1.5 rounded-2xl bg-mint-50 p-3.5 text-sm leading-relaxed text-ink-800 ring-1 ring-mint-200">
              <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-mint-600" />
              식단 안내는 일반적인 회복 참고용이며, 아이의 알레르기·연령에 따라 조절해 주세요.
            </p>
          </div>
        </section>
      ) : null}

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

      {/* ── 6. 해외 전문 자료 (진료과별 협회·대학병원·FDA·PubMed) ─────── */}
      <section className={CARD}>
        <SectionHeading
          icon={<GlobeIcon className="h-5 w-5" />}
          title="해외 전문 자료"
          desc="관련글을 더 확인해 보세요"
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
              {source.domain ? (
                <p className="mt-0.5 text-sm font-semibold text-mint-700">{source.domain}</p>
              ) : null}

              <p className="mt-2 text-base leading-relaxed text-slate-700">{source.tip}</p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={
                    source.isSearchFallback
                      ? `${source.name} 사이트 내 관련글 검색`
                      : `${source.name} 관련 글 바로 보기`
                  }
                  className={PRIMARY_LINK}
                >
                  <ExternalIcon className="h-3.5 w-3.5" />
                  {source.isSearchFallback ? "사이트 내 관련글 검색" : "글 바로 보기"}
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
