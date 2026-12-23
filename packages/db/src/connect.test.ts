import { once } from "node:events";
import { createServer, connect, type AddressInfo, type Server } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";
import { afterEach, expect, it } from "vitest";
import { createDb, type Db } from "./index.ts";

/* Real Postgres (R-TEST-10) behind a small TCP proxy that can hold each new connection back, like a busy
   host or a waking Neon compute (#365). */
try {
  process.loadEnvFile(".env");
} catch {
  /* No .env (CI): DATABASE_URL comes from the environment. */
}
const target = new URL(process.env["DATABASE_URL"] ?? "");
const open: { db: Db; proxy: Server }[] = [];

async function proxied(delayMs: number) {
  let connections = 0;
  const proxy = createServer((client) => {
    connections += 1;
    client.pause();
    void sleep(delayMs).then(() => {
      const server = connect(Number(target.port || 5432), target.hostname);
      client.pipe(server).pipe(client);
      client.on("error", () => server.destroy());
      server.on("error", () => client.destroy());
      client.resume();
    });
  });
  proxy.listen(0, "127.0.0.1");
  await once(proxy, "listening");
  const url = new URL(target);
  url.host = `127.0.0.1:${String((proxy.address() as AddressInfo).port)}`;
  const db = createDb(url.toString());
  open.push({ db, proxy });
  return { db, connections: () => connections };
}

afterEach(async () => {
  for (const { db, proxy } of open.splice(0)) {
    await db.$disconnect();
    proxy.close();
  }
});

it("B5 a connection that takes 3 seconds to open still answers", async () => {
  const { db } = await proxied(3_000);
  await expect(db.$queryRaw`SELECT 1`).resolves.toBeDefined();
}, 10_000);

it("B5 an idle connection is reused after pg's default 10 seconds", async () => {
  const { db, connections } = await proxied(0);
  await db.$queryRaw`SELECT 1`;
  await sleep(11_000);
  await db.$queryRaw`SELECT 1`;
  expect(connections()).toBe(1);
}, 20_000);
