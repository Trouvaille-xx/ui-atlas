import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  outputFileTracingRoot: __dirname,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  experimental: {
    // 组件源码与提示词以纯文本形式经由服务端读取，避免被打包器改写。
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
