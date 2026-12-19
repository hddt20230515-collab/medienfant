import { buildDepartmentLinks, buildSearchLinks } from "./links";
import {
  PUBMED_SOURCE_ID,
  SOURCE_DEF_BY_ID,
  getDepartmentSourceIds,
  isDirectSourceUrl,
  isSourceId,
} from "./sources";
import {
  DISCLAIMER_TEXT,
  type DietGuide,
  type DiseaseSummary,
  type MediMapResult,
  type ModelOutput,
  type ModelSourceTip,
  type SourceCard,
  type TopDoctor,
} from "./types";

function clampText(value: unknown, max = 600): string {
  if (typeof value !== "string") return "";
  const cleaned = value.replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ").trim();
  return cleaned.length > max ? `${cleaned.slice(0, max).trim()}…` : cleaned;
}

function clampList(value: unknown, maxItems: number, maxLength = 400): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    const text = clampText(item, maxLength);
    if (!text) continue;
    if (out.includes(text)) continue;
    out.push(text);
    if (out.length >= maxItems) break;
  }
  return out;
}

/**
 * 진료과명 표준화(정규화) 규칙.
 * 모델·웹 검색이 "피부과학과", "소아과", "비뇨기과", "통증의학과"처럼
 * 변형된 이름을 쓰거나 "서울대학교병원 피부과"처럼 병원명이 섞여도
 * 대표 표준 진료과명으로 묶어 비교한다.
 */
interface DepartmentDefinition {
  /** 표준 진료과명 */
  name: string;
  /** 이 진료과로 인정할 변형/포함 문자열 (공백 제거·소문자 비교) */
  aliases: readonly string[];
}

const DEPARTMENT_DEFINITIONS: readonly DepartmentDefinition[] = [
  { name: "피부과", aliases: ["피부과학과", "피부과", "피부"] },
  { name: "가정의학과", aliases: ["가정의학과", "가정의학"] },
  {
    name: "마취통증의학과",
    aliases: ["마취통증의학과", "마취통증의학", "통증의학과", "통증클리닉", "마취과", "마취"],
  },
  { name: "감염내과", aliases: ["감염내과", "감염병과", "감염질환과", "감염질환"] },
  { name: "소아청소년과", aliases: ["소아청소년과", "소아청소년", "소아과학과", "소아과"] },
  { name: "성형외과", aliases: ["성형외과", "재건성형외과", "성형외과학과"] },
  { name: "이비인후과", aliases: ["이비인후과학과", "이비인후과", "이비인후"] },
  {
    name: "호흡기알레르기내과",
    aliases: ["호흡기알레르기내과", "호흡기내과", "알레르기내과", "호흡기", "알레르기"],
  },
  { name: "소화기내과", aliases: ["소화기내과", "소화기병과", "소화기병", "소화기"] },
  { name: "순환기내과", aliases: ["순환기내과", "심장내과", "심혈관내과", "순환기", "심장"] },
  { name: "신장내과", aliases: ["신장내과", "신장병", "콩팥", "신장"] },
  { name: "내분비내과", aliases: ["내분비내과", "내분비대사내과", "내분비"] },
  { name: "혈액종양내과", aliases: ["혈액종양내과", "혈액내과", "종양내과", "혈액종양"] },
  { name: "류마티스내과", aliases: ["류마티스내과", "류마티스알레르기내과", "류마티스"] },
  { name: "신경과", aliases: ["신경과학과", "신경과"] },
  { name: "신경외과", aliases: ["신경외과학과", "신경외과"] },
  { name: "정신건강의학과", aliases: ["정신건강의학과", "정신의학과", "정신과"] },
  { name: "정형외과", aliases: ["정형외과학과", "정형외과"] },
  { name: "소아외과", aliases: ["소아외과"] },
  { name: "외과", aliases: ["일반외과학과", "일반외과", "외과학과", "외과"] },
  { name: "흉부외과", aliases: ["심장혈관흉부외과", "흉부외과학과", "흉부외과"] },
  { name: "산부인과", aliases: ["산부인과학과", "산부인과", "부인과"] },
  { name: "비뇨의학과", aliases: ["비뇨의학과", "비뇨기과", "비뇨의학"] },
  { name: "안과", aliases: ["안과학과", "안과"] },
  {
    name: "치과",
    aliases: [
      "구강악안면외과",
      "치과보존과",
      "치과보철과",
      "소아치과",
      "치주과",
      "구강내과",
      "치의학과",
      "치과",
    ],
  },
  { name: "재활의학과", aliases: ["재활의학과", "재활의학"] },
  { name: "응급의학과", aliases: ["응급의학과", "응급의학", "응급실"] },
  { name: "영상의학과", aliases: ["영상의학과", "진단방사선과", "영상의학"] },
  { name: "방사선종양학과", aliases: ["방사선종양학과", "방사선종양"] },
  { name: "병리과", aliases: ["병리과", "진단병리과"] },
  { name: "진단검사의학과", aliases: ["진단검사의학과", "진단검사"] },
  { name: "핵의학과", aliases: ["핵의학과", "핵의학"] },
  { name: "직업환경의학과", aliases: ["직업환경의학과", "산업의학과", "직업환경의학"] },
  { name: "예방의학과", aliases: ["예방의학과", "예방의학"] },
  { name: "내과", aliases: ["내과"] },
];

