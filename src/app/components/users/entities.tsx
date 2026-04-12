/**
 * This component is responsible for displaying the list of users in either a table or card view.
 * It also includes a toggle (DataToggle) to filter users by their role.
 * This toggle allows the user to select a specific role (e.g., Admin, User) or view all users by using a useState hook and not searchParams.
 * The component receives the list of users and the current view type as props, and manages the state for the selected role filter.
 * Depending on the selected view, it renders either the EntitiesTable or EntitiesCard component with the filtered list of users.
 */

"use client";

import EntitiesTable from "@/app/components/users/table";
import EntitiesCard from "@/app/components/users/cards";
import { UserWithLocation } from "@/models/entities/User";
import DataToggle from "@/app/components/common/data-toggle";
import { useState, useEffect, useMemo, use } from "react";
import { ROLE_LABELS } from "@/libs/auth/roles";

export default function Entities({
  entities,
  view,
}: {
  entities: UserWithLocation[];
  view: "table" | "card";
}) {
  const [currentRole, setCurrentRole] = useState("all");

  const filtredEntities = useMemo(() => {
    return entities.filter((entity) => {
      const matchesRole =
        currentRole === "all" ||
        ROLE_LABELS[entity.role].toLowerCase() === currentRole.toLowerCase();
      return matchesRole;
    });
  }, [entities, currentRole]);

  return (
    <>
      <div className="grid md:grid-cols-2">
        <DataToggle currentValue={currentRole} setValue={setCurrentRole} />
      </div>

      {/* Show Cards */}
      {view === "card" && <EntitiesCard entities={filtredEntities} />}

      {/* Show Table */}
      {view === "table" && <EntitiesTable entities={filtredEntities} />}
    </>
  );
}
