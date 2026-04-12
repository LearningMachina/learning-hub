import ForgotPasswordForm from "@/forms/Auth/forgot-password-form";

export default function ForgotPassword() {
  return (
    <section className="flex min-h-screen bg-zinc-50 px-4 py-16 md:py-32 dark:bg-transparent">
      <ForgotPasswordForm />
    </section>
  );
}
