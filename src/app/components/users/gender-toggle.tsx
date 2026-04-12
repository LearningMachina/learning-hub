/**
 * Un composant qui permet de basculer entre deux modes d'affichage (table et carte) pour les utilisateurs.
 * - L'utilisateur peut cliquer sur les boutons "Table" ou "Cards" pour changer de vue.
 * - Le composant met à jour l'URL avec le paramètre de vue correspondant (ex: /users?view=table ou /users?view=card).
 * - On peut récupérer ce paramètre view dans la page pour afficher la vue appropriée.
 */

"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ListRestartIcon, VenusIcon, MarsIcon } from "lucide-react";
import { Button } from "@/app/components/ui/button";

import { Gender, GENDER } from "@/models/entities/User";

export default function GenderToggle({
  currentValue,
}: {
  currentValue: Gender;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const update = (gender: Gender) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("gender", gender ?? "");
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
      {Object.entries(GENDER).map(([key, gender]) => (
        <Button
          key={key}
          variant={currentValue === gender ? "default" : "ghost"}
          className="rounded-xl flex items-center gap-2 p-4 uppercase"
          onClick={() => update(gender)}
        >
          {gender === GENDER.MAN ? (
            <MarsIcon className="h-4 w-4" />
          ) : (
            <VenusIcon className="h-4 w-4" />
          )}
          {key}
        </Button>
      ))}
    </div>
  );
}
