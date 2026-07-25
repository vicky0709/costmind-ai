import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // Allows JavaScript execution for React, Next.js HMR, and Clerk
              `script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval'" : ""} https://*.clerk.accounts.dev https://*.clerk.com`,
              "connect-src 'self' https: http: wss: ws:",
              // CRITICAL FOR ANIMATIONS: Allows Framer Motion / CSS inline style updates
              "style-src 'self' 'unsafe-inline' 'unsafe-hashes' https:",
              "img-src * 'self' data: blob: https: http:",
              "font-src * 'self' data: https: http:",
              "media-src * 'self' data: blob: https: http:",
              "worker-src 'self' blob:",
              "frame-src 'self' https://*.clerk.accounts.dev https://*.clerk.com",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
