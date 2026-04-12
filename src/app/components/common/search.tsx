/**
 * Un composant de recherche qui permet :
 * - l'utilisateur saisit un texte
 * - le composant modifie le lien en intégrant la saisie de l'utilisateur dans le lien comme paramètre de recherche (/users?page=1&query=saisie)
 * - redirige l'utilisateur vers ce nouveu lien qui permet de récupérer les données qui correspondent aux params
 */

"use client";

import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";

export default function Search({ placeholder }: { placeholder: string }) {
  //useSearchParams: Permet d'accéder aux paramètres de l'URL actuelle.
  //pour l'URL /users?page=1&query=dev, Elles ressemblent à ceci: {page: '1', query: 'pending'}.
  const searchParams = useSearchParams();
  //usePathname: permet de lire le nom de chemin de l'URL actuelle comme /users,
  const pathname = usePathname();
  //useRouter: Permet la navigation entre les itinéraires au sein des composants clients
  const router = useRouter();

  /**
   * Fonction qui capture la saisie de l'utilisateur et met à jour l'URL avec les params de recherche.
   * L'utilisation de useDebouncedCallback de use-debounce sert à retarder l’action jusqu’à ce que l’utilisateur ait fini de taper.
   * Params:
   * - Trigger Event: When an event that should be debounced (like a keystroke in the search box) occurs, a timer starts.
   * - Wait: If a new event occurs before the timer expires, the timer is reset and if the timer reaches the end of its countdown, the debounced function is executed.
   */
  const handleSearch = useDebouncedCallback((term: string) => {
    // URLSearchParams est une API Web qui fournit des méthodes d'utilité pour manipuler les paramètres de requête URL.
    const params = new URLSearchParams(searchParams);

    // Remplir les paramètres en fonction de l'entrée de l'utilisateur
    params.set("page", "1");
    if (term) {
      params.set("query", term);
    } else {
      params.delete("query");
    }

    // Mettre à jour l'URL:
    router.replace(`${pathname}?${params.toString()}`);
  }, 300);

  return (
    <div className="relative flex flex-1 shrink-0">
      <label htmlFor="search" className="sr-only">
        Search
      </label>

      <input
        id="search"
        className="peer block w-full rounded-md border border-border bg-background py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground outline-2 transition-colors focus:border-ring focus:ring-2 focus:ring-ring/20"
        placeholder={placeholder}
        onChange={(e) => {
          handleSearch(e.target.value);
        }}
        defaultValue={searchParams.get("query")?.toString()} //Maintenir l'URL et l'entrée en synchronisation
      />

      <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground transition-colors peer-focus:text-foreground" />
    </div>
  );
}
