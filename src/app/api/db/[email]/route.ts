import { getUserByEmail } from "@/models/UserRepository";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ email: string }> },
) {
  const email = (await params).email;
  const user = await getUserByEmail(email);
  return Response.json(user);
}
