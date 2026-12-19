import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function IconBase({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.4-3.4" />
    </IconBase>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </IconBase>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </IconBase>
  );
}

export function ExternalIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M14 4h6v6" />
      <path d="M20 4 11 13" />
      <path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
    </IconBase>
  );
}

export function ImageIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m21 15-4.5-4.5L6 20" />
    </IconBase>
  );
}

export function GlobeIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
    </IconBase>
  );
}

export function SparklesIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m12 3 1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8L5.5 9.5l4.8-1.7L12 3Z" />
      <path d="m18.5 15 .7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z" />
    </IconBase>
  );
}

export function AlertTriangleIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3.6 2.9 19a1.6 1.6 0 0 0 1.4 2.4h15.4a1.6 1.6 0 0 0 1.4-2.4L12 3.6Z" />
      <path d="M12 9.5v4.6" />
      <circle cx="12" cy="17.6" r="0.7" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

export function SpeakerIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18 6a8.5 8.5 0 0 1 0 12" />
    </IconBase>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M20 11a8 8 0 0 0-14.3-4.3L4 8.5" />
      <path d="M4 4v4.5h4.5" />
      <path d="M4 13a8 8 0 0 0 14.3 4.3L20 15.5" />
      <path d="M20 20v-4.5h-4.5" />
    </IconBase>
  );
}

/** 유튜브 로고 모양 아이콘 (채워진 사각형 + 재생 삼각형은 투명하게 뚫림) */
export function YouTubeIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6 4.9h12a4.4 4.4 0 0 1 4.4 4.4v5.4a4.4 4.4 0 0 1-4.4 4.4H6a4.4 4.4 0 0 1-4.4-4.4V9.3A4.4 4.4 0 0 1 6 4.9Zm4.1 4v6.2L15.7 12l-5.6-3.1Z"
      />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </IconBase>
  );
}

export function BookOpenIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 6.5C10 4.8 7 4.3 3.5 4.8v13.4c3.5-.5 6.5 0 8.5 1.8 2-1.8 5-2.3 8.5-1.8V4.8C17 4.3 14 4.8 12 6.5Z" />
      <path d="M12 6.5v13.5" />
    </IconBase>
  );
}

export function ScissorsIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="6" cy="18" r="2.5" />
      <path d="M8.2 7.8 20 19" />
      <path d="M8.2 16.2 20 5" />
    </IconBase>
  );
}

export function ListChecksIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m3 7 2 2 4-4" />
      <path d="m3 17 2 2 4-4" />
      <path d="M13 7h8" />
      <path d="M13 17h8" />
    </IconBase>
  );
}

export function MessageIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4.5 5.5h15A1.5 1.5 0 0 1 21 7v9a1.5 1.5 0 0 1-1.5 1.5h-7.8L7 21v-3.5H4.5A1.5 1.5 0 0 1 3 16V7a1.5 1.5 0 0 1 1.5-1.5Z" />
    </IconBase>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8 7.5 9.5 4.4-1.5 7.5-4.9 7.5-9.5V6L12 3Z" />
      <path d="m9 12 2.2 2.2 4.3-4.2" />
    </IconBase>
  );
}

export function CameraIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 8.5h2.6l1.4-2h8l1.4 2H20a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V10A1.5 1.5 0 0 1 4 8.5Z" />
      <circle cx="12" cy="13.5" r="3.4" />
    </IconBase>
  );
}

export function PhotoIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m21 15-4.5-4.5L6 20" />
      <path d="M14 19.5 17.5 16" />
    </IconBase>
  );
}

export function LocationIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 21s6.5-5.4 6.5-11a6.5 6.5 0 1 0-13 0c0 5.6 6.5 11 6.5 11Z" />
      <circle cx="12" cy="10" r="2.3" />
    </IconBase>
  );
}

export function PhoneIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6.5 3.5h3l1.4 3.6-2 1.5a11.5 11.5 0 0 0 6.5 6.5l1.5-2 3.6 1.4v3a1.7 1.7 0 0 1-1.9 1.7C10.4 18.6 5.4 13.6 4.8 5.4A1.7 1.7 0 0 1 6.5 3.5Z" />
    </IconBase>
  );
}

export function HospitalIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 20.5V8.5l8-4.5 8 4.5v12" />
      <path d="M2.5 20.5h19" />
      <path d="M10 11h4" />
      <path d="M12 9v4" />
      <path d="M9.5 20.5v-3.5h5v3.5" />
    </IconBase>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m9 5.5 6.5 6.5L9 18.5" />
    </IconBase>
  );
}

/** 잎사귀 아이콘 — 음식·식단 가이드 섹션 제목용 */
export function LeafIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5 19C5 10.5 10.5 4.5 20 4c.8 8.8-4.2 14.8-13 15" />
      <path d="M5 19c2.2-5.2 5.4-8.5 9.5-10.5" />
    </IconBase>
  );
}

/** 밥그릇 아이콘 — 추천 음식·식단 팁용 */
export function BowlIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0Z" />
      <path d="M8.5 8.5c0-1.6 1-2.2 1-3.8" />
      <path d="M12.5 8.5c0-1.6 1-2.2 1-3.8" />
      <path d="M16.5 8.5c0-1.2.8-1.8.8-2.8" />
    </IconBase>
  );
}

/** 사과 아이콘 — 추천 과일·수분용 */
export function AppleIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 8.2c-1.4-1.4-4.4-1.5-5.9 1-1.6 2.6-.6 6.8 1.5 9.4 1.2 1.5 2.7 1.4 4.4.7 1-.4 1.9-.4 2.9 0 1.7.7 3.2.8 4.4-.7 2.1-2.6 3.1-6.8 1.5-9.4-1.5-2.5-4.4-2.4-5.8-1" />
      <path d="M12 8.2c0-2 1.4-3.5 3.4-4" />
    </IconBase>
  );
}

/** 집 아이콘 — 생활 관리 팁용 */
export function HomeIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 11 12 4l8 7" />
      <path d="M6 9.5V20h12V9.5" />
      <path d="M10 20v-5h4v5" />
    </IconBase>
  );
}
