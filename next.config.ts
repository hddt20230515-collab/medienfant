import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Next.js 16 개발 모드에서 AGENTS.md 를 자동 생성하지 않도록 설정
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
