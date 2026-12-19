"use client";

import { useCallback, useRef, useState } from "react";
import type { DepartmentLinks, Hospital, HospitalsApiResponse } from "@/lib/types";
import {
  AlertTriangleIcon,
  ExternalIcon,
  HospitalIcon,
  LocationIcon,
  PhoneIcon,
  RefreshIcon,
} from "./icons";

type FinderStatus = "idle" | "locating" | "loading" | "done" | "error";
type FinderMode = "nearby" | "region";

const MOONLIGHT_HOSPITAL_URL = "https://www.e-gen.or.kr/moonlight/main.do";
const MAX_REGION_LENGTH = 40;

interface HospitalFinderProps {
  department: string;
  koreanName: string;
  links: DepartmentLinks;
}

function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters <= 0) return "";
  if (meters < 1000) return `${Math.round(meters)}m`;
  return `${(meters / 1000).toFixed(meters < 10000 ? 1 : 0)}km`;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export default function HospitalFinder({ department, koreanName, links }: HospitalFinderProps) {
  const [status, setStatus] = useState<FinderStatus>("idle");
  const [mode, setMode] = useState<FinderMode>("nearby");
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [radius, setRadius] = useState(5000);
  const [searchedRegion, setSearchedRegion] = useState("");
  const [regionInput, setRegionInput] = useState("");
  const [regionError, setRegionError] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const requestSeq = useRef(0);

  const requestHospitals = useCallback((url: string, nextMode: FinderMode, region: string) => {
    const seq = ++requestSeq.current;
    setMode(nextMode);
    if (nextMode === "region") setSearchedRegion(region);
    setStatus("loading");
    setErrorMessage("");
    setHospitals([]);

    fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    })
      .then(async (response) => {
        let data: HospitalsApiResponse | null = null;
        try {
          data = (await response.json()) as HospitalsApiResponse;
        } catch {
          data = null;
        }
        return data;
      })
      .then((data) => {
        if (seq !== requestSeq.current) return;
        if (!data) {
          setStatus("error");
          setErrorMessage("서버 응답을 읽지 못했어요. 잠시 후 다시 시도해 주세요.");
          return;
        }
        if (!data.ok) {
          setStatus("error");
          setErrorMessage(data.error.message);
          return;
        }
        setHospitals(data.hospitals);
        setTotalCount(data.totalCount);
        // 지역명 검색은 radius 0을 돌려주므로, 현재 위치 안내 문구의 반경은 그대로 둔다.
        if (data.radius > 0) setRadius(data.radius);
        setStatus("done");
      })
      .catch(() => {
        if (seq !== requestSeq.current) return;
        setStatus("error");
        setErrorMessage("네트워크 연결을 확인한 뒤 다시 시도해 주세요.");
      });
  }, []);

  function findNearby() {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      requestSeq.current += 1;
      setMode("nearby");
      setStatus("error");
      setErrorMessage(
        "이 브라우저에서는 위치 기능을 쓸 수 없어요. 아래 '지역으로 찾기'나 카카오맵 검색을 이용해 주세요.",
      );
      return;
    }

    const seq = ++requestSeq.current;
    setMode("nearby");
    setStatus("locating");
    setErrorMessage("");
    setHospitals([]);

    try {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          if (seq !== requestSeq.current) return;
          const { latitude, longitude } = position.coords;
          const url = `/api/hospitals?lat=${encodeURIComponent(String(latitude))}&lng=${encodeURIComponent(
            String(longitude),
          )}&department=${encodeURIComponent(department)}`;
          requestHospitals(url, "nearby", "");
        },
        (error) => {
          if (seq !== requestSeq.current) return;
          setStatus("error");
          if (error.code === error.PERMISSION_DENIED) {
            setErrorMessage(
              "위치 권한이 거부되어 주변 병원을 찾을 수 없어요. 아래 '지역으로 찾기'에 지역명(예: 송도, 강남역, 평택)을 입력하거나 카카오맵 검색을 이용해 주세요.",
            );
          } else if (error.code === error.TIMEOUT) {
            setErrorMessage(
              "현재 위치를 확인하는 데 시간이 너무 오래 걸려요. 잠시 후 다시 시도하거나 아래 '지역으로 찾기'로 검색해 주세요.",
            );
          } else {
            setErrorMessage(
              "현재 위치를 확인하지 못했어요. 잠시 후 다시 시도하거나 아래 '지역으로 찾기'로 검색해 주세요.",
            );
          }
        },
        { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
      );
    } catch {
      setStatus("error");
      setErrorMessage(
        "현재 위치를 확인하지 못했어요. 아래 '지역으로 찾기'나 카카오맵 검색을 이용해 주세요.",
      );
    }
  }

  function runRegionSearch(region: string) {
    setRegionError("");
    const url = `/api/hospitals?region=${encodeURIComponent(region)}&department=${encodeURIComponent(department)}`;
    requestHospitals(url, "region", region);
  }

  function findRegion() {
    const region = regionInput.normalize("NFC").replace(/\s+/g, " ").trim();
    if (!region) {
      setRegionError("지역명을 입력해 주세요. 예: 송도, 강남역, 평택");
      return;
    }
    if ([...region].length > MAX_REGION_LENGTH) {
      setRegionError(`지역명은 ${MAX_REGION_LENGTH}자 이내로 입력해 주세요.`);
      return;
    }
    runRegionSearch(region);
  }

  function retry() {
    if (mode === "region" && searchedRegion) {
      runRegionSearch(searchedRegion);
    } else {
      findNearby();
    }
  }

  const busy = status === "locating" || status === "loading";
  const regionBusy = busy && mode === "region";
  const buttonLabel =
    status === "locating"
      ? "현재 위치 확인 중…"
      : busy && mode === "nearby"
        ? "주변 병원 찾는 중…"
        : status === "done" || status === "error"
          ? `📍 내 주변 ${department} 다시 찾기`
          : `📍 내 주변 ${department} 찾기`;
  const isRegionResult = mode === "region" && Boolean(searchedRegion);

  return (
    <div className="mt-4">
      {/* 위치 정보 활용 안내 (위치 권한 버튼 위) */}
      <p className="mb-2 flex items-start gap-1.5 text-sm font-semibold leading-relaxed text-ink-800">
        <LocationIcon className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
        현재 위치는 주변 병원 검색에만 쓰이며 저장되지 않습니다.
      </p>

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={findNearby}
          disabled={busy}
          className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-ink-700 to-mint-600 px-4 text-base font-extrabold text-white shadow-sm shadow-ink-700/15 transition hover:from-ink-800 hover:to-mint-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2 sm:w-auto sm:flex-1"
        >
          <LocationIcon className="h-4 w-4" />
          {buttonLabel}
        </button>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">
        현재 위치를 확인해 반경 {Math.round(radius / 1000)}km 안의 {department} 병원을 가까운 순서로 찾아요.
      </p>

      {/* 지역명으로 찾기 — 위치 권한 없이도 사용할 수 있어요 */}
      <div className="mt-3 rounded-2xl border border-mint-200 bg-mint-50/50 p-3.5">
        <label htmlFor="hospital-region" className="block text-sm font-bold text-ink-800">
          위치 권한 없이 지역명으로 찾기
        </label>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            findRegion();
          }}
          className="mt-1.5 flex items-center gap-2"
        >
          <div className="relative min-w-0 flex-1">
            <LocationIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mint-600" />
            <input
              id="hospital-region"
              type="search"
              name="region"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              maxLength={MAX_REGION_LENGTH}
              value={regionInput}
              onChange={(event) => {
                setRegionInput(event.target.value);
                if (regionError) setRegionError("");
              }}
              placeholder="지역명 입력 (예: 송도, 강남역, 평택)"
              className="h-12 w-full rounded-xl border border-mint-300 bg-white pl-9 pr-3 text-base text-ink-900 shadow-sm shadow-ink-700/5 outline-none transition placeholder:text-slate-600 focus:border-mint-500 focus:ring-4 focus:ring-mint-100"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-mint-600 px-4 text-base font-bold text-white shadow-sm shadow-sky-700/15 transition hover:from-sky-700 hover:to-mint-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2"
          >
            {regionBusy ? "찾는 중…" : "지역으로 찾기"}
          </button>
        </form>
        {regionError ? (
          <p role="alert" className="mt-1.5 text-sm font-semibold text-rose-600">
            {regionError}
          </p>
        ) : null}
      </div>

      {status === "done" ? (
        <div className="mt-4">
          {hospitals.length > 0 ? (
            <>
              <p className="text-base font-bold text-ink-900">
                {isRegionResult
                  ? `${searchedRegion} 주변 ${department} 병원`
                  : `가까운 ${department} 병원`}{" "}
                {hospitals.length}곳
                {totalCount > hospitals.length ? (
                  <span className="font-medium text-slate-700">
                    {" "}
                    · {isRegionResult ? "총" : `반경 ${Math.round(radius / 1000)}km 내 총`}{" "}
                    {totalCount}곳
                  </span>
                ) : null}
              </p>
              <ol className="mt-2.5 space-y-2.5">
                {hospitals.map((hospital) => {
                  const distanceText = formatDistance(hospital.distance);
                  const phoneHref = hospital.phone.replace(/[^0-9+]/g, "");
                  return (
                    <li
                      key={hospital.id}
                      className="rounded-2xl border border-mint-200 bg-mint-50/60 p-4"
                    >
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-br from-ink-700 to-mint-600"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                            <h4 className="text-lg font-extrabold text-ink-900">
                              {hospital.name}
                            </h4>
                            {distanceText ? (
                              <span className="rounded-full bg-mint-50 px-2.5 py-1 text-sm font-bold text-ink-800 ring-1 ring-mint-300">
                                {distanceText}
                              </span>
                            ) : null}
                          </div>
                          {hospital.category ? (
                            <p className="mt-0.5 text-sm text-slate-700">{hospital.category}</p>
                          ) : null}
                          {hospital.address ? (
                            <p className="mt-1 text-[15px] leading-relaxed text-slate-700">
                              {hospital.address}
                            </p>
                          ) : null}
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {hospital.phone && phoneHref ? (
                              <a
                                href={`tel:${phoneHref}`}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-mint-500 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-mint-600 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2"
                              >
                                <PhoneIcon className="h-3.5 w-3.5" />
                                전화 걸기 · {hospital.phone}
                              </a>
                            ) : null}
                            {hospital.placeUrl && isHttpUrl(hospital.placeUrl) ? (
                              <a
                                href={hospital.placeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-mint-300 bg-white px-3.5 py-2 text-sm font-bold text-ink-800 shadow-sm transition hover:border-mint-500 hover:bg-mint-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2"
                              >
                                <ExternalIcon className="h-3.5 w-3.5" />
                                카카오맵에서 위치 보기
                              </a>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </>
          ) : (
            <div className="rounded-2xl border border-mint-200 bg-mint-50 p-4 text-base leading-relaxed text-ink-800">
              {isRegionResult
                ? `'${searchedRegion}' 주변에서 '${department}' 검색 결과가 없어요. 지역명을 더 넓게(예: 인천, 서울 강남) 입력하거나 아래 카카오맵에서 찾아보세요.`
                : `반경 ${Math.round(radius / 1000)}km 안에 '${department}' 검색 결과가 없어요. 아래 카카오맵에서 더 넓은 범위로 찾아보세요.`}
            </div>
          )}
          <p className="mt-2 flex items-start gap-1.5 text-sm leading-relaxed text-slate-700">
            <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" />
            주변 병원 정보는 카카오맵 장소 검색 결과예요. 실제 진료 가능 여부·진료시간·예약은 병원에 직접
            확인하세요.
          </p>
        </div>
      ) : null}

      {status === "error" ? (
        <div
          role="alert"
          className="mt-4 rounded-2xl border border-amber-300/80 bg-amber-50 p-4 text-[15px] leading-relaxed text-amber-950"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div className="min-w-0 flex-1">
              <p className="font-bold">{errorMessage}</p>
              <p className="mt-1 text-amber-900">
                아래 &lsquo;{koreanName}&rsquo; 추천 진료과({department}) 지도 검색은 바로 열 수 있어요.
              </p>
              <button
                type="button"
                onClick={retry}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-amber-700 active:scale-95"
              >
                <RefreshIcon className="h-3.5 w-3.5" />
                다시 시도
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 달빛어린이병원 (야간·휴일 소아진료) 바로가기 */}
      <div className="mt-4">
        <a
          href={MOONLIGHT_HOSPITAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start gap-3 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-amber-50 p-4 transition hover:border-indigo-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 ring-1 ring-indigo-200">
            <HospitalIcon className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1 text-base font-extrabold text-ink-900 group-hover:text-ink-700">
              🌙 달빛어린이병원 (야간·휴일 소아진료)
              <ExternalIcon className="h-4 w-4 text-slate-600" />
            </span>
            <span className="mt-1 block text-sm text-slate-700">
              야간·휴일에 아이가 갑자기 아플 때 진료 가능한 달빛어린이병원을 보건복지부 안내에서 확인해요.
            </span>
          </span>
        </a>
      </div>

      <div className="mt-4">
        <a
          href={links.kakaoMap}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start gap-3 rounded-2xl border border-mint-200 bg-mint-50/60 p-4 transition hover:border-mint-300 hover:bg-mint-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-500 ring-1 ring-mint-200">
            <LocationIcon className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1 text-base font-extrabold text-ink-900 group-hover:text-ink-700">
              카카오맵에서 &lsquo;{department}&rsquo; 검색
              <ExternalIcon className="h-4 w-4 text-slate-600" />
            </span>
            <span className="mt-1 block text-sm text-slate-700">
              내 주변 병원 검색을 쓸 수 없을 때도 바로 이동할 수 있어요.
            </span>
          </span>
        </a>
      </div>
    </div>
  );
}
