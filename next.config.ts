import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdf-to-img", "pdfjs-dist", "@prisma/adapter-pg", "pg"],
};

export default nextConfig;
