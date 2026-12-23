import { Prisma, type Db } from "@tixora/db";
import { Router, type Request, type Response } from "express";
import * as oidc from "openid-client";
import { REQUEST_ID_HEADER } from "../../middleware/request-id.ts";
import { saveState, takeState } from "./google-state.ts";
import { startSession, type CookieSettings } from "./session.ts";
import { ROLE_HOME, safeNext, signInUser, type SignIn } from "./sign-in.ts";

/* issuer is https://accounts.google.com; tests point it at a local fake provider. stateSecret signs the
   state cookie (COOKIE_SECRET). */
export type GoogleSettings = {
  issuer: URL;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  stateSecret: string;
};
type Settings = {
  webOrigin: string;
  cookie: CookieSettings;
  ownerEmails: readonly string[];
  google: GoogleSettings | null;
};

/* Discovery runs on the first sign-in, not at startup, so the API starts without reaching Google. A failed
   discovery is tried again on the next sign-in. */
function googleConfig({ issuer, clientId, clientSecret }: GoogleSettings) {
  let config: Promise<oidc.Configuration> | null = null;
  return () => {
    config ??= oidc
      .discovery(issuer, clientId, undefined, oidc.ClientSecretPost(clientSecret), {
        /* Only the local fake provider in tests is plain HTTP; the library marks this deprecated on purpose. */
        /* eslint-disable-next-line @typescript-eslint/no-deprecated */
        execute: issuer.protocol === "http:" ? [oidc.allowInsecureRequests] : [],
      })
      .catch((error: unknown) => {
        config = null;
        throw error;
      });
    return config;
  };
}

type Google = GoogleSettings & { config: () => Promise<oidc.Configuration> };
type Ctx = Omit<Settings, "google"> & { db: Db; google: Google };

const isUniqueViolation = (err: unknown) =>
  err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";

/* B6 item 5: the account already linked to this Google subject, even if its Google email changed; else the
   account for the verified email (linking Google, ADR-007), else a new one. Two first sign-ins for one
   email at the same instant can collide on the unique email; the second try finds the first one's row. */
async function googleUser({ db, ownerEmails }: Ctx, sign: SignIn) {
  const linked = await db.loginMethod.findUnique({
    where: { provider_subject: { provider: "google", subject: sign.subject } },
    select: { user: { select: { id: true, role: true, email: true } } },
  });
  if (linked !== null && linked.user.email !== sign.email.toLowerCase()) return linked.user;
  try {
    return await signInUser(db, ownerEmails, sign);
  } catch (err) {
    if (!isUniqueViolation(err)) throw err;
    return signInUser(db, ownerEmails, sign);
  }
}

async function start(ctx: Ctx, req: Request, res: Response) {
  const { google, cookie } = ctx;
  const verifier = oidc.randomPKCECodeVerifier();
  const state = {
    state: oidc.randomState(),
    nonce: oidc.randomNonce(),
    verifier,
    next: safeNext(req.query["next"]),
  };
  const url = oidc.buildAuthorizationUrl(await google.config(), {
    redirect_uri: google.redirectUri,
    scope: "openid email profile",
    code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
    code_challenge_method: "S256",
    state: state.state,
    nonce: state.nonce,
  });
  saveState(res, google.stateSecret, cookie.secure, state);
  res.redirect(303, url.href);
}

async function callback(ctx: Ctx, req: Request, res: Response) {
  const { db, google, cookie } = ctx;
  const saved = takeState(req, res, google.stateSecret, cookie.secure);
  if (req.query["error"] === "access_denied") {
    res.redirect(303, `${ctx.webOrigin}/sign-in?error=cancelled`);
    return;
  }
  if (saved === null) throw new Error("The Google state cookie is missing, forged or expired");
  /* openid-client checks the state, the PKCE verifier, the ID token's signature, issuer, audience and nonce. */
  const tokens = await oidc.authorizationCodeGrant(
    await google.config(),
    new URL(req.originalUrl, google.redirectUri),
    { pkceCodeVerifier: saved.verifier, expectedState: saved.state, expectedNonce: saved.nonce },
  );
  const claims = tokens.claims();
  /* ADR-007: only a verified email may sign in, since it links to an existing account with that email. */
  if (claims?.email_verified !== true || typeof claims.email !== "string") {
    throw new Error("Google did not return a verified email");
  }
  const user = await googleUser(ctx, {
    email: claims.email,
    ...(typeof claims["name"] === "string" ? { name: claims["name"] } : {}),
    provider: "google",
    subject: claims.sub,
  });
  await startSession(db, cookie, res, user.id);
  res.redirect(303, `${ctx.webOrigin}${saved.next ?? ROLE_HOME[user.role]}`);
}

export function googleRouter(db: Db, { webOrigin, cookie, ownerEmails, google }: Settings): Router {
  const ctx =
    google === null
      ? null
      : { db, webOrigin, cookie, ownerEmails, google: { ...google, config: googleConfig(google) } };
  /* Any failure goes to the log with the request ID; the browser only learns that Google is unavailable. */
  const route =
    (step: (ctx: Ctx, req: Request, res: Response) => Promise<void>) =>
    async (req: Request, res: Response) => {
      try {
        if (ctx === null) throw new Error("Google sign-in is not set up");
        await step(ctx, req, res);
      } catch (error) {
        const cause = error instanceof Error ? error : new Error(String(error));
        console.error(
          JSON.stringify({
            level: "error",
            requestId: res.get(REQUEST_ID_HEADER),
            path: req.path,
            error: cause.name,
            message: cause.message,
          }),
        );
        res.redirect(303, `${webOrigin}/sign-in?error=unavailable`);
      }
    };

  return Router().get("/auth/google/start", route(start)).get("/auth/google/callback", route(callback));
}
