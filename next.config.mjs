/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com"
      }
    ]
  },
  async rewrites() {
    const api = process.env.API_URL;
    if (!api) return [];
    return {
      beforeFiles: [
        { source: "/api/:path*", destination: `${api}/api/:path*` }
      ]
    };
  }
};

export default nextConfig;