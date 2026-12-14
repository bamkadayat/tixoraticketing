import type { Metadata } from "next";
import { connection } from "next/server";

export const metadata: Metadata = { title: "Health – Tixora" };

const apiUrl = process.env["API_URL"] ?? "http://localhost:4000";

async function apiIsUp(): Promise<boolean> {
  await connection(); // check on every request, never at build time
  try {
    const res = await fetch(`${apiUrl}/api/v1/health`, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}

export default async function HealthPage() {
  const up = await apiIsUp();
  return (
    <main>
      <h1>Health</h1>
      <p>API: {up ? "ok" : "not reachable"}</p>
    </main>
  );
}
