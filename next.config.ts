import type { NextConfig } from "next";
import { isStaticExport } from "./lib/build-mode";
import { accraSlug, previousAccraSlug } from "./lib/accra-project";
const staticExport = isStaticExport();
const config: NextConfig = {
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1"],
  ...(staticExport
    ? {
        output: "export" as const,
        distDir: ".next-static",
        trailingSlash: true,
        images: {
          unoptimized: true,
          remotePatterns: [
            {
              protocol: "https",
              hostname: "cdn.sanity.io",
              pathname: "/images/**",
            },
          ],
        },
      }
    : {
        async redirects() {
          return [{ source: `/work/${previousAccraSlug}`, destination: `/work/${accraSlug}`, permanent: true }];
        },
        async rewrites() {
          return {
            fallback: [
              { source: "/admin/:path*", destination: "/admin/index.html" },
            ],
          };
        },
        images: {
          remotePatterns: [
            {
              protocol: "https",
              hostname: "cdn.sanity.io",
              pathname: "/images/**",
            },
          ],
        },
        async headers() {
          return [
            {
              source: "/:path*",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                {
                  key: "Referrer-Policy",
                  value: "strict-origin-when-cross-origin",
                },
                {
                  key: "Permissions-Policy",
                  value: "camera=(), microphone=(), geolocation=()",
                },
              ],
            },
          ];
        },
      }),
};
export default config;