/** 긴 별칭부터 먼저 비교해 "소화기내과"가 "내과"보다 먼저 잡히게 한다. */
const DEPARTMENT_ALIAS_ENTRIES: ReadonlyArray<{ alias: string; name: string }> = DEPARTMENT_DEFINITIONS
  .flatMap((def) => def.aliases.map((alias) => ({ alias, name: def.name })))
  .sort((a, b) => b.alias.length - a.alias.length);

/**
 * recommendedDepartment별 허용 가능한 연관 진료과(본과 + 직접 협진·유관 과).
 * 여기 없는 과(예: 피부과 질환에 산부인과·이비인후과·치과·안과·비뇨의학과·
 * 호흡기알레르기내과·정형외과)는 모델이 엉뚱하게 넣어도 최종 결과에서 제거한다.
 */
const DEPARTMENT_COMPATIBILITY: Record<string, readonly string[]> = {
  피부과: ["피부과", "가정의학과", "마취통증의학과", "감염내과", "내과", "소아청소년과", "성형외과"],
  이비인후과: ["이비인후과", "가정의학과", "소아청소년과", "내과", "호흡기알레르기내과", "감염내과", "신경과"],
  호흡기알레르기내과: [
    "호흡기알레르기내과",
    "내과",
    "가정의학과",
    "소아청소년과",
    "감염내과",
    "이비인후과",
    "응급의학과",
  ],
  소화기내과: ["소화기내과", "내과", "가정의학과", "소아청소년과", "외과", "감염내과"],
  순환기내과: ["순환기내과", "내과", "가정의학과", "소아청소년과", "흉부외과", "신경과", "응급의학과"],
  신장내과: ["신장내과", "내과", "가정의학과", "소아청소년과", "비뇨의학과", "외과"],
  내분비내과: ["내분비내과", "내과", "가정의학과", "소아청소년과", "외과", "산부인과"],
  혈액종양내과: ["혈액종양내과", "내과", "가정의학과", "소아청소년과", "외과"],
  류마티스내과: [
    "류마티스내과",
    "내과",
    "가정의학과",
    "소아청소년과",
    "정형외과",
    "재활의학과",
    "신장내과",
    "피부과",
  ],
  감염내과: ["감염내과", "내과", "가정의학과", "소아청소년과", "피부과", "마취통증의학과"],
  신경과: [
    "신경과",
    "신경외과",
    "재활의학과",
    "내과",
    "가정의학과",
    "소아청소년과",
    "마취통증의학과",
    "정신건강의학과",
  ],
  신경외과: ["신경외과", "신경과", "정형외과", "재활의학과", "마취통증의학과", "응급의학과", "내과"],
  정신건강의학과: ["정신건강의학과", "신경과", "가정의학과", "소아청소년과", "내과"],
  정형외과: [
    "정형외과",
    "재활의학과",
    "신경외과",
    "신경과",
    "마취통증의학과",
    "가정의학과",
    "소아청소년과",
    "류마티스내과",
    "외과",
    "응급의학과",
  ],
  외과: [
    "외과",
    "소아외과",
    "소화기내과",
    "흉부외과",
    "성형외과",
    "마취통증의학과",
    "응급의학과",
    "감염내과",
    "가정의학과",
    "소아청소년과",
    "내과",
  ],
  소아외과: ["소아외과", "외과", "소아청소년과", "소화기내과", "비뇨의학과"],
  흉부외과: ["흉부외과", "순환기내과", "호흡기알레르기내과", "외과", "가정의학과", "소아청소년과", "내과"],
  성형외과: ["성형외과", "피부과", "외과", "정형외과", "이비인후과", "치과", "소아청소년과", "가정의학과"],
  산부인과: ["산부인과", "가정의학과", "내과", "소아청소년과", "외과", "비뇨의학과", "내분비내과"],
  비뇨의학과: ["비뇨의학과", "신장내과", "외과", "소아외과", "가정의학과", "내과", "소아청소년과"],
  안과: ["안과", "신경과", "내분비내과", "가정의학과", "내과", "소아청소년과"],
  치과: ["치과", "이비인후과", "가정의학과", "소아청소년과", "마취통증의학과"],
  재활의학과: ["재활의학과", "정형외과", "신경과", "신경외과", "마취통증의학과", "가정의학과", "내과", "소아청소년과"],
  마취통증의학과: ["마취통증의학과", "신경과", "신경외과", "정형외과", "재활의학과", "가정의학과", "내과"],
  응급의학과: [
    "응급의학과",
    "외과",
    "정형외과",
    "신경외과",
    "흉부외과",
    "마취통증의학과",
    "가정의학과",
    "내과",
    "소아청소년과",
  ],
  영상의학과: ["영상의학과", "내과", "가정의학과", "소아청소년과"],
  방사선종양학과: ["방사선종양학과", "혈액종양내과", "외과", "내과"],
  병리과: ["병리과", "내과", "가정의학과"],
  진단검사의학과: ["진단검사의학과", "내과", "가정의학과", "소아청소년과"],
  핵의학과: ["핵의학과", "내분비내과", "혈액종양내과", "내과"],
  직업환경의학과: ["직업환경의학과", "가정의학과", "내과"],
  예방의학과: ["예방의학과", "가정의학과", "내과"],
  내과: [
    "내과",
    "가정의학과",
    "소아청소년과",
    "감염내과",
    "소화기내과",
    "순환기내과",
    "신장내과",
    "내분비내과",
    "혈액종양내과",
    "류마티스내과",
    "호흡기알레르기내과",
  ],
};

