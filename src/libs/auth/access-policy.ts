/**
 * Mettre en place une politique d’accès centralisée pour les routes :
 * - Décrire quelles routes existent
 * - Dire qui a le droit d’y accéder
 * - Définir où renvoyer un utilisateur si ce n’est pas autorisé
 * - Enfin appeller une seule fonction applyAuthorization(...) depuis authorized()
 */

import { NextResponse } from "next/server";
import { ROLES, type Role } from "./roles";

// Définir la forme d’une règle d’accès {route visée, "si c'est accessible sans connection", "rôles peuvant y accéder"}:
type AccessRule = {
  pattern: RegExp;
  allowUnauthenticated?: boolean;
  allowedRoles?: Role[];
};

// Définir la liste des règles d’accès
export const ACCESS_RULES: AccessRule[] = [
  { pattern: /^\/$/, allowUnauthenticated: true }, // Correspond exactement à : "/"
  { pattern: /^\/login$/, allowUnauthenticated: true }, //Correspond exactement à : "/login"

  { pattern: /^\/admin(\/|$)/, allowedRoles: [ROLES.ADMIN] }, // Correspond aux routes qui commencent par "/admin"
  { pattern: /^\/user(\/|$)/, allowedRoles: [ROLES.ADMIN, ROLES.USER] }, // Correspond aux routes qui commencent par "/user"
];

// Définir la fonction qui centralise la destination par rôle (la page où rediriger selon le role):
export function getDefaultRedirectByRole(role: Role) {
  switch (role) {
    case ROLES.ADMIN:
      return "/admin";
    case ROLES.USER:
      return "/user";
    default:
      return "/";
  }
}

// Une fonction qui à partir d’une URL, retrouve la règle correspondante:
export function findRule(pathname: string) {
  // Chercher dans la liste des règles d’accès celle dont la pathname correspond à l’expression régulière:
  return ACCESS_RULES.find((rule) => rule.pattern.test(pathname)) ?? null;
}

/**
 * Définir les autorisations :
 * params:
 * - auth : les infos de session / utilisateur
 * - nextUrl : l’URL demandée
 * return:
 * - true → accès autorisé
 * - false → accès refusé, Auth.js redirige vers la page login
 * - NextResponse.redirect(...) → accès refusé avec redirection personnalisée
 */
export function applyAuthorization(auth: any, nextUrl: URL) {
  // On récupère l’URL demandée:
  const pathname = nextUrl.pathname;
  const isLoggedIn = !!auth?.user;
  const role: Role = typeof auth?.userRole === "number" ? auth.userRole : null;

  // Récupération de la règle correspondant à la route:
  const rule = findRule(pathname);

  // aucune règle n’est pas déclarée dans ACCESS_RULES = page publique
  if (!rule) {
    return true;
  }

  // cas pages publiques
  if (rule.allowUnauthenticated) {
    // empêcher un utilisateur connecté qui essaie d’aller sur /login en le renvoyant vers sa page d’accueil selon son role:
    if (pathname === "/login" && isLoggedIn) {
      // NextResponse.redirect permet de rediriger dans middleware / proxy alors que rewrite() conserve l’URL d’origine.
      return NextResponse.redirect(
        new URL(getDefaultRedirectByRole(role), nextUrl.origin),
      );
    }
    return true;
  }

  // page protégée et non connecté
  if (!isLoggedIn) {
    return false; // Auth.js redirige vers pages.signIn
  }

  // page protégée et connecté, mais rôle non autorisé
  if (rule.allowedRoles && !rule.allowedRoles.includes(role)) {
    return NextResponse.redirect(
      new URL(getDefaultRedirectByRole(role), nextUrl.origin),
    );
  }

  return true;
}
