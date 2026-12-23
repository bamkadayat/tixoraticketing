import { createHash, createSign, generateKeyPairSync, randomUUID } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";

export const TEST_GOOGLE_CLIENT = { clientId: "tixora-test-client", clientSecret: "test-only-not-a-secret" };
type Claims = Record<string, unknown>;

const base64url = (value: string | Buffer) => Buffer.from(value).toString("base64url");

/* Google at the HTTP boundary (B6 item 5): discovery, keys and a token endpoint that returns an ID token
   signed with a local key. It checks the client secret and the PKCE verifier like Google does. */
export async function startFakeGoogle() {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const kid = randomUUID();
  const codes = new Map<string, { challenge: string; claims: Claims }>();
  let issuer = "";

  const idToken = (claims: Claims) => {
    const now = Math.floor(Date.now() / 1000);
    const head = base64url(JSON.stringify({ alg: "RS256", typ: "JWT", kid }));
    const body = base64url(
      JSON.stringify({ iss: issuer, aud: TEST_GOOGLE_CLIENT.clientId, iat: now, exp: now + 300, ...claims }),
    );
    const signature = createSign("RSA-SHA256").update(`${head}.${body}`).sign(privateKey);
    return `${head}.${body}.${base64url(signature)}`;
  };

  async function token(req: IncomingMessage, res: ServerResponse) {
    let raw = "";
    for await (const chunk of req) raw += String(chunk);
    const form = new URLSearchParams(raw);
    const entry = codes.get(form.get("code") ?? "");
    const verifier = form.get("code_verifier") ?? "";
    const pkce = createHash("sha256").update(verifier).digest("base64url");
    if (
      entry === undefined ||
      pkce !== entry.challenge ||
      form.get("client_secret") !== TEST_GOOGLE_CLIENT.clientSecret
    ) {
      res.writeHead(400, { "Content-Type": "application/json" }).end('{"error":"invalid_grant"}');
      return;
    }
    codes.delete(form.get("code") ?? "");
    const body = {
      access_token: randomUUID(),
      token_type: "Bearer",
      expires_in: 300,
      id_token: idToken(entry.claims),
    };
    res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(body));
  }

  const json = (res: ServerResponse, body: unknown) =>
    res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(body));

  const server = createServer((req, res) => {
    if (req.url === "/.well-known/openid-configuration") {
      json(res, {
        issuer,
        authorization_endpoint: `${issuer}/auth`,
        token_endpoint: `${issuer}/token`,
        jwks_uri: `${issuer}/jwks`,
        response_types_supported: ["code"],
        subject_types_supported: ["public"],
        id_token_signing_alg_values_supported: ["RS256"],
        code_challenge_methods_supported: ["S256"],
      });
    } else if (req.url === "/jwks") {
      json(res, { keys: [{ ...publicKey.export({ format: "jwk" }), kid, alg: "RS256", use: "sig" }] });
    } else if (req.url === "/token" && req.method === "POST") {
      void token(req, res);
    } else {
      res.writeHead(404).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  issuer = `http://127.0.0.1:${String((server.address() as AddressInfo).port)}`;

  /* The user signs in at Google: a code for the authorization request in `authUrl`, whose ID token carries
     the request's nonce and these claims. */
  function approve(authUrl: string, claims: Claims) {
    const params = new URL(authUrl).searchParams;
    const code = randomUUID();
    codes.set(code, {
      challenge: params.get("code_challenge") ?? "",
      claims: { nonce: params.get("nonce"), ...claims },
    });
    return { code, state: params.get("state") ?? "" };
  }

  const close = () => new Promise((resolve) => server.close(resolve));
  return { issuer: new URL(issuer), approve, close };
}
