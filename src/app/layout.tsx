import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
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
