import { execFileSync } from "node:child_process";
import { localDatabaseUrl } from "./local-database.ts";

/* R-MIG-9: wipes the local Docker database and migrates it again. Refuses any other database. */
localDatabaseUrl("db:reset");

const compose = ["compose", "--file", "../../docker-compose.yml"];
const run = (command: string, args: string[]) => execFileSync(command, args, { stdio: "inherit" });

run("docker", [...compose, "down", "--volumes"]);
run("docker", [...compose, "up", "--detach", "--wait"]);
run("prisma", ["migrate", "deploy"]);
