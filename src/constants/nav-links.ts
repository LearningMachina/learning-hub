export const landingPageHeaderItems = [
  { name: "Product", href: "/#" },
  { name: "Features", href: "/#features" },
  { name: "About", href: "/#about" },
  { name: "Faq", href: "/#faq" },
];

// Use Icon names from @heroicons/react/24/outline
export const adminNavLinks = [
  { name: "Home", href: "/admin", icon: "HomeIcon" },
  {
    name: "Users",
    href: "/admin/users",
    icon: "UserGroupIcon",
  },
  {
    name: "Settings",
    href: "/admin/settings",
    icon: "Cog8ToothIcon",
  },
] as const;

export const userNavLinks = [
  { name: "Home", href: "/user", icon: "HomeIcon" },
  {
    name: "Profile",
    href: "/user/profile",
    icon: "DocumentDuplicateIcon",
  },
  /*{
    name: "Events",
    href: "/user/events",
    icon: "UserGroupIcon",
  },*/
] as const;
