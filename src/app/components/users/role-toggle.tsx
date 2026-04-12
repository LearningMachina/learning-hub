/**
 * Un composant qui permet de basculer entre deux modes d'affichage (table et carte) pour les utilisateurs.
 * - L'utilisateur peut cliquer sur les boutons "Table" ou "Cards" pour changer de vue.
 * - Le composant met à jour l'URL avec le paramètre de vue correspondant (ex: /users?view=table ou /users?view=card).
 * - On peut récupérer ce paramètre view dans la page pour afficher la vue appropriée.
 */

"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ListRestartIcon } from "lucide-react";
import { KeyIcon, UserIcon } from "@heroicons/react/24/outline";
import { Button } from "@/app/components/ui/button";

import { Role, ROLES } from "@/libs/auth/roles";

export default function RoleToggle({ currentValue }: { currentValue: Role }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const update = (role: Role) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("role", role ?? "");
    params.set("page", "1"); // optionnel : revenir à la 1ère page quand on change de vue

    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="grid auto-cols-fr grid-flow-col rounded-2xl border bg-card shadow-sm p-0 mt-4">
      <Button
        variant={currentValue === null ? "default" : "ghost"}
        className="rounded-xl flex items-center gap-2 p-4 uppercase"
        onClick={() => update(null)}
      >
        <ListRestartIcon className="h-4 w-4" />
        All
      </Button>
      {Object.entries(ROLES).map(([key, role]) => (
        <Button
          key={key}
          variant={currentValue === role ? "default" : "ghost"}
          className="rounded-xl flex items-center gap-2 p-4 uppercase"
          onClick={() => update(role)}
        >
          {role === ROLES.ADMIN ? (
            <KeyIcon className="h-4 w-4" />
          ) : (
            <UserIcon className="h-4 w-4" />
          )}
          {key}
        </Button>
      ))}
    </div>
  );
}
