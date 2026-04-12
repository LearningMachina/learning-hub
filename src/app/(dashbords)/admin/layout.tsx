import SideNav from "@/app/components/dashboard/sidenav";
import { adminNavLinks } from "@/constants/nav-links";

export const experimental_ppr = true;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen flex-col bg-background text-foreground md:flex-row md:overflow-hidden">
      <aside className="w-full flex-none border-b border-border md:w-64 md:border-b-0 md:border-r">
        <SideNav links={adminNavLinks} />
      </aside>

      <main className="flex-grow p-6 md:overflow-y-auto md:p-12">
        {children}
      </main>
    </div>
  );
}
