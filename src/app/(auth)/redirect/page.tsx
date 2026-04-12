// app/auth/redirect/page.tsx
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getDefaultRedirectByRole } from "@/libs/auth/access-policy";

export default async function AuthRedirectPage() {
  const session = await auth();

  const role = typeof session?.userRole === "number" ? session.userRole : null;

  redirect(getDefaultRedirectByRole(role));
}