/** 진료과 문자열을 표준 진료과명으로 바꾼다. 알 수 없으면 null. */
export function canonicalizeDepartment(raw: string): string | null {
  const normalized = (raw ?? "").replace(/\s+/g, "").toLowerCase();
  if (!normalized) return null;
  for (const entry of DEPARTMENT_ALIAS_ENTRIES) {
    if (normalized.includes(entry.alias.toLowerCase())) return entry.name;
  }
  return null;
}

/**
 * recommendedDepartment에 대해 의학적으로 허용되는 연관 진료과 목록을 돌려준다.
 * 추천 진료과 자체를 표준화하지 못하면 null(규칙 없음 → 필터 미적용).
 */
export function getAllowedDepartmentsFor(recommendedDepartment: string): string[] | null {
  const canonical = canonicalizeDepartment(recommendedDepartment);
  if (!canonical) return null;
  const compat = DEPARTMENT_COMPATIBILITY[canonical];
  if (compat) return [...compat];
  return [canonical, "가정의학과", "내과", "소아청소년과"];
}

/**
 * 모델이 topDoctors에 질환과 무관한 진료과 의사를 섞어 넣었을 때 최종 결과에서
 * 자동으로 걸러낸다. 코드 레벨 최후 방어선이며, 극단적으로 필터 후 0명이 되면
 * 원래 목록을 그대로 유지한다.
 */
