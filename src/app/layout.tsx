import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://medienfant.vercel.app"),
  title: {
    default: "메디앙팡 MediEnfant · 병명을 영문 의학용어와 쉬운 해설로",
    template: "%s | 메디앙팡 MediEnfant",
  },
  description:
    "한국어 병명을 입력하면 쉬운 한국어 해설, 추천 진료과와 내 주변 병원, 참고용 국내 주요 의료진 '명의', 표준 영문 의학용어·약어·발음, 사진으로 찾는 병명 후보, 믿을 수 있는 영문 의료 사이트를 한 번에 보여 주는 참고용 건강 정보 도구입니다.",
  keywords: [
    "메디앙팡",
    "MediEnfant",
    "의학용어",
    "영문 병명",
    "쉬운 의학 해설",
    "약어",
    "건강 정보",
    "내 주변 병원",
    "명의",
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
    title: "메디앙팡 MediEnfant — 아이 증상·병명 쉬운 해설 & 주변 병원 찾기",
    description:
      "병명 입력이나 사진 업로드만으로 쉬운 한국어 해설, 내 주변 병원, 국내 명의와 식단·생활 관리 팁까지 한눈에 확인하세요.",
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
    title: "메디앙팡 MediEnfant — 아이 증상·병명 쉬운 해설 & 주변 병원 찾기",
    description:
      "병명 입력이나 사진 업로드만으로 쉬운 한국어 해설, 내 주변 병원, 국내 명의와 식단·생활 관리 팁까지 한눈에 확인하세요.",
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
      </body>
    </html>
  );
}
