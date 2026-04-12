"use client";

import Logo from "@/app/components/common/logo";
import { Button } from "@/app/components/ui/button2";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import Link from "next/link";
import { sendResetPasswordEmailAction, State } from "@/actions/UserActions";
import { useActionState } from "react";

export default function ForgotPasswordForm() {
  const initialState: State = { message: null, errors: {}, data: {} };
  const [state, formAction] = useActionState(
    sendResetPasswordEmailAction,
    initialState,
  );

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
          <h1 className="mb-1 mt-4 text-xl font-semibold">Recover Password</h1>
          <p className="text-sm">Enter your email to receive a reset link</p>
        </div>

        <div className="mt-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="block text-sm">
              Email
            </Label>
            <Input
              type="email"
              required
              name="email"
              id="email"
              placeholder="name@example.com"
            />
          </div>
          {/* Show errors */}
          <div id="" aria-live="polite" aria-atomic="true">
            <p className="mt-2 text-sm text-red-500" key={state.message}>
              {state.message}
            </p>
          </div>

          <Button className="w-full">Send Reset Link</Button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-muted-foreground text-sm">
            We'll send you a link to reset your password.
          </p>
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
