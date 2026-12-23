import Link from "next/link";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";

/* Signed out: a way to sign in that comes back here, in place of the tabs. Not a redirect, so the sign-in
   page never bounces back and forth with this one. */
export function SignInPrompt() {
  return (
    <div className="mt-10">
      <EmptyState
        title="Sign in to see your tickets"
        description="Tickets you buy are linked to your email. Sign in with it to see them here."
        action={
          <Button asChild className="h-12 px-6 text-base font-semibold">
            <Link href="/sign-in?next=/tickets">Sign in</Link>
          </Button>
        }
      />
    </div>
  );
}
