/* Sends a sign-in link to an email address (B6 item 4). */
export type SendLink = (to: string, link: string) => Promise<void>;

export type MailgunSettings = { apiKey: string; domain: string; region: "eu" | "us"; from: string };

const HOSTS = { eu: "https://api.eu.mailgun.net", us: "https://api.mailgun.net" } as const;
/* A slow Mailgun must not hold the request open for long. */
const TIMEOUT_MS = 10_000;

const text = (link: string) =>
  [
    "Hi,",
    "",
    "Use this link to sign in to Tixora:",
    link,
    "",
    "The link is valid for 15 minutes and works only once.",
    "If you didn't ask to sign in, ignore this email.",
    "",
    "Tixora",
  ].join("\n");

/* Mailgun's HTTP API with plain fetch, no SDK. A plain-text email without open or click tracking. `fetcher`
   is the network boundary; tests pass a fake. */
export function mailgunSender(settings: MailgunSettings, fetcher: typeof fetch = fetch): SendLink {
  const url = `${HOSTS[settings.region]}/v3/${encodeURIComponent(settings.domain)}/messages`;
  const authorization = `Basic ${Buffer.from(`api:${settings.apiKey}`).toString("base64")}`;
  return async (to, link) => {
    const body = new URLSearchParams({
      from: settings.from,
      to,
      subject: "Your Tixora sign-in link",
      text: text(link),
      "o:tracking": "no",
    });
    const res = await fetcher(url, {
      method: "POST",
      headers: { Authorization: authorization },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`Mailgun answered ${String(res.status)}`);
  };
}

/* Local runs and tests without MAILGUN_API_KEY: the link goes to the API log instead (never in production). */
export const logSender: SendLink = (to, link) => {
  console.log(`Sign-in link for ${to}: ${link}`);
  return Promise.resolve();
};
