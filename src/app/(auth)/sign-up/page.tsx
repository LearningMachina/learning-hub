import SignUpForm from "@/forms/Auth/sign-up-form";
import { Suspense } from "react";
import { ROLES } from "@/libs/auth/roles";

export default function RegisterPage() {
  return (
    <section className="flex flex-row justify-evenly min-h-screen bg-zinc-50 px-16 py-16 dark:bg-transparent">
      <Suspense>
        <SignUpForm role={ROLES.USER} />
      </Suspense>
    </section>
  );
}
