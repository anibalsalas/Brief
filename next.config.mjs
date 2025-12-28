/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Enable the app router (./src/app). This is true by default in Next.js 14,
  // but we leave it explicit to document the intended architecture.
  experimental: {
    appDir: true
  }
};

export default nextConfig;