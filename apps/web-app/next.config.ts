import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Standalone output for the Docker image (ADR-006). The tracing root is the monorepo root. */
  output: "standalone",
  outputFileTracingRoot: path.join(import.meta.dirname, "../.."),
};

export default nextConfig;
