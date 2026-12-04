// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["ts", "tsx"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "via.placeholder.com", // ここに外部ドメインを追加
      },
      {
        protocol: "https",
        hostname: "cnamzbamcnofbmmuyozh.supabase.co",
      },
    ],
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.resolve.alias["msw/browser"] = false;
    }
    return config;
  },
};

module.exports = nextConfig;
