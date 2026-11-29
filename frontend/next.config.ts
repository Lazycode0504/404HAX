import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep default server/Vercel output (no `output: 'export'`) so missing routes return genuine HTTP 404.
};

export default nextConfig;
