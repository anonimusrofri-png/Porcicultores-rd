import type { NextConfig } from "next";

// En desarrollo, permite el host del preview cuando se define la variable.
// En producción no tiene efecto.
const allowedDevOrigins = process.env.NEXT_ALLOWED_DEV_ORIGINS
  ? process.env.NEXT_ALLOWED_DEV_ORIGINS.split(",").map((host) => host.trim()).filter(Boolean)
  : [];

const nextConfig: NextConfig = {
  allowedDevOrigins,
};

export default nextConfig;
