/**
 * - Dans Next.js, un middleware (code qui s’exécute au milieu du traitement d’une requête dans une application)
 * s’exécute avant que la page ou l’API soit appelée.
 * - le callback authorized est exécuté par le middleware, et il peut retourner soit un booléen, soit une NextResponse
 *
 * - Le proxy (serveur intermédiaire entre le client et un autre serveur) reçoit la requête et la transmet à un autre serveur.
 *
 * Proxy file, allow to import the configuration object from the auth.config.ts file and use it to lazily initialize Auth.js there.
 * The protected routes will not even start rendering until the Proxy verifies the authentication, enhancing both the security and performance of the app.
 */

import { authConfig } from "@/auth.config";
import NextAuth from "next-auth";

// Initializing NextAuth.js with the authConfig object and exporting the auth property:
export default NextAuth(authConfig).auth;

// Using the matcher option from Middleware to specify that it should run on specific paths.
export const config = {
  // https://nextjs.org/docs/app/building-your-application/routing/middleware#matcher
  matcher: ["/((?!api|_next/static|_next/image|.*\\.png$).*)"],
};
