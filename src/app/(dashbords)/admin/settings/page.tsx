import { fetchCountries } from "@/models/CountryRepository";
import { fetchUserById } from "@/models/UserRepository";
import { notFound } from "next/navigation";
import { lusitana } from "@/styles/fonts";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/app/components/ui/accordion";
import { SquarePen, UserKey } from "lucide-react";
import { auth } from "@/auth";
import FormProfile from "@/forms/admin/edit-profile-form";
import FormPassword from "@/forms/admin/edit-password-form";

export default async function Page() {
  const session = await auth();
  if (!session) {
    notFound();
  }
  const id = session.userId ?? "";

  // Fetch both the user and countries in parallel with Promise.all:
  const [user, countries] = await Promise.all([
    fetchUserById(id),
    fetchCountries(),
  ]);

  if (!user) {
    notFound();
  }

  return (
    <main className="w-full">
      {/* Header */}
      <div className="w-full mb-4">
        <h1
          className={`${lusitana.className} text-2xl text-foreground md:text-3xl`}
        >
          Settings
        </h1>
      </div>

      <Accordion
        className="space-y-4"
        type="multiple"
        defaultValue={["item-1"]}
      >
        <AccordionItem
          value="item-1"
          className="rounded-md border border-border outline-2 bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-slate-900 dark:to-gray-700"
        >
          <AccordionTrigger className="p-2 md:p-4 flex items-center space-x-2 text-xl uppercase hover:no-underline cursor-pointer">
            <SquarePen className="h-5 w-5" /> Profile
          </AccordionTrigger>
          <AccordionContent className="rounded-md p-2 md:p-4 border border-border bg-card text-card-foreground">
            <FormProfile
              user={user}
              countries={countries}
              callbackUrl="/admin/settings"
            />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem
          value="item-2"
          className="rounded-md border border-border outline-2 bg-linear-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-slate-900 dark:to-gray-700"
        >
          <AccordionTrigger className="p-2 md:p-4 flex items-center space-x-2 text-xl uppercase hover:no-underline cursor-pointer">
            <UserKey className="h-5 w-5" /> Password
          </AccordionTrigger>
          <AccordionContent className="rounded-md p-2 md:p-4 border border-border bg-card text-card-foreground">
            <FormPassword user={user} callbackUrl="/admin/settings" />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </main>
  );
}
