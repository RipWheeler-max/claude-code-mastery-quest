/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 静态导出配置（可选）
  // output: 'export',
  // 图片优化配置
  images: {
    domains: [],
    unoptimized: false,
  },
  // 环境变量
  env: {
    APP_NAME: 'Claude Code Mastery Quest',
    APP_VERSION: '1.0.0',
  },
};

module.exports = nextConfig;