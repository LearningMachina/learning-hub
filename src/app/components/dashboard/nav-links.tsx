"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "@/styles/home.module.css";
import * as HeroIcons from "@heroicons/react/24/outline";
type IconName = keyof typeof HeroIcons;

export type NavLinkType = {
  name: string;
  href: string;
  icon: IconName;
};

export default function NavLinks({ links }: { links: NavLinkType[] }) {
  const pathname = usePathname();

  const isActiveLink = (pathname, href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  const activeLink = links
    .filter((link) => isActiveLink(pathname, link.href))
    .sort((a, b) => b.href.length - a.href.length)[0];

  return (
    <>
      {links.map((link) => {
        const LinkIcon = HeroIcons[link.icon];

        const isActive = link.href === activeLink.href;

        return (
          <Link
            key={link.name}
            href={link.href}
            className={clsx(
              "flex h-[48px] grow items-center justify-center gap-2 rounded-md p-3 text-sm font-medium transition-colors md:flex-none md:justify-start md:p-2 md:px-3 border border-border",
              "bg-background text-foreground hover:bg-accent hover:text-accent-foreground",
              styles.linkHover,
              {
                "bg-accent text-accent-foreground": isActive,
              },
              { [styles.isActive]: isActive },
            )}
          >
            <LinkIcon className="w-6" />
            <p className="hidden md:block">{link.name}</p>
          </Link>
        );
      })}
    </>
  );
}
