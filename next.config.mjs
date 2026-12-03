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
    const raw = process.env.API_URL;
    if (!raw) return [];
    const api = raw.trim().replace(/^["']|["']$/g, "").replace(/\/+$/, "");
    if (!api) return [];
    return {
      beforeFiles: [
        { source: "/api/:path*", destination: `${api}/api/:path*` }
      ]
    };
  }
};

export default nextConfig;