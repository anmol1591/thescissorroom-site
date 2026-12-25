import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "nodemailer"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
