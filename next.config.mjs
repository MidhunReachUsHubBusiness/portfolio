const adminOrigin =
  process.env.ADMIN_ORIGIN?.trim() || "http://localhost:3001";
const frameAncestors =
  adminOrigin.includes("localhost") || adminOrigin.includes("127.0.0.1")
    ? "'self' http://localhost:3001 http://127.0.0.1:3001"
    : `'self' ${adminOrigin}`;

export default {
  devIndicators: false,
  transpilePackages: ["@portfolio/cms"],
  experimental: { cpus: 2 },
  async headers() {
    return [
      {
        source: "/preview",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `frame-ancestors ${frameAncestors}`,
          },
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
    ];
  },
};
