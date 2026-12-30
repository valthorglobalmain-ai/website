// Resolve the release mode once at build time for server and client parity.
const requestedMode = process.env.VALTHOR_LEGAL_MODE ??
  (process.env.VERCEL_ENV === "production" ? "live" : "off");
const legalMode =
  requestedMode === "live"
    ? "live"
    : requestedMode === "preview" &&
        process.env.VERCEL_ENV !== "production" &&
        process.env.RENDER_GIT_BRANCH !== "main"
      ? "preview"
      : "off";

export default {
  env: { NEXT_PUBLIC_LEGAL_COMPLIANCE_MODE: legalMode },
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          ...(legalMode === "preview"
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : []),
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};