export function filterTopDoctorsByDepartment(
  doctors: TopDoctor[],
  recommendedDepartment: string,
): TopDoctor[] {
  if (doctors.length === 0) return doctors;
  const allowed = getAllowedDepartmentsFor(recommendedDepartment);
  if (!allowed) return doctors;
  const allowedSet = new Set(allowed);
  const filtered = doctors.filter((doctor) => {
    const department = canonicalizeDepartment(doctor.department);
    return department !== null && allowedSet.has(department);
  });
  return filtered.length > 0 ? filtered : doctors;
}

/** 참고용 국내 주요 의료진 최대 5명을 정리한다. */
export function buildTopDoctors(value: unknown): TopDoctor[] {
  if (!Array.isArray(value)) return [];
  const out: TopDoctor[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const doctor: TopDoctor = {
      name: clampText(rec.name, 60),
      hospital: clampText(rec.hospital, 100),
      department: clampText(rec.department, 60),
      specialty: clampText(rec.specialty, 200),
      reason: clampText(rec.reason, 400),
    };
    if (!doctor.name || !doctor.hospital) continue;
    out.push(doctor);
    if (out.length >= 5) break;
  }
  return out;
}

/**
 * 모델이 준 음식·과일·식단·생활 관리 안내를 방어적으로 정리한다.
 * 필드가 누락되거나 배열이 아니면 빈 배열로 둔다.
 */
export function buildDietGuide(value: unknown): DietGuide {
  const rec =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  return {
    helpfulFoods: clampList(rec.helpfulFoods, 5, 300),
    helpfulFruits: clampList(rec.helpfulFruits, 4, 300),
    mealTips: clampList(rec.mealTips, 4, 300),
    avoidFoods: clampList(rec.avoidFoods, 5, 300),
    lifestyleTips: clampList(rec.lifestyleTips, 4, 300),
  };
}

/** 모델이 topDoctors를 비워 보낼 때 자동으로 채우는 대표 상급종합병원 5곳 */
export const FALLBACK_TOP_HOSPITALS = [
  "서울대학교병원",
  "삼성서울병원",
  "서울아산병원",
  "세브란스병원",
  "분당서울대학교병원",
] as const;

/**
 * 모델이 개별 의료진을 확보하지 못해 topDoctors가 비어 있을 때,
 * 추천 진료과와 병명을 활용해 국내 대표 상급종합병원의 해당 진료과/전문 클리닉 참고 리스트를 만든다.
 * 사실과 다른 개인 이름을 지어내지 않고 병원·진료과·클리닉 단위로만 안내한다.
 */
export function buildFallbackTopDoctors(
  department: string,
  condition: string,
): TopDoctor[] {
  const dept = clampText(department, 60) || "가정의학과";
  const name = clampText(condition, 80);
  const clinicName = name ? `${dept} ${name} 클리닉` : `${dept} 전문 클리닉`;
  const specialty = name ? `${name} 진료·검사` : `${dept} 진료·검사`;

  return FALLBACK_TOP_HOSPITALS.map((hospital) => ({
    name: clinicName,
    hospital,
    department: dept,
    specialty,
    reason: `${hospital} ${dept}에서 ${name ? `${name} 관련 ` : ""}진료와 검사를 담당하는 전문 클리닉·진료팀을 참고할 수 있어요. 실제 진료 의료진은 병원 홈페이지나 대표번호로 확인해 보세요.`,
  }));
}

