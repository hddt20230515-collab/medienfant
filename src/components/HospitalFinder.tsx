"use client";

import { useState } from "react";
import type { DepartmentLinks, Hospital, HospitalsApiResponse } from "@/lib/types";
import {
  AlertTriangleIcon,
  ExternalIcon,
  GlobeIcon,
  LocationIcon,
  PhoneIcon,
  RefreshIcon,
} from "./icons";

type FinderStatus = "idle" | "locating" | "loading" | "done" | "error";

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
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [radius, setRadius] = useState(5000);
  const [errorMessage, setErrorMessage] = useState("");

  function findNearby() {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setStatus("error");
      setErrorMessage(
        "이 브라우저에서는 위치 기능을 쓸 수 없어요. 아래 카카오맵·네이버지도 검색을 이용해 주세요.",
      );
      return;
    }

    setStatus("locating");
    setErrorMessage("");
    setHospitals([]);

    try {
      navigator.geolocation.getCurrentPosition(
        (position) => {
        setStatus("loading");
        const { latitude, longitude } = position.coords;
        const url = `/api/hospitals?lat=${encodeURIComponent(String(latitude))}&lng=${encodeURIComponent(
          String(longitude),
        )}&department=${encodeURIComponent(department)}`;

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
            setRadius(data.radius);
            setStatus("done");
          })
          .catch(() => {
            setStatus("error");
            setErrorMessage("네트워크 연결을 확인한 뒤 다시 시도해 주세요.");
          });
      },
      (error) => {
        setStatus("error");
        if (error.code === error.PERMISSION_DENIED) {
          setErrorMessage(
            "위치 권한이 거부되어 주변 병원을 찾을 수 없어요. 브라우저·기기 설정에서 위치 권한을 허용하거나 아래 지도 검색을 이용해 주세요.",
          );
        } else if (error.code === error.TIMEOUT) {
          setErrorMessage(
            "현재 위치를 확인하는 데 시간이 너무 오래 걸려요. 잠시 후 다시 시도하거나 아래 지도 검색을 이용해 주세요.",
          );
        } else {
          setErrorMessage(
            "현재 위치를 확인하지 못했어요. 잠시 후 다시 시도하거나 아래 지도 검색을 이용해 주세요.",
          );
        }
        },
        { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
      );
    } catch {
      setStatus("error");
      setErrorMessage(
        "현재 위치를 확인하지 못했어요. 아래 카카오맵·네이버지도 검색을 이용해 주세요.",
      );
    }
  }

  const busy = status === "locating" || status === "loading";
  const buttonLabel =
    status === "locating"
      ? "현재 위치 확인 중…"
      : status === "loading"
        ? "주변 병원 찾는 중…"
        : status === "done" || status === "error"
          ? `📍 내 주변 ${department} 다시 찾기`
          : `📍 내 주변 ${department} 찾기`;

  return (
    <div className="mt-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={findNearby}
          disabled={busy}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-ink-700 to-mint-600 px-4 text-sm font-extrabold text-white shadow-sm shadow-ink-700/15 transition hover:from-ink-800 hover:to-mint-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2 sm:w-auto sm:flex-1"
        >
          <LocationIcon className="h-4 w-4" />
          {buttonLabel}
        </button>
      </div>
      <p className="mt-1.5 text-[11px] leading-relaxed text-ink-700/50">
        현재 위치를 확인해 반경 {Math.round(radius / 1000)}km 안의 {department} 병원을 가까운 순서로 찾아요.
        위치 정보는 병원 검색에만 쓰이고 저장하지 않아요.
      </p>

      {status === "done" ? (
        <div className="mt-4">
          {hospitals.length > 0 ? (
            <>
              <p className="text-[13px] font-bold text-ink-800">
                가까운 {department} 병원 {hospitals.length}곳
                {totalCount > hospitals.length ? (
                  <span className="font-medium text-ink-700/50"> · 반경 {Math.round(radius / 1000)}km 내 총 {totalCount}곳</span>
                ) : null}
              </p>
              <ol className="mt-2.5 space-y-2.5">
                {hospitals.map((hospital, index) => {
                  const distanceText = formatDistance(hospital.distance);
                  const phoneHref = hospital.phone.replace(/[^0-9+]/g, "");
                  return (
                    <li
                      key={hospital.id}
                      className="rounded-2xl border border-mint-200 bg-mint-50/60 p-4"
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-ink-700 to-mint-600 text-[11px] font-extrabold text-white">
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                            <h4 className="text-[15px] font-extrabold text-ink-900">
                              {hospital.name}
                            </h4>
                            {distanceText ? (
                              <span className="rounded-full bg-mint-50 px-2 py-0.5 text-[11px] font-bold text-ink-700 ring-1 ring-mint-200">
                                {distanceText}
                              </span>
                            ) : null}
                          </div>
                          {hospital.category ? (
                            <p className="mt-0.5 text-[11px] text-slate-400">{hospital.category}</p>
                          ) : null}
                          {hospital.address ? (
                            <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                              {hospital.address}
                            </p>
                          ) : null}
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {hospital.phone && phoneHref ? (
                              <a
                                href={`tel:${phoneHref}`}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-mint-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-mint-600 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2"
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
                                className="inline-flex items-center gap-1.5 rounded-xl border border-mint-200 bg-white px-3 py-1.5 text-xs font-bold text-ink-700 shadow-sm transition hover:border-mint-300 hover:bg-mint-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500 focus-visible:ring-offset-2"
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
            <div className="rounded-2xl border border-mint-200 bg-mint-50 p-4 text-sm leading-relaxed text-ink-800/80">
              반경 {Math.round(radius / 1000)}km 안에 &apos;{department}&apos; 검색 결과가 없어요. 아래
              카카오맵·네이버지도에서 더 넓은 범위로 찾아보세요.
            </div>
          )}
          <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-700/50">
            <AlertTriangleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            주변 병원 정보는 카카오맵 장소 검색 결과예요. 실제 진료 가능 여부·진료시간·예약은 병원에 직접
            확인하세요.
          </p>
        </div>
      ) : null}

      {status === "error" ? (
        <div
          role="alert"
          className="mt-4 rounded-2xl border border-amber-300/80 bg-amber-50 p-4 text-[13px] leading-relaxed text-amber-950"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div className="min-w-0 flex-1">
              <p className="font-bold">{errorMessage}</p>
              <p className="mt-1 text-amber-900/80">
                아래 &lsquo;{koreanName}&rsquo; 추천 진료과({department}) 지도 검색은 바로 열 수 있어요.
              </p>
              <button
                type="button"
                onClick={findNearby}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-amber-700 active:scale-95"
              >
                <RefreshIcon className="h-3.5 w-3.5" />
                다시 시도
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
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
            <span className="flex items-center gap-1 text-sm font-extrabold text-ink-900 group-hover:text-ink-700">
              카카오맵에서 &lsquo;{department}&rsquo; 검색
              <ExternalIcon className="h-3.5 w-3.5 text-slate-400" />
            </span>
            <span className="mt-1 block text-[11px] text-slate-400">
              내 주변 병원 검색을 쓸 수 없을 때도 바로 이동할 수 있어요.
            </span>
          </span>
        </a>

        <a
          href={links.naverMap}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start gap-3 rounded-2xl border border-mint-200 bg-mint-50/60 p-4 transition hover:border-mint-300 hover:bg-mint-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-500"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-mint-600 ring-1 ring-mint-200">
            <GlobeIcon className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1 text-sm font-extrabold text-ink-900 group-hover:text-ink-700">
              네이버지도에서 &lsquo;{department}&rsquo; 검색
              <ExternalIcon className="h-3.5 w-3.5 text-slate-400" />
            </span>
            <span className="mt-1 block text-[11px] text-slate-400">
              지도 앱이나 다른 지도를 쓸 때 이용해 보세요.
            </span>
          </span>
        </a>
      </div>
    </div>
  );
}
