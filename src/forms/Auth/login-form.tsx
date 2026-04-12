"use client";

import {
  authenticateCredentialsAction,
  authenticateGitHubAction,
  authenticateGoogleAction,
} from "@/actions/AuthActions";
import { Button } from "@/app/components/ui/button2";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import Logo from "@/app/components/common/logo";
import { ArrowRightIcon } from "@heroicons/react/20/solid";
import {
  AtSymbolIcon,
  ExclamationCircleIcon,
  KeyIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";

export default function LoginForm() {
  const searchParams = useSearchParams();
  // Get the callback URL from the search parameters in the URL like (/login?callbackUrl=/dashboard), defaulting to "/redirect" if not provided
  const callbackUrl = searchParams.get("callbackUrl") || "/redirect";

  const [errorMessage, formAction, isPending] = useActionState(
    authenticateCredentialsAction,
    undefined,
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
          <h1 className="mb-1 mt-4 text-xl font-semibold">
            Welcome back! Sign in to continue
          </h1>
        </div>

        <div className="mt-6 space-y-6">
          <div className="space-y-2 relative">
            <Label htmlFor="email" className="block text-sm">
              Email
            </Label>
            <Input
              type="email"
              required
              name="email"
              placeholder="Enter your email address"
              id="email"
              className="pl-8"
            />
            <AtSymbolIcon className="pointer-events-none absolute left-2 top-11 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
          </div>

          <div className="space-y-0.5 relative">
            <div className="flex items-center justify-between">
              <Label htmlFor="pwd" className="text-sm">
                Password
              </Label>
              <Button asChild variant="link" size="sm">
                <Link
                  href="/forgot-password"
                  className="link intent-info variant-ghost text-sm"
                >
                  Forgot your Password ?
                </Link>
              </Button>
            </div>
            <Input
              type="password"
              required
              name="password"
              placeholder="Enter password"
              id="password"
              className="input sz-md variant-mixed pl-8"
            />
            <KeyIcon className="pointer-events-none absolute left-2 top-12 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
          </div>

          <input type="hidden" name="redirectTo" value={callbackUrl} />

          <Button className="w-full" aria-disabled={isPending}>
            {isPending ? "Signing in..." : "Sign In"}
            <ArrowRightIcon className="h-5 w-5 text-background" />
          </Button>
          <div
            className="flex items-end space-x-1"
            aria-live="polite"
            aria-atomic="true"
          >
            {errorMessage && (
              <>
                <ExclamationCircleIcon className="h-5 w-5 text-red-500" />
                <p className="text-sm text-red-500">{errorMessage}</p>
              </>
            )}
          </div>
        </div>

        <div className="my-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <hr className="border-dashed" />
          <span className="text-muted-foreground text-xs">
            Or continue With
          </span>
          <hr className="border-dashed" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => authenticateGitHubAction()}
          >
            <Image
              src="/auth/github.svg"
              alt="GitHub Logo"
              width={18}
              height={18}
              className="mr-2 bg-foreground rounded-full p-0.5"
            />
            <span>GitHub</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={authenticateGoogleAction}
          >
            <Image
              src="/auth/google.svg"
              alt="Google Logo"
              width={16}
              height={16}
              className="mr-2"
            />
            <span>Google</span>
          </Button>
        </div>
      </div>

      <div className="p-3">
        <p className="text-accent-foreground text-center text-sm">
          Don't have an account ?
          <Button asChild variant="link" className="px-2">
            <Link href="/sign-up">Create account</Link>
          </Button>
        </p>
      </div>
    </form>
  );
}
