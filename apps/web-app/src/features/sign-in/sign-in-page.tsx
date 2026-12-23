import { AccentHeading } from "@/components/common/accent-heading";
import { ErrorState } from "@/components/common/error-state";
import { SignInOptions } from "@/features/sign-in/sign-in-options";
import { safeNext, signInError } from "@/features/sign-in/sign-in-url";

type SignInPageProps = {
  next: string | string[] | undefined;
  error: string | string[] | undefined;
};

/* Mockup 00 without BankID (Q-035). The terms and privacy pages don't exist yet, so they are plain
   text until their routes are decided (F10-AC5, open question in #312). */
export function SignInPage({ next, error }: SignInPageProps) {
  const problem = signInError(error);
  return (
    <div className="mx-auto w-full max-w-md pt-6 pb-16 text-center md:pt-12">
      <AccentHeading as="h1" light="Sign in to" accent="Tixora" />
      <p className="mt-3 text-lg text-muted">Attendees, organizers and the Tixora team all sign in here.</p>
      {problem === null ? null : (
        <div className="mt-8">
          <ErrorState title={problem.title} description={problem.description} />
        </div>
      )}
      <SignInOptions next={safeNext(next)} />
      <p className="mt-8 text-sm text-muted">By continuing you accept the terms and the privacy policy.</p>
    </div>
  );
}
