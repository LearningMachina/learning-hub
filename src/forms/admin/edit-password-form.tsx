"use client";

import { updateUserPasswordAction, State } from "@/actions/UserActions";
import { Button } from "@/app/components/ui/button";
import { Label } from "@/app/components/ui/label";
import { Country } from "@/models/entities/Country";
import { KeyIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { useActionState } from "react";
import { User } from "@/models/entities/User";

export default function FormPassword({
  user,
  callbackUrl,
}: {
  user: User;
  callbackUrl?: string;
}) {
  const updateUserPasswordActionWithId = updateUserPasswordAction.bind(
    null,
    user.id_user,
  ); // null corresponds to this of the fonction.
  const initialState: State = { message: null, errors: {}, data: {} };
  const [state, formAction] = useActionState(
    updateUserPasswordActionWithId,
    initialState,
  );

  return (
    <form action={formAction}>
      <div className="rounded-md p-4 md:p-6 border border-border bg-card text-card-foreground">
        {/* Password and Password confirm */}
        <div className="grid md:grid-cols-2 gap-4">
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
        </div>

        {/* Show errors */}
        <div id="" aria-live="polite" aria-atomic="true">
          <p className="mt-2 text-sm text-red-500" key={state.message}>
            {state.message}
          </p>
        </div>
      </div>

      {/* Redirect To */}
      <input type="hidden" name="redirectTo" value={callbackUrl} />

      <div className="grid gap-4 grid-cols-2 mt-4">
        <Button className="p-0">
          <Link
            href="/admin/users"
            className="w-full m-0 py-1.5 no-underline! hover:text-background!"
          >
            Cancel
          </Link>
        </Button>
        <Button type="submit" className="cursor-pointer">
          Update Password
        </Button>
      </div>
    </form>
  );
}
