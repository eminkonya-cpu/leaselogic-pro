import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Yerel geliştirme "N" rozeti (Route / Turbopack menüsü). Canlı sitede zaten yok.
  devIndicators: false,
  env: {
    NEXT_PUBLIC_ENABLE_PROMO_PAGE:
      process.env.NEXT_PUBLIC_ENABLE_PROMO_PAGE ?? "true",
  },
};

export default nextConfig;
