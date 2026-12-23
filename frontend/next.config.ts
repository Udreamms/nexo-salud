import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL ?? "http://localhost:4000";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ["@nexo/shared"],
  async redirects() {
    // Landings de campaña (HTML estático en public/landing). Usan enlaces relativos
    // (cotiza.html, index.html), por eso se sirven con su index.html explícito.
    return [
      { source: "/landing/simple", destination: "/landing/simple/index.html", permanent: false },
      { source: "/landing/con-planes", destination: "/landing/con-planes/index.html", permanent: false },
    ];
  },
  async rewrites() {
    // La web llama a /api/* en su propio dominio y Next lo reenvía al backend (sin CORS).
    return {
      // La portada pública es la landing simple de campañas (formulario de 3 pasos y testimonios).
      // El sitio Next.js anterior queda en /inicio.
      beforeFiles: [{ source: "/", destination: "/landing/simple/index.html" }],
      afterFiles: [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default config;
