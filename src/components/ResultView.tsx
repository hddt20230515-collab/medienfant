"use client";

import type { ReactNode } from "react";
import { buildGoogleSearchUrl, buildNaverSearchUrl } from "@/lib/links";
import { TOP_DOCTORS_DISCLAIMER, type MediMapResult } from "@/lib/types";
import HospitalFinder from "./HospitalFinder";
import {
  AlertTriangleIcon,
  AppleIcon,
  BookOpenIcon,
  BowlIcon,
  CheckIcon,
  ChevronRightIcon,
  ExternalIcon,
  GlobeIcon,
  HomeIcon,
  HospitalIcon,
  ImageIcon,
  LeafIcon,
  ListChecksIcon,
  LocationIcon,
  MessageIcon,
  ShieldIcon,
  SparklesIcon,
  YouTubeIcon,
} from "./icons";

const STEP_BADGE =
  "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white";

const PRIMARY_LINK =
  "inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-ink-700 to-mint-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-ink-700/15 transition hover:from-ink-800 hover:to-mint-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2";

const SMALL_LINK =
  "inline-flex items-center gap-1 rounded-xl border border-mint-300 bg-white px-3.5 py-2 text-sm font-bold text-ink-800 shadow-sm transition hover:border-mint-500 hover:bg-mint-50 hover:text-ink-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2";

/* ------------------------------------------------------------------ */
/* 챕터(01~05) 테마와 상단 퀵 탭                                          */
/* ------------------------------------------------------------------ */

interface ChapterTheme {
  /** 챕터 카드 맨 위 포인트 컬러 바 */
  bar: string;
  /** 챕터 헤더 배경(그라데이션 + 아래 테두리) */
  headerBg: string;
  /** 굵은 번호 배지 */
  badge: string;
  /** CHAPTER 01 같은 작은 라벨 색 */
  kicker: string;
  /** 상단 퀵 탭 버튼 */
  tab: string;
  /** 상단 퀵 탭의 번호 색 */
  tabNum: string;
}

const CHAPTER_THEMES = {
  1: {
    bar: "bg-mint-500",
    headerBg: "border-mint-100 bg-gradient-to-r from-mint-50 via-mint-50/60 to-white",
    badge: "bg-gradient-to-br from-mint-500 to-ink-700 text-white shadow-mint-500/25",
    kicker: "text-mint-700",
    tab: "bg-mint-50 ring-mint-200 hover:bg-mint-100",
    tabNum: "text-mint-700",
  },
  2: {
    bar: "bg-sky-500",
    headerBg: "border-sky-100 bg-gradient-to-r from-sky-50 via-sky-50/60 to-white",
    badge: "bg-gradient-to-br from-sky-500 to-sky-700 text-white shadow-sky-500/25",
    kicker: "text-sky-700",
    tab: "bg-sky-50 ring-sky-200 hover:bg-sky-100",
    tabNum: "text-sky-700",
  },
  3: {
    bar: "bg-violet-500",
    headerBg: "border-violet-100 bg-gradient-to-r from-violet-50 via-violet-50/60 to-white",
    badge: "bg-gradient-to-br from-violet-500 to-violet-700 text-white shadow-violet-500/25",
    kicker: "text-violet-700",
    tab: "bg-violet-50 ring-violet-200 hover:bg-violet-100",
    tabNum: "text-violet-700",
  },
  4: {
    bar: "bg-emerald-500",
    headerBg: "border-emerald-100 bg-gradient-to-r from-emerald-50 via-emerald-50/60 to-white",
    badge: "bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-emerald-500/25",
    kicker: "text-emerald-700",
    tab: "bg-emerald-50 ring-emerald-200 hover:bg-emerald-100",
    tabNum: "text-emerald-700",
  },
  5: {
    bar: "bg-amber-500",
    headerBg: "border-amber-100 bg-gradient-to-r from-amber-50 via-amber-50/60 to-white",
    badge: "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-500/25",
    kicker: "text-amber-700",
    tab: "bg-amber-50 ring-amber-200 hover:bg-amber-100",
    tabNum: "text-amber-700",
  },
} as const;

