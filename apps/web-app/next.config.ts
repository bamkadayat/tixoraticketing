import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Standalone output for the Docker image (ADR-006). The tracing root is the monorepo root. */
  output: "standalone",
  outputFileTracingRoot: path.join(import.meta.dirname, "../.."),
  /* No generated AGENTS.md: CLAUDE.md already sends agents to the bundled Next.js docs. Both
     settings write to that file during `next dev`: agentRules (docs rules) and agentUpgrade
     (upgrade reminders, on by default). */
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
