import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://medienfant.vercel.app"),
  title: {
    default: "메디앙팡 MediEnfant · 아이부터 어른까지 우리 가족 증상·병명 쉬운 해설",
    template: "%s | 메디앙팡 MediEnfant",
  },
  description:
    "아이부터 어른까지, 우리 가족의 증상·병명을 입력하면 쉬운 한국어 해설, 추천 진료과와 내 주변 병원, 참고용 국내 주요 의료진 '명의', 표준 영문 의학용어, 사진으로 찾는 병명 후보, 진료과별 국내외 전문 자료를 한 번에 보여 주는 참고용 건강 정보 도구입니다. 소아·어린이 증상은 탈수·고열·호흡곤란 등 특히 주의할 점까지 세심하게 안내합니다.",
  alternates: {
    canonical: "/",
  },
  keywords: [
    "메디앙팡",
    "MediEnfant",
    "의학용어",
    "영문 병명",
    "쉬운 의학 해설",
    "건강 정보",
    "내 주변 병원",
    "명의",
    "소아 건강",
    "어린이 증상",
    "가족 건강",
  ],
  applicationName: "메디앙팡 MediEnfant",
  appleWebApp: {
    capable: true,
    title: "메디앙팡",
    statusBarStyle: "default",
  },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "https://medienfant.vercel.app",
    siteName: "메디앙팡 MediEnfant",
    title: "메디앙팡 MediEnfant — 아이부터 어른까지, 우리 가족 증상·병명 쉬운 해설 & 주변 병원 찾기",
    description:
      "아이부터 어른까지 우리 가족의 증상·병명을 쉬운 한국어로 해설하고, 내 주변 병원과 국내 명의, 식단·생활 관리 팁까지 한눈에 확인하세요. 소아·어린이 주의점까지 세심하게 챙깁니다.",
    images: [
      {
        url: "/logo.png",
        width: 1024,
        height: 1024,
        alt: "메디앙팡 아기 의사 로고",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "메디앙팡 MediEnfant — 아이부터 어른까지, 우리 가족 증상·병명 쉬운 해설 & 주변 병원 찾기",
    description:
      "아이부터 어른까지 우리 가족의 증상·병명을 쉬운 한국어로 해설하고, 내 주변 병원과 국내 명의, 식단·생활 관리 팁까지 한눈에 확인하세요. 소아·어린이 주의점까지 세심하게 챙깁니다.",
    images: ["/logo.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f4c5c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-dvh bg-mint-50 font-sans text-ink-900 antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
