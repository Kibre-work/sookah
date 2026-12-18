/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  images: {
    qualities: [75, 90],
    // allow product photos stored in Supabase Storage
    remotePatterns: [
      {
        protocol: "https",
        hostname: "mvbtnuhmmxsptdzctdds.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },

  // photo uploads in forms (default limit is 1 MB)
  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },

  // lets you open the site through your computer's IP address
  // (needed for the live page updates, and for testing on your phone)
  allowedDevOrigins: ["192.168.1.203", "192.168.1.211"],
};

export default nextConfig;