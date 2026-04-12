import Search from "@/app/components/common/search";
import Pagination from "@/app/components/common/pagination";
import { Create } from "@/app/components/users/user-buttons";
import { InvoicesTableSkeleton } from "@/app/components/users/skeletons";
import EntitiesTable from "@/app/components/users/table";
import EntitiesCard from "@/app/components/users/cards";
import Entities from "@/app/components/users/entities";
import {
  fetchFilteredUsersPagesNumber,
  fetchFilteredUsers,
} from "@/models/UserRepository";
import { fetchCountryJoinCityByIds } from "@/models/CountryRepository";
import { Gender, User, UserWithLocation } from "@/models/entities/User";
import { lusitana } from "@/styles/fonts";
import { Suspense } from "react";
import ViewToggle from "@/app/components/common/view-toggle";
import RoleToggle from "@/app/components/users/role-toggle";
import GenderToggle from "@/app/components/users/gender-toggle";

import { Metadata } from "next";
import { Role, Role_Labels, ROLES } from "@/libs/auth/roles";

export const metadata: Metadata = {
  title: "Users",
};

export default async function Page(props: {
  searchParams?: Promise<{
    query?: string;
    page?: string;
    view?: string;
    role?: string;
    gender?: string;
  }>;
}) {
  const searchParams = await props.searchParams;
  const query = searchParams?.query || "";
  const currentPage = Number(searchParams?.page) || 1;
  const view = searchParams?.view || "table";
  const role = searchParams?.role ? (Number(searchParams.role) as Role) : null;
  const gender = searchParams?.gender
    ? (Number(searchParams.gender) as Gender)
    : null;

  const totalPages = await fetchFilteredUsersPagesNumber(query, role, gender);

  const entities = await fetchFilteredUsers(query, currentPage, role, gender);
  const entitiesWithLocation: UserWithLocation[] = await Promise.all(
    entities.map(async (entity: User) => {
      const cityJoinCountry = await fetchCountryJoinCityByIds(
        entity.country_id,
        entity.city_id,
      );

      return {
        ...entity,
        cityJoinCountry,
      };
    }),
  );

  return (
    <div className="w-full">
      {/* Header */}
      <div className="w-full">
        <h1
          className={`${lusitana.className} text-2xl text-foreground md:text-3xl`}
        >
          Users
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage, search, and create users.
        </p>
      </div>

      {/* Search + Create */}
      <div className="mt-4 flex items-center justify-between gap-2 md:mt-8">
        {/* Permet de saisir un texte et de rediriger vers le même url en incluant les paramètres de recherche "/users?page=1&query=saisie" */}
        <Search placeholder="Search users..." />

        {/* Permet de rediriger vers la page de création d'une nouvelle entité */}
        <Create />
      </div>
      <div className="flex justify-center">
        <ViewToggle currentView={view as "table" | "card"} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <RoleToggle currentValue={role as Role} />
        <GenderToggle currentValue={gender as Gender} />
      </div>

      {/* Show Cards */}
      {view === "card" && <EntitiesCard entities={entitiesWithLocation} />}

      {/* Show Table */}
      {view === "table" && <EntitiesTable entities={entitiesWithLocation} />}

      {/*<Entities
        entities={entitiesWithLocation}
        view={view as "table" | "card"}
      />*/}

      {/* Pagination */}
      <div className="mt-5 flex w-full justify-center">
        <Pagination totalPages={totalPages} />
      </div>
    </div>
  );
}
