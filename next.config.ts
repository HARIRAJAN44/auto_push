import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enables static export for GitHub Pages
  output: 'export',
  // Since your repository name is auto_push, GitHub Pages will host it at /auto_push/
  basePath: '/auto_push',
  assetPrefix: '/auto_push/',
  // GitHub Pages doesn't support Next.js image optimization API
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
