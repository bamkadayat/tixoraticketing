/* R-MIG-11: scripts that wipe or fill a database run only against the local Docker one (docker-compose.yml). */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
const LOCAL_PORT = "5433";

export function localDatabaseUrl(script: string): string {
  try {
    process.loadEnvFile("../../.env");
  } catch {
    /* No .env: DATABASE_URL comes from the environment. */
  }
  const value = process.env["DATABASE_URL"] ?? "";
  const url = URL.parse(value);
  if (url === null || !LOCAL_HOSTS.has(url.hostname) || url.port !== LOCAL_PORT) {
    console.error(`${script} only runs against the local Docker database (localhost:${LOCAL_PORT}).`);
    process.exit(1);
  }
  return value;
}

/* R-MIG-11: the one exception. The demo seed only inserts and skips rows that exist, so the manual "Seed demo
   data" workflow may run it against production by setting SEED_PRODUCTION=1 with that DATABASE_URL. */
export function demoSeedUrl(): string {
  const value = process.env["DATABASE_URL"];
  if (process.env["SEED_PRODUCTION"] === "1" && value) return value;
  return localDatabaseUrl("db:seed");
}
