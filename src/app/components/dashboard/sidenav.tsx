"use client";

import Logo from "@/app/components/common/logo";
import NavLinks, { NavLinkType } from "@/app/components/dashboard/nav-links";
import { signOut } from "@/auth";
import { PowerIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { ModeToggle } from "@/app/components/common/mode-toggle";
import { signOutAction } from "@/actions/AuthActions";

export default function SideNav({ links }: { links: NavLinkType[] }) {
  return (
    <div className="flex h-full flex-col border-r border-border bg-card px-3 py-4 text-card-foreground md:px-2">
      <Link
        href="/"
        className="mb-2 flex h-20 items-center justify-center rounded-xl border border-border bg-background px-4 transition-colors hover:bg-accent md:h-24"
      >
        <Logo />
      </Link>

      <div className="flex grow flex-row justify-between gap-2 md:flex-col">
        <NavLinks links={links} />

        <div className="hidden grow rounded-xl border border-border bg-muted/40 md:block" />

        <div className="flex h-12 items-center justify-center rounded-xl border border-border bg-background px-1 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground md:justify-start">
          <ModeToggle variant={null} />
          <span className="hidden md:block">Theme</span>
        </div>

        {/*async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }*/}
        <form action={signOutAction}>
          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground md:justify-start cursor-pointer"
          >
            <PowerIcon className="h-5 w-5 shrink-0" />
            <span className="hidden md:block">Sign Out</span>
          </button>
        </form>
      </div>
    </div>
  );
}
