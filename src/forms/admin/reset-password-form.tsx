"use client";

import { resetPasswordAction, State } from "@/actions/UserActions";
import { Button } from "@/app/components/ui/button";
import { Label } from "@/app/components/ui/label";
import { Country } from "@/models/entities/Country";
import { KeyIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { useActionState } from "react";
import { User } from "@/models/entities/User";
import Logo from "@/app/components/common/logo";

export default function ResetPasswordForm({
  token,
  callbackUrl,
}: {
  token?: string;
  callbackUrl?: string;
}) {
  const initialState: State = { message: null, errors: {}, data: {} };
  const [state, formAction] = useActionState(resetPasswordAction, initialState);

  return (
    <form
      action={formAction}
      className="bg-muted m-auto h-fit w-full max-w-sm overflow-hidden rounded-[calc(var(--radius)+.125rem)] border shadow-md shadow-zinc-950/5 dark:[--color-muted:var(--color-zinc-900)]"
    >
      <div className="bg-card -m-px rounded-[calc(var(--radius)+.125rem)] border p-8 pb-6">
        <div className="text-center">
          <Link href="/" aria-label="go home" className="mx-auto block w-fit">
            <Logo />
          </Link>
          <h1 className="mb-1 mt-4 text-xl font-semibold">
            Welcome back! Sign in to continue
          </h1>
        </div>

        <div className="mt-6 space-y-6">
          {/* Password */}
          <div className="space-y-2 relative">
            <Label htmlFor="password" className="block text-sm">
              Password
            </Label>
            <input
              type="password"
              name="password"
              placeholder="Enter password"
              id="password"
              className="input sz-md variant-mixed pl-6 peer block w-full cursor-pointer rounded-md border border-border bg-background text-foreground py-2 text-sm outline-2 transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
              aria-describedby="password-error"
            />
            <KeyIcon className="pointer-events-none absolute left-1 top-12 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground peer-focus:text-foreground" />
            <div id="password-error" aria-live="polite" aria-atomic="true">
              {state.errors?.password &&
                state.errors.password.map((error: string) => (
                  <p className="m-0! text-sm text-red-500" key={error}>
                    {error}
                  </p>
                ))}
            </div>
          </div>

          {/* Password confirm */}
          <div className="space-y-2 relative">
            <Label htmlFor="password_confirm" className="block text-sm">
              Confirm Password
            </Label>
            <input
              className="pl-6 peer block w-full cursor-pointer rounded-md border border-border bg-background text-foreground py-2 text-sm outline-2 transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
              id="password_confirm"
              type="password"
              name="password_confirm"
              placeholder="Enter password confirm"
              aria-describedby="confirm-error"
            />
            <KeyIcon className="pointer-events-none absolute left-1 top-12 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground peer-focus:text-foreground" />
            <div id="confirm-error" aria-live="polite" aria-atomic="true">
              {state.errors?.password_confirm &&
                state.errors.password_confirm.map((error: string) => (
                  <p className="m-0! text-sm text-red-500" key={error}>
                    {error}
                  </p>
                ))}
            </div>
          </div>

          {/* Show errors */}
          <div id="" aria-live="polite" aria-atomic="true">
            <p className="mt-2 text-sm text-red-500" key={state.message}>
              {state.message}
            </p>
          </div>

          {/* Redirect To */}
          <input type="hidden" name="redirectTo" value={callbackUrl} />
          <input type="hidden" name="token" value={token} />

          <Button type="submit" className="w-full cursor-pointer">
            Reset Password
          </Button>
        </div>
      </div>

      <div className="p-3">
        <p className="text-accent-foreground text-center text-sm">
          Remembered your password?
          <Button variant="link" className="px-2">
            <Link href="/login">Log in</Link>
          </Button>
        </p>
      </div>
    </form>
  );
}
