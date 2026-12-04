/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  async rewrites() {
    let rawBackend = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    let target = rawBackend.trim().replace(/\/api\/v1\/?$/, '').replace(/\/+$/, '');
    if (target && !target.startsWith('http://') && !target.startsWith('https://')) {
      target = `https://${target}`;
    }
    console.log(`[Next.js Rewrites Proxy Target]: ${target}`);
    return [
      {
        source: '/api/:path*',
        destination: `${target}/api/:path*`,
      },
      {
        source: '/uploads/:path*',
        destination: `${target}/uploads/:path*`,
      }
    ];
  },
};

module.exports = nextConfig;