/**
 * 진료과에 맞는 국내외 전문 자료 카드 4~5개(kdca 국내 공신력 자료·PubMed 공통 논문 1건 포함)를 만든다.
 * - AI가 고른 기관 중 해당 진료과 카탈로그에 있는 기관을 우선 쓰고, 부족하면 진료과 기본 기관으로 채운다.
 * - AI가 준 URL은 도메인을 검증해 안전할 때만 쓰고, 아니면 공식 도메인 검색 URL로 폴백한다.
 * - 실제 URL 접속 검증(HTTP 200~399)과 PubMed 실제 논문 연결은 verify-sources.ts 에서 후처리한다.
 */
const DOMESTIC_PRIORITY_SOURCE_ID = "kdca";

export function buildSourceCards(
  englishTerm: string,
  tips: ModelSourceTip[],
  department: string,
  koreanName = "",
): SourceCard[] {
  const tipById = new Map<string, { url: string; tip: string }>();
  const modelOrder: string[] = [];
  for (const raw of Array.isArray(tips) ? tips : []) {
    if (!raw || !isSourceId(raw.id)) continue;
    if (tipById.has(raw.id)) continue;
    tipById.set(raw.id, { url: clampText(raw.url, 500), tip: clampText(raw.tip, 500) });
    modelOrder.push(raw.id);
  }

  const departmentIds = getDepartmentSourceIds(department);
  const selected: string[] = [];

  // 0) 질병관리청 국가건강정보포털(kdca)은 모든 진료과 공통의 국내 공신력 자료이므로 항상 최우선으로 1건 포함
  if (departmentIds.includes(DOMESTIC_PRIORITY_SOURCE_ID)) {
    selected.push(DOMESTIC_PRIORITY_SOURCE_ID);
  }

  // 1) AI가 고른 기관 중 이 진료과 카탈로그에 있는 기관을 우선 선택 (최대 4개, PubMed는 따로 추가)
  for (const id of modelOrder) {
    if (selected.length >= 4) break;
    if (id === PUBMED_SOURCE_ID) continue;
    if (departmentIds.includes(id) && !selected.includes(id)) selected.push(id);
  }
  // 2) 부족하면 진료과 카탈로그의 기본 기관으로 채운다
  for (const id of departmentIds) {
    if (selected.length >= 4) break;
    if (!selected.includes(id)) selected.push(id);
  }

  const toCard = (id: string): SourceCard | null => {
    const def = SOURCE_DEF_BY_ID[id];
    if (!def) return null;
    const fromModel = tipById.get(id);
    const searchUrl = def.searchUrl(englishTerm, koreanName);
    const modelUrl = fromModel?.url ?? "";
    const hasDirectUrl = isDirectSourceUrl(modelUrl, def);
    return {
      id: def.id,
      name: def.name,
      nameKo: def.nameKo,
      org: def.org,
      kind: def.kind,
      domain: def.domain,
      tip: fromModel?.tip?.trim() ? fromModel.tip : def.defaultTip,
      url: hasDirectUrl ? modelUrl : searchUrl,
      isSearchFallback: !hasDirectUrl,
      searchUrl,
    };
  };

  const cards = selected
    .map(toCard)
    .filter((card): card is SourceCard => card !== null);

  // 3) 공통 의학 논문(PubMed) 1건은 항상 포함. 실제 PMID 연결·검증은 verify-sources.ts 에서 한다.
  const pubmedDef = SOURCE_DEF_BY_ID[PUBMED_SOURCE_ID];
  if (pubmedDef) {
    const pubTip = tipById.get(PUBMED_SOURCE_ID)?.tip?.trim();
    const searchUrl = pubmedDef.searchUrl(englishTerm);
    cards.push({
      id: pubmedDef.id,
      name: pubmedDef.name,
      nameKo: pubmedDef.nameKo,
      org: pubmedDef.org,
      kind: pubmedDef.kind,
      domain: pubmedDef.domain,
      tip: pubTip || pubmedDef.defaultTip,
      url: searchUrl,
      isSearchFallback: true,
      searchUrl,
    });
  }

  return cards.slice(0, 5);
}

/**
 * 모델·예시 데이터의 질환 설명 summary 를 방어적으로 정리한다.
 * 구조화 필드(emergencyWarning·causes·symptoms·treatments·prevention)는
 * 비어 있으면 키를 생략해 기존 캐시·응답과 같은 모양을 유지한다.
 */
