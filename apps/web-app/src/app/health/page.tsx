import type { Metadata } from "next";
import { connection } from "next/server";

export const metadata: Metadata = { title: "Health – Tixora" };

const apiUrl = process.env["API_URL"] ?? "http://localhost:4000";
const version = process.env["APP_VERSION"] ?? "dev";

type Health = { api: string; database: string };

async function checkHealth(): Promise<Health> {
  /* Check on every request, never at build time. */
  await connection();
  try {
    const res = await fetch(`${apiUrl}/api/v1/health`, { signal: AbortSignal.timeout(4000) });
    const body: unknown = await res.json();
    const dbUp = typeof body === "object" && body !== null && "database" in body && body.database === "ok";
    return { api: "ok", database: dbUp ? "ok" : "not reachable" };
  } catch {
    return { api: "not reachable", database: "unknown" };
  }
}

export default async function HealthPage() {
  const health = await checkHealth();
  return (
    <main id="main" tabIndex={-1}>
      <h1>Health</h1>
      <p>API: {health.api}</p>
      <p>Database: {health.database}</p>
      <p>Version: {version}</p>
    </main>
  );
}
