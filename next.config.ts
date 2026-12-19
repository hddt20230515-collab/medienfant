import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Wikimedia Commons 썸네일(upload.wikimedia.org / thumb.wikimedia.org)을
  // 일반 <img> 태그로 그대로 보여 줄 수 있도록 Next 이미지 최적화를 끈다.
  images: {
    unoptimized: true,
  },
  // Next.js 16 개발 모드에서 AGENTS.md 를 자동 생성하지 않도록 설정
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
