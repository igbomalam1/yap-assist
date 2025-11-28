/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      { source: '/stats', destination: '/api/analytics/stats' },
      { source: '/users', destination: '/api/users' },
      { source: '/auth/verify', destination: '/api/auth/verify' },
    ]
  },
}

export default nextConfig
