import type { MailgunSettings } from "../modules/auth/mailgun.ts";

export const TEST_MAILGUN: MailgunSettings = {
  apiKey: "test-key-not-real",
  domain: "mg.example.no",
  region: "eu",
  from: "Tixora <no-reply@mg.example.no>",
};

type Sent = { url: string; method: string; authorization: string; form: URLSearchParams };

/* Mailgun at the HTTP boundary (B6): `fetcher` replaces the network for the real sender, keeps every request
   and answers with `status`. */
export function fakeMailgun(status = 200) {
  const sent: Sent[] = [];
  const fetcher: typeof fetch = (input, init) => {
    const headers = new Headers(init?.headers);
    sent.push({
      url: input instanceof Request ? input.url : input.toString(),
      method: init?.method ?? "GET",
      authorization: headers.get("Authorization") ?? "",
      form: init?.body instanceof URLSearchParams ? init.body : new URLSearchParams(),
    });
    return Promise.resolve(new Response(JSON.stringify({ message: "Queued. Thank you." }), { status }));
  };

  /* The token in the last link sent to `email`. */
  const tokenFor = (email: string) => {
    const mail = sent.findLast((s) => s.form.get("to") === email);
    return /token=([A-Za-z0-9_-]+)/.exec(mail?.form.get("text") ?? "")?.[1] ?? "";
  };

  return { sent, fetcher, tokenFor };
}
