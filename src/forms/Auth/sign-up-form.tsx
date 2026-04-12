"use client";

import { createUserAction, State } from "@/actions/UserActions";
import { Button } from "@/app/components/ui/button2";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import Logo from "@/app/components/common/logo";
import { ArrowRightIcon } from "@heroicons/react/20/solid";
import {
  AtSymbolIcon,
  KeyIcon,
  UserCircleIcon,
  UserMinusIcon,
  UserPlusIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { GENDER, GENDER_LABELS } from "@/models/entities/User";

type Props = {
  role: number;
};

export default function SignUpForm({ role }: Props) {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/redirect";

  //Pass the creator rink to the Server Action so we can create the right user in the database:
  const createUserActionWithRole = createUserAction.bind(null, role);
  const initialState: State = { message: null, errors: {}, data: {} };
  const [state, formAction, isPending] = useActionState(
    createUserActionWithRole,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="bg-muted m-auto h-fit w-full max-w-lg overflow-hidden rounded-[calc(var(--radius)+.125rem)] border shadow-md shadow-zinc-950/5 dark:[--color-muted:var(--color-zinc-900)]"
    >
      <div className="bg-card -m-px rounded-[calc(var(--radius)+.125rem)] border p-4 pb-6">
        <div className="text-center">
          <Link href="/" aria-label="go home" className="mx-auto block w-fit">
            <Logo />
          </Link>
          <h1 className=" mb-1 mt-2 text-md font-semibold">
            Create an Account to get started
          </h1>
        </div>

        <div className="mt-4 space-y-2">
          {/* Gender */}
          <div>
            <fieldset>
              <legend className="mb-2 block text-sm font-medium">Gender</legend>
              <div className="rounded-xl border border-background outline-1 bg-muted px-[14px] py-1">
                <div className="flex gap-4">
                  <div className="flex items-center">
                    <input
                      id="man"
                      name="gender"
                      type="radio"
                      value={GENDER.MAN}
                      className="h-4 w-4 cursor-pointer border-gray-300 bg-gray-100 text-gray-600 focus:ring-2"
                      aria-describedby="gender-error"
                      defaultChecked={
                        !state.data?.gender || state.data?.gender === GENDER.MAN
                      }
                    />
                    <label
                      htmlFor="man"
                      className="ml-2 flex cursor-pointer items-center gap-1.5 rounded-full bg-blue-400 px-3 py-1.5 text-xs font-medium"
                    >
                      {GENDER_LABELS[GENDER.MAN]}{" "}
                      <UserMinusIcon className="h-4 w-4" />
                    </label>
                  </div>
                  <div className="flex items-center ml-auto">
                    <input
                      id="woman"
                      name="gender"
                      type="radio"
                      value={GENDER.WOMAN}
                      className="h-4 w-4 cursor-pointer border-gray-300 bg-gray-100 text-gray-600 focus:ring-2"
                      aria-describedby="gender-error"
                      defaultChecked={state.data?.gender === GENDER.WOMAN}
                    />
                    <label
                      htmlFor="woman"
                      className="ml-2 flex cursor-pointer items-center gap-1.5 rounded-full bg-pink-400 px-3 py-1.5 text-xs font-medium"
                    >
                      {GENDER_LABELS[GENDER.WOMAN]}{" "}
                      <UserPlusIcon className="h-4 w-4" />
                    </label>
                  </div>
                </div>
              </div>
              <div id="gender-error" aria-live="polite" aria-atomic="true">
                {state.errors?.gender &&
                  state.errors.gender.map((error: string) => (
                    <p className="mt-2 text-sm text-red-500" key={error}>
                      {error}
                    </p>
                  ))}
              </div>
            </fieldset>
          </div>

          {/* First & Last Name */}
          <div className="grid md:grid-cols-2 gap-2">
            {/* First Name */}
            <div className="space-y-2 relative">
              <Label htmlFor="first_name" className="block text-sm">
                First Name
              </Label>
              <Input
                type="text"
                name="first_name"
                placeholder="Enter your first name"
                id="first_name"
                className="pl-6"
                aria-describedby="first-name-error"
                defaultValue={state.data?.first_name}
              />
              <UserCircleIcon className="pointer-events-none absolute left-1 top-11 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
              <div id="first-name-error" aria-live="polite" aria-atomic="true">
                {state.errors?.first_name &&
                  state.errors.first_name.map((error: string) => (
                    <p className="mt-2 text-sm text-red-500" key={error}>
                      {error}
                    </p>
                  ))}
              </div>
            </div>
            {/* Last Name */}
            <div className="space-y-2 relative">
              <Label htmlFor="last_name" className="block text-sm">
                Last Name
              </Label>
              <Input
                type="text"
                name="last_name"
                placeholder="Enter your last name"
                id="last_name"
                className="pl-6"
                aria-describedby="last-name-error"
                defaultValue={state.data?.last_name}
              />
              <UserCircleIcon className="pointer-events-none absolute left-1 top-11 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
              <div id="last-name-error" aria-live="polite" aria-atomic="true">
                {state.errors?.last_name &&
                  state.errors.last_name.map((error: string) => (
                    <p className="mt-2 text-sm text-red-500" key={error}>
                      {error}
                    </p>
                  ))}
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-2">
            {/* Username */}
            <div className="space-y-2 relative">
              <Label htmlFor="username" className="block text-sm">
                Username
              </Label>
              <Input
                type="text"
                name="username"
                placeholder="Enter your username"
                id="username"
                className="pl-6"
                aria-describedby="username-error"
                defaultValue={state.data?.username}
              />
              <UserCircleIcon className="pointer-events-none absolute left-1 top-11 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
              <div id="username-error" aria-live="polite" aria-atomic="true">
                {state.errors?.username &&
                  state.errors.username.map((error: string) => (
                    <p className="mt-2 text-sm text-red-500" key={error}>
                      {error}
                    </p>
                  ))}
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2 relative">
              <Label htmlFor="email" className="block text-sm">
                Email
              </Label>
              <Input
                type="email"
                name="email"
                placeholder="Enter your email address"
                id="email"
                className="pl-6"
                aria-describedby="email-error"
                defaultValue={state.data?.email}
              />
              <AtSymbolIcon className="pointer-events-none absolute left-1 top-11 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
              <div id="email-error" aria-live="polite" aria-atomic="true">
                {state.errors?.email &&
                  state.errors.email.map((error: string) => (
                    <p className="mt-2 text-sm text-red-500" key={error}>
                      {error}
                    </p>
                  ))}
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-2">
            {/* Password */}
            <div className="space-y-2 relative">
              <Label htmlFor="password" className="block text-sm">
                Password
              </Label>
              <Input
                type="password"
                name="password"
                placeholder="Enter password"
                id="password"
                className="input sz-md variant-mixed pl-6"
                aria-describedby="password-error"
              />
              <KeyIcon className="pointer-events-none absolute left-1 top-11 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
              <div id="password-error" aria-live="polite" aria-atomic="true">
                {state.errors?.password &&
                  state.errors.password.map((error: string) => (
                    <p className="mt-2 text-sm text-red-500" key={error}>
                      {error}
                    </p>
                  ))}
              </div>
            </div>

            {/* Password confirm */}
            <div className="space-y-2 relative">
              <Label htmlFor="password-confirm" className="block text-sm">
                Confirm Password
              </Label>
              <Input
                className="pl-6"
                id="password_confirm"
                type="password"
                name="password_confirm"
                placeholder="Enter password confirm"
                minLength={6}
                aria-describedby="confirm-error"
              />
              <KeyIcon className="pointer-events-none absolute left-1 top-11 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground peer-focus:text-foreground" />
              <div id="confirm-error" aria-live="polite" aria-atomic="true">
                {state.errors?.password_confirm &&
                  state.errors.password_confirm.map((error: string) => (
                    <p className="mt-2 text-sm text-red-500" key={error}>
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

          {/* Redirect To */}
          <input type="hidden" name="redirectTo" value={callbackUrl} />

          <Button className="w-full" aria-disabled={isPending}>
            Sign Up
            <ArrowRightIcon className="h-5 w-5 text-background" />
          </Button>
        </div>

        <div className="my-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <hr className="border-dashed" />
          <span className="text-muted-foreground text-xs">
            Or continue With
          </span>
          <hr className="border-dashed" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button type="button" variant="outline">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="0.98em"
              height="1em"
              viewBox="0 0 256 262"
            >
              <path
                fill="#4285f4"
                d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"
              ></path>
              <path
                fill="#34a853"
                d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"
              ></path>
              <path
                fill="#fbbc05"
                d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z"
              ></path>
              <path
                fill="#eb4335"
                d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"
              ></path>
            </svg>
            <span>Google</span>
          </Button>
          <Button type="button" variant="outline">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="1em"
              height="1em"
              viewBox="0 0 256 256"
            >
              <path fill="#f1511b" d="M121.666 121.666H0V0h121.666z"></path>
              <path fill="#80cc28" d="M256 121.666H134.335V0H256z"></path>
              <path
                fill="#00adef"
                d="M121.663 256.002H0V134.336h121.663z"
              ></path>
              <path fill="#fbbc09" d="M256 256.002H134.335V134.336H256z"></path>
            </svg>
            <span>Microsoft</span>
          </Button>
        </div>
      </div>

      <div className="p-3">
        <p className="text-accent-foreground text-center text-sm">
          Have an account ?
          <Button asChild variant="link" className="px-2">
            <Link href="/login">Sign In</Link>
          </Button>
        </p>
      </div>
    </form>
  );
}
