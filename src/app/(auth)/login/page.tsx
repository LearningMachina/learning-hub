import LoginForm from "@/forms/Auth/login-form";
import { Suspense } from "react";

export default function LoginPage() {
  return (
    <section className="flex min-h-screen bg-zinc-50 px-4 py-16 md:py-32 dark:bg-transparent">
      <Suspense>
        <LoginForm />
      </Suspense>
    </section>
  );
}