type ChapterNumber = keyof typeof CHAPTER_THEMES;

const CHAPTER_TABS: Array<{
  id: string;
  num: string;
  label: string;
  chapter: ChapterNumber;
}> = [
  { id: "chapter-1", num: "01", label: "질환설명", chapter: 1 },
  { id: "chapter-2", num: "02", label: "병원찾기", chapter: 2 },
  { id: "chapter-3", num: "03", label: "의료진", chapter: 3 },
  { id: "chapter-4", num: "04", label: "식단·팁", chapter: 4 },
  { id: "chapter-5", num: "05", label: "전문자료", chapter: 5 },
];

/** 결과 화면 상단의 챕터 점프 바. 버튼을 누르면 해당 챕터로 부드럽게 스크롤한다. */
function ChapterQuickNav() {
  const jumpToChapter = (id: string) => {
    if (typeof document === "undefined") return;
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav
      aria-label="챕터 바로가기"
      className="sticky top-[64px] z-10 rounded-2xl border border-mint-200 bg-white/95 p-1.5 shadow-sm shadow-ink-700/5 backdrop-blur supports-[backdrop-filter]:bg-white/85"
    >
      <div className="grid grid-cols-5 gap-1">
        {CHAPTER_TABS.map((tab) => {
          const theme = CHAPTER_THEMES[tab.chapter];
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => jumpToChapter(tab.id)}
              aria-label={`${tab.num} ${tab.label} 챕터로 이동`}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 ring-1 ring-inset transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 ${theme.tab}`}
            >
              <span className={`text-[11px] font-black leading-none ${theme.tabNum}`}>
                {tab.num}
              </span>
              <span className="whitespace-nowrap text-[11px] font-bold leading-tight text-ink-900 sm:text-xs">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/** 01~05 챕터 공통 카드: 상단 컬러 바 + 굵은 번호 배지 헤더 + 본문 */
function ChapterSection({
  id,
  chapter,
  title,
  desc,
  icon,
  children,
}: {
  id: string;
  chapter: ChapterNumber;
  title: string;
  desc?: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  const theme = CHAPTER_THEMES[chapter];
  const num = String(chapter).padStart(2, "0");
  return (
    <section
      id={id}
      className="scroll-mt-[136px] overflow-hidden rounded-3xl border border-mint-200 bg-white shadow-sm shadow-ink-700/5"
    >
      <div className={`h-2 w-full ${theme.bar}`} aria-hidden="true" />
      <div className={`border-b px-5 py-4 sm:px-6 ${theme.headerBg}`}>
        <div className="flex items-start gap-3">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl font-black tracking-tight shadow-sm ${theme.badge}`}
          >
            {num}
          </span>
          <div className="min-w-0 flex-1">
            <p className={`text-[11px] font-extrabold uppercase tracking-[0.22em] ${theme.kicker}`}>
              CHAPTER {num}
            </p>
            <h2 className="mt-0.5 flex items-center gap-2 text-xl font-extrabold tracking-tight text-ink-900 sm:text-2xl">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/85 ring-1 ring-black/5">
                {icon}
              </span>
              {title}
            </h2>
            {desc ? (
              <p className="mt-1 text-[15px] leading-relaxed text-ink-800">{desc}</p>
            ) : null}
          </div>
        </div>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

/** 접기/펼치기 아코디언 (기존 요약·체크리스트·질문을 보조 카드로 정돈) */
function Accordion({
  title,
  icon,
  note,
  defaultOpen = false,
  children,
}: {
  title: string;
  icon: ReactNode;
  note?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      open={defaultOpen}
      className="group rounded-2xl border border-mint-200 bg-white shadow-sm shadow-ink-700/[0.03] transition open:shadow-md"
    >
      <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-2xl px-4 py-3.5 transition hover:bg-mint-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 [&::-webkit-details-marker]:hidden">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint-50 text-ink-700 ring-1 ring-mint-200">
          {icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-extrabold text-ink-900 sm:text-lg">
            {title}
          </span>
          {note ? (
            <span className="block text-sm font-semibold leading-snug text-ink-800">
              {note}
            </span>
          ) : null}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-mint-50 px-2.5 py-1 text-xs font-bold text-ink-700 ring-1 ring-mint-200">
          <span className="group-open:hidden">펼치기</span>
          <span className="hidden group-open:inline">접기</span>
          <ChevronRightIcon className="h-3.5 w-3.5 transition group-open:rotate-90" />
        </span>
      </summary>
      <div className="border-t border-mint-100 px-4 pb-4 pt-3.5 sm:px-5 sm:pb-5">{children}</div>
    </details>
  );
}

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

/** "이름 — 설명" 형식에서 앞부분을 굵게 보여 준다. 구분자가 없으면 그대로 보여 준다. */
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

/**
 * 응급 신호 문장을 한눈에 체크할 수 있는 짧은 항목으로 나눈다.
 * - 줄바꿈과 문장 부호(마침표·물음표·느낌표) 뒤 공백 기준으로 먼저 나누고
 * - 공백으로 둘러싸인 가운데점(" · ")처럼 목록 구분자로 쓰인 경우에만 줄을 더 나눈다.
 *   ("이명·먹먹함"이나 "38.5℃"처럼 단어·숫자 내부의 기호는 나누지 않는다.)
 */
function splitEmergencyItems(text: string): string[] {
  const items: string[] = [];
  const lines = text.replace(/\r\n/g, "\n").split(/\n+/);
  for (const line of lines) {
    const sentences = line
      .split(/(?<=[.!?。])\s+/)
      .map((part) => part.trim())
      .filter(Boolean);
    for (const sentence of sentences) {
      const parts = sentence
        .split(/\s+[·•]\s+/)
        .map((part) => part.trim())
        .filter(Boolean);
      if (parts.length > 1) items.push(...parts);
      else items.push(sentence);
    }
  }
  const trimmed = text.trim();
  return items.length > 0 ? items : trimmed ? [trimmed] : [];
}

/** 🚨 응급 신호 강조 콜아웃 (붉은/주황 톤) */
function EmergencyCallout({ text }: { text: string }) {
  const items = splitEmergencyItems(text);
  return (
    <div
      role="alert"
      className="rounded-2xl border-2 border-red-300 bg-gradient-to-br from-red-50 via-orange-50 to-amber-50 p-4 shadow-sm shadow-red-500/10 sm:p-5"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-600 text-white shadow-sm shadow-red-600/30">
          <AlertTriangleIcon className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-red-700">
            EMERGENCY SIGNS
          </p>
          <h3 className="text-lg font-extrabold tracking-tight text-red-900 sm:text-xl">
            🚨 지금 바로 병원 가야 할 때
          </h3>
        </div>
      </div>
      <ul className="mt-3 space-y-2">
        {items.map((item, index) => (
          <li
            key={index}
            className="flex items-start gap-2.5 rounded-xl bg-white/85 px-3.5 py-2.5 text-[16px] font-bold leading-relaxed text-red-950 ring-1 ring-red-200"
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 border-red-500 bg-white text-red-600">
              <CheckIcon className="h-3.5 w-3.5" />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2.5 text-sm font-semibold leading-relaxed text-red-800">
        위 신호가 하나라도 해당되면 기다리지 말고 가까운 병원이나 응급실을 바로 찾으세요.
      </p>
    </div>
  );
}

/** 대표 증상 체크리스트 */
function SymptomsCard({ items }: { items: string[] }) {
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-mint-200 sm:p-5">
      <h3 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-ink-900">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-mint-500 text-white shadow-sm shadow-mint-500/25">
          <ListChecksIcon className="h-5 w-5" />
        </span>
        대표 증상
      </h3>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {items.map((item, index) => (
          <li
            key={index}
            className="flex items-start gap-2.5 rounded-xl bg-mint-50/70 px-3.5 py-2.5 text-base leading-relaxed text-slate-700 ring-1 ring-mint-200"
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 border-mint-500 bg-white text-mint-600">
              <CheckIcon className="h-3.5 w-3.5" />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const DASH_LIST_TONES = {
  sky: {
    card: "bg-gradient-to-br from-sky-50 to-mint-50 ring-sky-200",
    icon: "bg-sky-600 shadow-sky-600/25",
    bullet: "bg-sky-500",
  },
  violet: {
    card: "bg-gradient-to-br from-violet-50 to-white ring-violet-200",
    icon: "bg-violet-600 shadow-violet-600/25",
    bullet: "bg-violet-500",
  },
} as const;

/** "원인명 — 설명" / "치료명 — 설명" 형태의 2단 카드 */
function DashListCard({
  title,
  subtitle,
  icon,
  tone,
  items,
}: {
  title: string;
  subtitle: string;
  icon: ReactNode;
  tone: keyof typeof DASH_LIST_TONES;
  items: string[];
}) {
  const t = DASH_LIST_TONES[tone];
  return (
    <div className={`rounded-2xl p-4 ring-1 sm:p-5 ${t.card}`}>
      <div className="flex items-center gap-2">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white shadow-sm ${t.icon}`}
        >
          {icon}
        </span>
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-700">
            {subtitle}
          </p>
          <h3 className="text-lg font-extrabold tracking-tight text-ink-900">{title}</h3>
        </div>
      </div>
      <ul className="mt-3 space-y-2.5">
        {items.map((item, index) => (
          <li
            key={index}
            className="flex items-start gap-2.5 rounded-xl bg-white/90 px-3.5 py-3 text-base leading-relaxed ring-1 ring-black/[0.04]"
          >
            <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${t.bullet}`} />
            <span>
              <FoodLine text={item} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 예방법 카드 */
function PreventionCard({ items }: { items: string[] }) {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-white p-4 ring-1 ring-emerald-200 sm:p-5">
      <h3 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-ink-900">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/25">
          <ShieldIcon className="h-5 w-5" />
        </span>
        예방법
      </h3>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {items.map((item, index) => (
          <li
            key={index}
            className="flex items-start gap-2.5 rounded-xl bg-white/90 px-3.5 py-2.5 text-base leading-relaxed text-slate-700 ring-1 ring-emerald-200"
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-500 text-white">
              <CheckIcon className="h-3.5 w-3.5" />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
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

  // 01 질환 설명 구조화 필드 (기존 캐시에는 없을 수 있으므로 모두 방어적으로 읽는다)
  const summary = result.summary ?? { body: "", points: [] };
  const emergencyWarning = summary.emergencyWarning?.trim() ?? "";
  const symptoms = summary.symptoms ?? [];
  const causes = summary.causes ?? [];
  const treatments = summary.treatments ?? [];
  const prevention = summary.prevention ?? [];
  const hasStructuredSummary =
    Boolean(emergencyWarning) ||
    symptoms.length > 0 ||
    causes.length > 0 ||
    treatments.length > 0 ||
    prevention.length > 0;

  const summaryInner = (
    <>
      {summary.body ? (
        <p className="whitespace-pre-line text-base leading-8 text-slate-700">{summary.body}</p>
      ) : null}
      {summary.points.length > 0 ? (
        <ul className="mt-3 grid gap-2">
          {summary.points.map((point, index) => (
            <li
              key={index}
              className="flex items-start gap-2.5 rounded-xl bg-mint-50/80 px-3.5 py-3 text-base leading-relaxed text-slate-700 ring-1 ring-mint-200"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-mint-500" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );

  const checklistInner = (
    <>
      {result.checklist.length > 0 ? (
        <div>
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
        <div className={result.checklist.length > 0 ? "mt-5" : undefined}>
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
                <span className="text-base leading-relaxed text-slate-700">{question}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </>
  );

  return (
    <article className="space-y-5 animate-fade-up" aria-label={`${result.koreanName} 검색 결과`}>
      {/* ── 예시 화면 안내 배너 (처음 방문 시 혼선 방지) ─────────────── */}
      {isExample ? (
        <p
          role="note"
          className="flex items-start gap-2 rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 via-amber-50 to-white px-4 py-3 text-[15px] font-extrabold leading-snug text-amber-950 shadow-sm shadow-amber-500/10"
        >
          <span aria-hidden="true" className="shrink-0 text-lg leading-none">
            📌
          </span>
          <span>
            예시 화면 ({result.koreanName} 샘플) — 위에서 병명이나 증상을 검색하면 내 결과로
            바뀌어요
          </span>
        </p>
      ) : null}

      {/* ── 상단 챕터 퀵 탭 (01~05 점프 바) ─────────────────────── */}
      <ChapterQuickNav />

      {/* ── 01 질환설명 ─────────────────────────────────────────── */}
      <ChapterSection
        id="chapter-1"
        chapter={1}
        title="질환설명"
        desc="응급 신호·대표 증상·원인·치료·예방을 한눈에 보고, 진료 전에 챙길 것을 확인하세요."
        icon={<BookOpenIcon className="h-5 w-5 text-mint-700" />}
      >
        {/* 질환 이름·한 줄 정의 헤더 */}
        <div className="rounded-2xl border border-mint-200 bg-gradient-to-r from-mint-50 via-mint-50/60 to-white px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <p className="text-2xl font-extrabold tracking-tight text-ink-900">
              {result.koreanName}
            </p>
            {result.oneLiner ? (
              <p className="text-base font-semibold leading-relaxed text-ink-800">
                {result.oneLiner}
              </p>
            ) : null}
          </div>

          {/* 상단 한 줄 면책 배지 — 질환명 바로 아래에 콤팩트하게 표시 */}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {!isExample ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-ink-700 to-mint-600 px-2.5 py-1.5 text-[13px] font-extrabold leading-snug text-white shadow-sm shadow-ink-700/15">
                🤖 AI 참고 요약
              </span>
            ) : null}
            <p
              role="note"
              className="inline-flex max-w-full items-start gap-1.5 rounded-xl bg-white/90 px-2.5 py-1.5 text-[13px] font-bold leading-snug text-ink-800 ring-1 ring-amber-200"
            >
              <AlertTriangleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>본 안내는 의료 진단이 아닌 참고 정보입니다 · 응급 시 119 / 보건복지상담 129</span>
            </p>
          </div>

          {wasCorrected ? (
            <p className="mt-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-ink-700 ring-1 ring-inset ring-mint-300">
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

        {hasStructuredSummary ? (
          <div className="mt-4 space-y-4">
            {/* 1) 🚨 지금 바로 병원 가야 할 때 */}
            {emergencyWarning ? <EmergencyCallout text={emergencyWarning} /> : null}

            {/* 2) 대표 증상 */}
            {symptoms.length > 0 ? <SymptomsCard items={symptoms} /> : null}

            {/* 3) 왜 생기나요? (원인) & 병원 검사 · 치료법 */}
            {causes.length > 0 || treatments.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {causes.length > 0 ? (
                  <DashListCard
                    title="왜 생기나요?"
                    subtitle="원인"
                    tone="sky"
                    icon={<SparklesIcon className="h-4 w-4" />}
                    items={causes}
                  />
                ) : null}
                {treatments.length > 0 ? (
                  <DashListCard
                    title="병원 검사 · 치료법"
                    subtitle="검사 · 치료"
                    tone="violet"
                    icon={<HospitalIcon className="h-4 w-4" />}
                    items={treatments}
                  />
                ) : null}
              </div>
            ) : null}

            {/* 4) 예방법 */}
            {prevention.length > 0 ? <PreventionCard items={prevention} /> : null}

            {/* 5) 기존 요약·체크리스트·질문은 아코디언으로 정돈 */}
            {summary.body || summary.points.length > 0 ? (
              <Accordion
                title="한눈에 보는 쉬운 요약"
                icon={<BookOpenIcon className="h-4 w-4" />}
                note={`요약 본문과 핵심 포인트 ${summary.points.length}개 자세히 보기`}
              >
                {summaryInner}
              </Accordion>
            ) : null}

            {result.checklist.length > 0 || result.questions.length > 0 ? (
              <Accordion
                title="진료 전 체크포인트 & 의사에게 물어볼 질문"
                icon={<ListChecksIcon className="h-4 w-4" />}
                note={`체크포인트 ${result.checklist.length}개 · 질문 ${result.questions.length}개`}
              >
                {checklistInner}
              </Accordion>
            ) : null}
          </div>
        ) : (
          /* 기존 캐시 호환: 구조화 필드가 없으면 기존 ①·② 카드를 펼쳐서 보여 준다. */
          <div className="mt-4 space-y-4">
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
              <div className="mt-3">{summaryInner}</div>
            </div>

            <div className="rounded-2xl bg-white p-4 ring-1 ring-mint-200 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`${STEP_BADGE} bg-ink-700`}>2</span>
                <h3 className="text-lg font-extrabold text-ink-900">
                  진료 전 핵심 체크포인트 &amp; 의사에게 물어볼 질문 리스트
                </h3>
              </div>
              <div className="mt-3">{checklistInner}</div>
            </div>
          </div>
        )}
      </ChapterSection>

      {/* ── 02 병원찾기 (추천 진료과 + 내 주변 병원 찾기) ─────────── */}
      <ChapterSection
        id="chapter-2"
        chapter={2}
        title="병원찾기"
        desc="이 병명은 아래 진료과에서 진료받는 것이 일반적이에요. 내 주변 병원을 바로 찾아볼 수 있어요."
        icon={<LocationIcon className="h-5 w-5 text-sky-700" />}
      >
        <div className="flex flex-wrap items-center gap-2">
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
      </ChapterSection>

      {/* ── 03 의료진 (주요 대학병원 · EBS 〈명의〉 참고) ───────────── */}
      <ChapterSection
        id="chapter-3"
        chapter={3}
        title="주요 대학병원 · EBS 〈명의〉 참고"
        desc="AI 요약 기반 참고 정보이며, 실제 소속·전문 분야·진료 일정은 각 병원 공식 페이지에서 확인해 주세요."
        icon={<HospitalIcon className="h-5 w-5 text-violet-700" />}
      >
        {/* EBS 〈명의〉 영상 바로 보기 — 실제 공식 영상이 확인된 경우에만 렌더링 */}
        {ebsYoutubeUrl ? (
          <a
            href={ebsYoutubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`EBS 명의 영상 바로 보기: ${ebsYoutubeTitle ?? result.koreanName}`}
            className="group flex flex-wrap items-center gap-3 rounded-2xl border border-mint-300 bg-gradient-to-r from-mint-50 via-mint-50/70 to-white p-4 shadow-sm shadow-ink-700/5 transition hover:border-mint-400 hover:shadow-md sm:flex-nowrap sm:gap-4"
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

        <h3 className="mt-5 flex items-center gap-2 text-lg font-extrabold tracking-tight text-ink-900">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm shadow-violet-600/25">
            <HospitalIcon className="h-5 w-5" />
          </span>
          주요 대학병원 의료진 참고 목록
        </h3>

        {result.topDoctors.length > 0 ? (
          <ol className="mt-3 space-y-3">
            {result.topDoctors.map((doctor, index) => {
              const searchQuery = `${doctor.hospital} ${doctor.name}`.trim();
              return (
                <li
                  key={`${doctor.name}-${doctor.hospital}-${index}`}
                  className="rounded-2xl border border-mint-200 bg-mint-50/60 p-4"
                >
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-br from-violet-500 to-ink-700"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <h4 className="text-lg font-extrabold text-ink-900">{doctor.name}</h4>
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
          <p className="mt-3 rounded-2xl bg-mint-50 p-4 text-base leading-relaxed text-ink-800 ring-1 ring-mint-200">
            이 병명에 대한 참고 의료진 정보가 없어요. 위 &lsquo;진료받을 곳&rsquo;에서 추천 진료과(
            {result.recommendedDepartment}) 병원을 찾아보세요.
          </p>
        )}

        <p className="mt-3 flex items-start gap-1.5 rounded-2xl bg-amber-50 p-3.5 text-sm leading-relaxed text-amber-900 ring-1 ring-amber-200">
          <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          {TOP_DOCTORS_DISCLAIMER}
        </p>
      </ChapterSection>

      {/* ── 04 식단·팁 (🥗 음식 · 과일 · 식단 & 생활 관리) ───────────── */}
      <ChapterSection
        id="chapter-4"
        chapter={4}
        title="식단·팁"
        desc="회복에 도움이 되는 음식·과일과 하루 식단 예시, 피해야 할 음식, 집에서 챙길 생활 관리 팁을 모았어요."
        icon={<LeafIcon className="h-5 w-5 text-emerald-700" />}
      >
        {hasDietGuide ? (
          <div className="space-y-4">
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
        ) : (
          <p className="rounded-2xl bg-mint-50 p-4 text-base leading-relaxed text-ink-800 ring-1 ring-mint-200">
            이 병명에 대한 맞춤 식단·생활 관리 안내가 아직 준비되지 않았어요. 위 챕터의 생활 관리
            내용을 참고하고, 식이 제한이 필요하면 의료진과 상의하세요.
          </p>
        )}
      </ChapterSection>

      {/* ── 05 국내외 전문 자료 (국내외 전문 자료 + 이미지·의학 다이어그램) ── */}
      <ChapterSection
        id="chapter-5"
        chapter={5}
        title="국내외 전문 자료"
        desc="질병관리청 국가건강정보포털을 비롯한 국내외 전문 자료와 이미지·의학 다이어그램을 바로 확인해 보세요."
        icon={<GlobeIcon className="h-5 w-5 text-amber-700" />}
      >
        {/* 이미지 · 의학 다이어그램 */}
        <div className="rounded-2xl border border-mint-200 bg-white p-4 sm:p-5">
          <SectionHeading
            icon={<ImageIcon className="h-5 w-5" />}
            title="이미지 · 의학 다이어그램"
            desc="정확한 영문 의학용어로 Google 이미지 검색을 바로 열어 증상 사진·해부 그림·도표를 찾아볼 수 있어요."
          />

          <div className="mt-4 space-y-2.5">
            <p className="flex items-start gap-1.5 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm font-semibold leading-relaxed text-amber-950 ring-1 ring-amber-200">
              <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              ※ 실제 증상·외상 사진이 포함되어 자극적이거나 불편할 수 있습니다.
            </p>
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
            이미지의 저작권은 원작자에게 있어요. 검색 결과를 사용할 때는 이미지의 출처와
            라이선스를 꼭 확인하세요.
          </p>
        </div>

        {/* 국내외 전문 자료 */}
        <div className="mt-4">
          <SectionHeading
            icon={<GlobeIcon className="h-5 w-5" />}
            title="국내외 전문 자료"
            desc="추가 확인을 위한 외부 연결 링크예요"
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
        </div>
      </ChapterSection>
    </article>
  );
}
