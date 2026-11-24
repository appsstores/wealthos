import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export lets us bundle 100% of WealthOS offline inside both the
  // Android Capacitor .aab/.apk and Windows Electron .exe, while also
  // deploying cleanly to Vercel.
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
