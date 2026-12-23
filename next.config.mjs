/** @type {import('next').NextConfig} */
const nextConfig = {
  // Replaces the old vercel.json rewrite: /api/* -> backend
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${
          process.env.BACKEND_URL ??
          "http://property-env.eba-dhsg3mry.ap-south-1.elasticbeanstalk.com"
        }/:path*`,
      },
    ];
  },
};

export default nextConfig;
