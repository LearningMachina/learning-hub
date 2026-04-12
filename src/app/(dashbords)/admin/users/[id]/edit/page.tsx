import Breadcrumbs from "@/app/components/common/breadcrumbs";
import ProfileAdmin from "@/app/components/admin/profile";
import { fetchCountries } from "@/models/CountryRepository";
import { fetchUserById } from "@/models/UserRepository";
import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { ROLES } from "@/libs/auth/roles";

export default async function Page(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const id = params.id;

  // Fetch both the user and countries in parallel with Promise.all:
  const [user, countries] = await Promise.all([
    fetchUserById(id),
    fetchCountries(),
  ]);

  if (!user) {
    notFound();
  }

  const session = await auth();
  const userRole = session ? session.userRole : null;
  // Exemple : seul admin ou le bon user
  if (userRole !== ROLES.ADMIN) {
    redirect("/");
  }

  return (
    <main>
      <Breadcrumbs
        breadcrumbs={[
          { label: "Users", href: "/admin/users" },
          {
            label: "Edit User",
            href: `/admin/users/${id}/edit`,
            active: true,
          },
        ]}
      />

      <ProfileAdmin
        user={user}
        countries={countries}
        callbackUrl={`/admin/users`}
      />
    </main>
  );
}
