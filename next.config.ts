import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'export',
  // GitHub Pages sirve el repo en /KimmothyPortfolio; el homelab, en la raíz (variable vacía)
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default config;
