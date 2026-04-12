import { setOfflineByEmail } from "@/models/UserRepository";
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function POST() {
  const session = await auth();

  if (!session?.user?.email) {
    return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  }

  await setOfflineByEmail(session.user.email);

  return NextResponse.json({ ok: true });
}
