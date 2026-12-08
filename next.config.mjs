/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com"
      },
      {
        protocol: "https",
        hostname: "images.pexels.com"
      }
    ]
  },
  async rewrites() {
    // Only proxy /api on Vercel (the frontend). On the backend (Render) we must
    // serve /api locally, otherwise API_URL pointing at ourselves loops forever.
    if (!process.env.VERCEL) return [];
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