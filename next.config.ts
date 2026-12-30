import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** These used to be pages; they are now sections of the home page. */
  async redirects() {
    return ["experience", "projects", "skills", "about", "contact"].map((id) => ({
      source: `/${id}`,
      destination: `/#${id}`,
      permanent: false,
    }));
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "gcdnb.pbrd.co",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
