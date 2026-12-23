import type { Db } from "@tixora/db";
import { emailSignInRequestSchema, type Role } from "@tixora/shared";

export type SignIn = { email: string; name?: string; provider: "email" | "google"; subject: string };

/* Where a sign-in lands when the link or the start of the sign-in named no page. */
export const ROLE_HOME: Record<Role, string> = {
  attendee: "/tickets",
  organizer: "/organizer",
  owner: "/owner/operations",
};

/* B6-AC4: a `next` that isn't a path on the web app is dropped, so the sign-in falls back to the role's home. */
export const safeNext = (next: unknown) => emailSignInRequestSchema.shape.next.safeParse(next).data ?? null;

/* B6 items 2, 4 and 5, ADR-007: the account for a verified email, created on first sign-in as an attendee
   (named after the email's local part when the provider gives no name). Keeps the login method, marks the
   email verified, and makes emails in OWNER_EMAILS owners on every sign-in (B6-AC5); nothing else grants it.
   Callers must have verified the email. */
export async function signInUser(
  db: Db,
  ownerEmails: readonly string[],
  sign: SignIn,
): Promise<{ id: string; role: Role }> {
  const email = sign.email.toLowerCase();
  const owner = ownerEmails.includes(email);
  const name = sign.name ?? email.slice(0, email.indexOf("@"));
  const now = new Date();
  const user = await db.user.upsert({
    where: { email },
    create: { email, name, role: owner ? "owner" : "attendee", emailVerifiedAt: now },
    update: owner ? { role: "owner" } : {},
    select: { id: true, role: true, name: true, emailVerifiedAt: true },
  });
  if (user.emailVerifiedAt === null || user.name === null) {
    await db.user.update({
      where: { id: user.id },
      data: { emailVerifiedAt: user.emailVerifiedAt ?? now, name: user.name ?? name },
      select: { id: true },
    });
  }
  await db.loginMethod.upsert({
    where: { provider_subject: { provider: sign.provider, subject: sign.subject } },
    create: { userId: user.id, provider: sign.provider, subject: sign.subject },
    update: {},
    select: { id: true },
  });
  return { id: user.id, role: user.role };
}
