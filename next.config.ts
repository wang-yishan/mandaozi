import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ["**.*"],
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["better-sqlite3", "@libsql/client", "libsql"],
  async redirects() {
    // Keep legacy path redirects working both with and without locale prefix.
    const rules: Array<{ source: string; destination: string; permanent: boolean }> = [
      { source: "/kelas-intensive/:path*", destination: "/kelas-mandarin/:path*", permanent: false },
      { source: "/kelas-intensive", destination: "/kelas-mandarin", permanent: false },
      { source: "/home/:path*", destination: "/dashboard/:path*", permanent: false },
      { source: "/home", destination: "/dashboard", permanent: false },
      { source: "/world/:path*", destination: "/dashboard/world/:path*", permanent: false },
      { source: "/world", destination: "/dashboard/world", permanent: false },
      { source: "/practice/:path*", destination: "/dashboard/practice/:path*", permanent: false },
      { source: "/practice", destination: "/dashboard/practice", permanent: false },
      { source: "/mastery/:path*", destination: "/dashboard/mastery/:path*", permanent: false },
      { source: "/mastery", destination: "/dashboard/mastery", permanent: false },
      { source: "/roadmaps/:path*", destination: "/dashboard/roadmaps/:path*", permanent: false },
      { source: "/roadmaps", destination: "/dashboard/roadmaps", permanent: false },
      { source: "/dictionary/:path*", destination: "/dashboard/dictionary/:path*", permanent: false },
      { source: "/dictionary", destination: "/dashboard/dictionary", permanent: false },
      { source: "/my-classes/:path*", destination: "/dashboard/my-classes/:path*", permanent: false },
      { source: "/my-classes", destination: "/dashboard/my-classes", permanent: false },
    ];
    const locales = ["id", "en"];
    const localized = rules.flatMap((r) =>
      locales.map((l) => ({
        source: `/${l}${r.source}`,
        destination: `/${l}${r.destination}`,
        permanent: r.permanent,
      })),
    );
    return [...localized, ...rules];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET, POST, PUT, PATCH, DELETE, OPTIONS",
          },
          {
            key: "Access-Control-Allow-Headers",
            value: "Content-Type, Authorization, X-Requested-With",
          },
          { key: "Access-Control-Max-Age", value: "86400" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
