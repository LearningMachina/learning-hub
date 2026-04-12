/**
 * Un composant qui permet de basculer entre deux modes d'affichage (table et carte) pour les utilisateurs.
 * - L'utilisateur peut cliquer sur les boutons "Table" ou "Cards" pour changer de vue.
 * - Le composant met à jour l'URL avec le paramètre de vue correspondant (ex: /users?view=table ou /users?view=card).
 * - On peut récupérer ce paramètre view dans la page pour afficher la vue appropriée.
 */

"use client";

import { ListRestartIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

import { ROLES } from "@/libs/auth/roles";

export default function DataToggle({
  currentValue,
  setValue,
}: {
  currentValue: string;
  setValue: (value: string) => void;
}) {
  return (
    <div className="grid auto-cols-fr grid-flow-col rounded-2xl border bg-card shadow-sm p-0 mt-4">
      <Button
        variant={currentValue === "all" ? "default" : "ghost"}
        className="rounded-xl flex items-center gap-2 p-4 uppercase"
        onClick={() => setValue("all")}
      >
        <ListRestartIcon className="h-4 w-4" />
        All
      </Button>
      {Object.entries(ROLES).map(([key, role]) => (
        <Button
          key={key}
          variant={currentValue === key ? "default" : "ghost"}
          className="rounded-xl flex items-center gap-2 p-4 uppercase"
          onClick={() => setValue(key)}
        >
          {key}
        </Button>
      ))}
    </div>
  );
}
