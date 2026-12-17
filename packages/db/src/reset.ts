import { execFileSync } from "node:child_process";

/* R-MIG-9: wipes the local Docker database and migrates it again. Refuses any other database. */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
const LOCAL_PORT = "5433";

try {
  process.loadEnvFile("../../.env");
} catch {
  /* No .env: DATABASE_URL comes from the environment. */
}

const url = URL.parse(process.env["DATABASE_URL"] ?? "");
if (url === null || !LOCAL_HOSTS.has(url.hostname) || url.port !== LOCAL_PORT) {
  console.error(`db:reset only runs against the local Docker database (localhost:${LOCAL_PORT}).`);
  process.exit(1);
}

const compose = ["compose", "--file", "../../docker-compose.yml"];
const run = (command: string, args: string[]) => execFileSync(command, args, { stdio: "inherit" });

run("docker", [...compose, "down", "--volumes"]);
run("docker", [...compose, "up", "--detach", "--wait"]);
run("prisma", ["migrate", "deploy"]);
