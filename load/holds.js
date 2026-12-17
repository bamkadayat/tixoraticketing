/* B2-AC5 (ADR-002, Q-047): 500 buyers try to hold one ticket each of a 100-ticket tier at the same moment.
   Exactly 100 must get a hold and 400 SOLD_OUT; the thresholds fail the run otherwise. Locally, with the API
   running on port 4000 (nothing installed; k6 runs in Docker):

   pnpm db:seed:load
   docker run --rm -i -e API=http://host.docker.internal:4000 \
     grafana/k6:2.4.0@sha256:d41bb79cd8de5a7ad619b53570e3712633e8bff0937010a5c6c57a4747e7a276 run - < load/holds.js

   Run pnpm db:seed:load again before every run: it resets the stock and removes the old holds and keys. */
import { check } from "k6";
import exec from "k6/execution";
import http from "k6/http";
import { Counter } from "k6/metrics";

const BUYERS = 500;
const TICKETS = 100;
const API = __ENV.API || "http://localhost:4000";
const body = JSON.stringify({
  eventId: "load-test",
  dateId: "load-test-d1",
  lines: [{ tierId: "load-test-t1", quantity: 1 }],
});

const held = new Counter("holds_created");
const soldOut = new Counter("holds_sold_out");
const other = new Counter("holds_other");
const serverErrors = new Counter("server_errors");
/* SOLD_OUT is an expected answer here, so http_req_failed counts only the rest. */
http.setResponseCallback(http.expectedStatuses(201, 409));

/* Every buyer is ready before the first request, then all 500 send once. */
export const options = {
  scenarios: {
    buyers: { executor: "shared-iterations", vus: BUYERS, iterations: BUYERS, maxDuration: "60s" },
  },
  thresholds: {
    holds_created: [`count==${TICKETS}`],
    holds_sold_out: [`count==${BUYERS - TICKETS}`],
    holds_other: ["count==0"],
    server_errors: ["count==0"],
    checks: ["rate==1"],
  },
};

export default function () {
  const res = http.post(`${API}/api/v1/holds`, body, {
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": `load-test-buyer-${exec.vu.idInTest}`,
    },
  });
  const created = res.status === 201;
  const isSoldOut = res.status === 409 && res.json("code") === "SOLD_OUT";
  check(res, { "a hold or SOLD_OUT": () => created || isSoldOut });
  /* Every counter gets a sample, so a threshold on 0 is checked, not skipped. */
  held.add(created ? 1 : 0);
  soldOut.add(isSoldOut ? 1 : 0);
  other.add(created || isSoldOut ? 0 : 1);
  serverErrors.add(res.status >= 500 ? 1 : 0);
}
