import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "메디앙팡 - 아이부터 어른까지 우리 가족 건강 길잡이",
    short_name: "메디앙팡",
    description:
      "아이부터 어른까지 우리 가족 증상·병명의 영문 의학용어, 쉬운 한국어 해설, 주변 병원과 명의까지 한눈에 (소아·어린이 주의점까지 세심하게)",
    start_url: "/",
    display: "standalone",
    background_color: "#F0FDFA",
    theme_color: "#14B8A6",
    icons: [
      {
        src: "/logo.png",
        sizes: "1024x1024",
        type: "image/png",
      },
    ],
  };
}
