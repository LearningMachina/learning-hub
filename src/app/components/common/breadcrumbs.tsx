/**
 * Ce composant est un fil d’Ariane (breadcrumbs) en React / Next.js.
 * Il permet d’afficher la navigation hiérarchique d’une page (ex : Accueil / Dashboard / Users).
 */

import { clsx } from "clsx";
import Link from "next/link";
import { lusitana } from "@/styles/fonts";

interface Breadcrumb {
  label: string;
  href: string;
  active?: boolean;
}

export default function Breadcrumbs({
  breadcrumbs,
}: {
  breadcrumbs: Breadcrumb[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 block">
      <ol
        className={clsx(
          lusitana.className,
          "flex text-lg md:text-xl text-muted-foreground",
        )}
      >
        {breadcrumbs.map((breadcrumb, index) => (
          <li
            key={breadcrumb.href}
            aria-current={breadcrumb.active}
            className={clsx("transition-colors hover:text-accent-foreground", {
              "text-foreground": breadcrumb.active,
            })}
          >
            <Link href={breadcrumb.href}>{breadcrumb.label}</Link>
            {index < breadcrumbs.length - 1 ? (
              <span className="inline-block mx-2"> / </span>
            ) : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}
