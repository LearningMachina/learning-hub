import Breadcrumbs from "@/app/components/common/breadcrumbs";
import Form from "@/forms/admin/create-form";
import { fetchCountries } from "@/models/CountryRepository";

export default async function Page() {
  const countries = await fetchCountries();

  return (
    <main>
      <Breadcrumbs
        breadcrumbs={[
          { label: "Users", href: "/admin/users" },
          {
            label: "Create User",
            href: "/admin/users/create",
            active: true,
          },
        ]}
      />
      <Form countries={countries} />
    </main>
  );
}
