import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "메디앙팡 - 쉬운 의학용어 & 병원 찾기",
    short_name: "메디앙팡",
    description: "병명·사진으로 영문 의학용어, 쉬운 한국어 해설, 주변 병원과 명의까지 한눈에",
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
