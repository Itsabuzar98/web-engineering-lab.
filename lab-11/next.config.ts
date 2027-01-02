import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pg", "argon2"],

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy-Report-Only",
            value: "require-trusted-types-for 'script'",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
