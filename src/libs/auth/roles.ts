/**
 * Définir les roles d'accès à l'application
 */

// Définition des rôles
export const ROLES = {
  ADMIN: 0,
  USER: 1,
} as const; // as const indique à TypeScript que les valeurs sont immuables et exactes: 0 | 1 et non juste un number

// Création du type Role : un type TypeScript qui représente tous les rôles possibles.
export type Role = (typeof ROLES)[keyof typeof ROLES] | null; // export type Role = 0 | 1 | null

export const ROLE_LABELS: Record<Exclude<Role, null>, string> = {
  [ROLES.ADMIN]: "Admin",
  [ROLES.USER]: "User",
};

export type Role_Labels =
  | (typeof ROLE_LABELS)[keyof typeof ROLE_LABELS]
  | "all"; // export type Role = 0 | 1 | null

export const getRoleLabel = (role: number) => {
  switch (role) {
    case 0:
      return "Admin";
    case 1:
      return "User";
    default:
      return "No Role";
  }
  //if (role == null) return "No Role";
  //return ROLE_LABELS[role];
};

// Une fonction qui extrait le rôle de l’utilisateur depuis l’objet auth:
export function getRoleFromAuth(auth: any): Role {
  return typeof auth?.userRole === "number" ? auth.userRole : null;
}