export function buildDiseaseSummary(value: unknown): DiseaseSummary {
  const rec =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  const emergencyWarning = clampText(rec.emergencyWarning, 400);
  const causes = clampList(rec.causes, 4, 300);
  const symptoms = clampList(rec.symptoms, 5, 300);
  const treatments = clampList(rec.treatments, 4, 300);
  const prevention = clampList(rec.prevention, 4, 300);
  return {
    body: clampText(rec.body, 1500),
    points: clampList(rec.points, 6, 300),
    ...(emergencyWarning ? { emergencyWarning } : {}),
    ...(causes.length > 0 ? { causes } : {}),
    ...(symptoms.length > 0 ? { symptoms } : {}),
    ...(treatments.length > 0 ? { treatments } : {}),
    ...(prevention.length > 0 ? { prevention } : {}),
  };
}

export interface BuildResultMeta {
  origin: "example" | "gemini";
  cached: boolean;
  model?: string;
  generatedAt?: string;
}

/**
 * 모델 출력(또는 예시 데이터)을 화면용 MediMapResult 로 정규화한다.
 * 링크·추천 사이트 카드 등 결정적으로 만들 수 있는 값은 여기서 채운다.
 */
export function buildResult(
  query: string,
  model: ModelOutput,
  meta: BuildResultMeta,
): MediMapResult {
  const englishTerm = clampText(model.englishTerm, 160);
  const abbreviation = clampText(model.abbreviation, 24);
  const wordBreakdown = (Array.isArray(model.wordBreakdown) ? model.wordBreakdown : [])
    .map((part) => ({
      term: clampText(part?.term, 80),
      meaning: clampText(part?.meaning, 160),
      note: clampText(part?.note, 400),
    }))
    .filter((part) => part.term || part.meaning)
    .slice(0, 8);

  const modelTopDoctors = buildTopDoctors(model.topDoctors);
  const recommendedDepartment =
    clampText(model.recommendedDepartment, 40) ||
    modelTopDoctors[0]?.department ||
    "가정의학과";
  const koreanName = clampText(model.koreanName, 80) || clampText(query, 80);
  // 코드 레벨 최종 필터: recommendedDepartment와 무관한 진료과 의사를 제거한다.
  // (필터 후 0명이 되는 극단 케이스만 modelTopDoctors 원본 유지)
  const relevantTopDoctors =
    modelTopDoctors.length > 0
      ? filterTopDoctorsByDepartment(modelTopDoctors, recommendedDepartment)
      : [];
  const topDoctors =
    relevantTopDoctors.length > 0
      ? relevantTopDoctors
      : buildFallbackTopDoctors(recommendedDepartment, koreanName);
  const summary = buildDiseaseSummary(model.summary);

  return {
    query: clampText(query, 80),
    koreanName,
    englishTerm,
    abbreviation,
    pronunciation: clampText(model.pronunciation, 160),
    abbreviationPronunciation: clampText(model.abbreviationPronunciation, 80),
    ipa: clampText(model.ipa, 160),
    oneLiner: clampText(model.oneLiner, 300),
    summary,
    wordBreakdown,
    checklist: clampList(model.checklist, 8, 300),
    questions: clampList(model.questions, 8, 300),
    links: buildSearchLinks(englishTerm, abbreviation),
    sources: buildSourceCards(englishTerm, model.sourceTips, recommendedDepartment, koreanName),
    recommendedDepartment,
    departmentLinks: buildDepartmentLinks(recommendedDepartment),
    topDoctors,
    dietGuide: buildDietGuide(model.dietGuide),
    disclaimer: DISCLAIMER_TEXT,
    meta: {
      origin: meta.origin,
      cached: meta.cached,
      ...(meta.model ? { model: meta.model } : {}),
      generatedAt: meta.generatedAt ?? new Date().toISOString(),
    },
  };
}

export { SOURCE_DEF_BY_ID };
