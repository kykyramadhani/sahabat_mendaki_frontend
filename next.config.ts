import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactCompiler: true,
  // A stray package-lock.json in the parent folder confuses root detection.
  turbopack: { root: __dirname },
};

export default nextConfig;
