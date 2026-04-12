/**
 * Un composant qui permet de basculer entre deux modes d'affichage (table et carte) pour les utilisateurs.
 * - L'utilisateur peut cliquer sur les boutons "Table" ou "Cards" pour changer de vue.
 * - Le composant met à jour l'URL avec le paramètre de vue correspondant (ex: /users?view=table ou /users?view=card).
 * - On peut récupérer ce paramètre view dans la page pour afficher la vue appropriée.
 */

"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { List, LayoutGrid } from "lucide-react";
import { Button } from "@/app/components/ui/button";

type ViewMode = "table" | "card";

export default function ViewToggle({ currentView }: { currentView: ViewMode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const updateView = (view: ViewMode) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("view", view);
    params.set("page", "1"); // optionnel : revenir à la 1ère page quand on change de vue

    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="inline-flex rounded-2xl border bg-background shadow-sm p-0 mt-4">
      <Button
        variant={currentView === "table" ? "default" : "ghost"}
        className="rounded-xl flex items-center gap-2 p-4"
        onClick={() => updateView("table")}
      >
        <List className="h-4 w-4" />
        Table
      </Button>
      <Button
        variant={currentView === "card" ? "default" : "ghost"}
        className="rounded-xl flex items-center gap-2 p-4"
        onClick={() => updateView("card")}
      >
        <LayoutGrid className="h-4 w-4" />
        Cards
      </Button>
    </div>
  );
}
