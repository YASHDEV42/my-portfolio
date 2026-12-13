import createNextIntlPlugin from "next-intl/plugin"

/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
]

const nextConfig = {
  images: {
    // AVIF where the browser supports it, WebP otherwise.
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    // YSHAI was renamed to Yasdah; keep old case-study links working.
    return [
      {
        source: "/:locale(en|tr|ar)/work/yshai",
        destination: "/:locale/work/yasdah",
        permanent: true,
      },
    ]
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }]
  },
}

const withNextIntl = createNextIntlPlugin()

export default withNextIntl(nextConfig)
