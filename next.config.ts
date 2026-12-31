import type { NextConfig } from "next";

const scriptSrc = [
  "'self'",
  "'unsafe-inline'",
  "https://www.youtube.com",
  "https://www.youtube-nocookie.com",
  "https://s.ytimg.com",
  ...(process.env.NODE_ENV !== "production" ? ["'unsafe-eval'"] : []),
].join(" ");

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src ${scriptSrc}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://i.ytimg.com https://img.youtube.com",
  "font-src 'self'",
  "media-src 'self'",
  "connect-src 'self' https://www.youtube.com https://www.youtube-nocookie.com",
  "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const longCacheHeaders = [
  { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
];

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["@electric-sql/pglite", "nodemailer"],
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/catalog/salon-services-catalog.pdf",
        headers: [{ key: "Content-Disposition", value: "inline" }],
      },
      {
        source: "/presentation/scissor-room-aesthetics-pmu.pdf",
        headers: [{ key: "Content-Disposition", value: "inline" }],
      },
      { source: "/videos/:path*", headers: longCacheHeaders },
      { source: "/audio/:path*", headers: longCacheHeaders },
      { source: "/images/:path*", headers: longCacheHeaders },
      { source: "/logo-light.png", headers: longCacheHeaders },
      { source: "/logo-dark.png", headers: longCacheHeaders },
      { source: "/favicon.ico", headers: longCacheHeaders },
    ];
  },
};

export default nextConfig;
