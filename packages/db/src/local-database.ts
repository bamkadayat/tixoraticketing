/* R-MIG-9: scripts that wipe or fill a database run only against the local Docker one (docker-compose.yml). */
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
