import ResetPasswordForm from "@/forms/admin/reset-password-form";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;

  return (
    <section className="flex min-h-screen bg-zinc-50 px-4 py-16 md:py-32 dark:bg-transparent">
      <ResetPasswordForm token={params.token} callbackUrl="/login" />
    </section>
  );
}
