
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Generate a minimal production server for VPS deployment.
  output: "standalone",

  async redirects() {
    // Legacy public URLs that have a verified equivalent in the new site.
    // Keep these explicit. Do not redirect unrelated legacy content to the homepage.
    return [
      {
        source: "/contact-us",
        destination: "/en/contact",
        permanent: true,
      },

      {
        source: "/chairmans-message",
        destination: "/en/leadership-messages",
        permanent: true,
      },
      {
        source: "/vice-chairmans-message",
        destination: "/en/leadership-messages",
        permanent: true,
      },
      {
        source: "/chief-advisors-message",
        destination: "/en/leadership-messages",
        permanent: true,
      },
      {
        source: "/principals-message",
        destination: "/en/leadership-messages",
        permanent: true,
      },
      {
        source: "/kcmsc-2026/our-team/junior-teacher",
        destination: "/en/teachers?wing=Junior%20Wing",
        permanent: true,
      },
      {
        source: "/kcmsc-2026/our-team/senior-teacher",
        destination: "/en/teachers?wing=Senior%20Wing",
        permanent: true,
      },
      {
        source: "/kcmsc-2026/our-team/administration",
        destination: "/en/teachers?wing=Administration",
        permanent: true,
      },
      {
        source: "/notice",
        destination: "/en/notices",
        permanent: true,
      },
      {
        source: "/category/notice",
        destination: "/en/notices",
        permanent: true,
      },
      {
        source: "/career-2026",
        destination: "/en/careers",
        permanent: true,
      },
      {
        source: "/events",
        destination: "/en/events",
        permanent: true,
      },
      {
        source: "/admission",
        destination: "/en/admissions",
        permanent: true,
      },
    ];
  },

  async headers() {
    const contentSecurityPolicy = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https:",
      "media-src 'self' blob: https:",
      "frame-src 'self' https://www.google.com https://maps.google.com https://www.youtube.com https://www.youtube-nocookie.com",
      "worker-src 'self' blob:",
      "upgrade-insecure-requests",
    ].join("; ");

    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy,
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
        ],
      },
    ];
  },

  experimental: {
    serverActions: {
      // The admission certificate validator allows files up to 5 MB.
      bodySizeLimit: "6mb",
    },
  },

  images: {
    // Add the eventual blob/CDN storage domain here when configured.
    remotePatterns: [],
  },
};

export default nextConfig;
