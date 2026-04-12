/**
 * The auth.config.ts file at the root of the project, exports an authConfig object that contain the configuration options for NextAuth.js.
 *
 * Dans NextAuth.js, jwt() et session() sont des callbacks (fonction appellé automatiquement à certains moments du cycle d’authentification).
 * - jwt() est appelé quand le token JWT est créé ou mis à jour, et sert à ajouter des informations dans le token.
 * Le token est stocké dans un cookie ou en mémoire côté client.
 * - session() est appelé quand la session est envoyée au client et sert à choisir quelles données du token sont visibles dans la session.
 *
 * La source de vérité côté middleware doit être le JWT, puis recopiée dans la session.
 * Tout ce qui est retourné dans jwt() est sauvegardé dans le token, puis transmis à session().
 *
 * Logique:
 * 1- user est créé/récupéré au login
 * 2- jwt() stocke ses infos dans le token
 * 3- session() expose ces infos dans la session
 * 4- authorized() utilise ces infos pour protéger les routes
 *
 *
 * With session, any component, page, or route in the app can access the users datas as follows:
 * In server:
 *  import { auth } from '@/auth';
 *  const session = await auth();
 *  const userId = session ? session.userId : "";
 *  const username = session ? session.user.name : "";
 * In client:
 *  import { useSession } from "next-auth/react";
 *  const {data: session, status} = useSession();
 */

import type { NextAuthConfig } from "next-auth";
import { applyAuthorization } from "@/libs/auth/access-policy";

/**
 * Extension du module "next-auth"
 *
 * Define the shape of the extended session object and add datas to the session (userRole):
 * session object already has the user property that contains name, email, and the transient id from the extension object AdapterUser.
 * So we won’t be able to add id property inside the session.user object, but we can add userId property at the same level as user.
 * Then we can access it as session.userId and other properties will be session.user.name and session.user.email.
 */
declare module "next-auth" {
  // Extension de Session:
  interface Session {
    userId?: string;
    userRole?: number;
    user: {
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }

  // Extension de User:
  interface User {
    id_user?: string;
    role?: number;
    email?: string;
    first_name?: string;
    last_name?: string;
    image_url?: string;
  }
}

// Extension du module "next-auth/jwt":
declare module "next-auth/jwt" {
  // Extension du type du token JWT:
  interface JWT {
    userId?: string;
    userRole?: number;
    first_name?: string;
    last_name?: string;
    image?: string | null;
  }
}

// Définition de authConfig:
export const authConfig = {
  // The pages option specify the route for custom sign-in, sign-out, and error pages.
  pages: {
    //Add the custom route to signIn so the user will be redirected to the custom login page, rather than the NextAuth.js default page.
    signIn: "/login",
  },

  // Session sonfig:
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, //30 days
  },

  callbacks: {
    // Sert à remplir le token JWT. Elle est appelée quand le token est créé ou mis à jour:
    // "token" est le token actuel et "user" est l’utilisateur authentifié. "trigger" est une info sur la raison de l’appel du callback.
    async jwt({ token, user, trigger }) {
      // Au moment du sign-in, on recopie les infos utiles dans le token
      if (user) {
        token.userId = user.id_user;
        token.userRole = user.role;
        token.email = user.email;
        token.first_name = user.first_name;
        token.last_name = user.last_name;
        token.image = user.image_url ?? null;
      }

      return token; // renvoie du token enrichi à NextAuth.
    },

    // Sert à construire la session envoyée à l'application à partir du token :
    async session({ session, token }) {
      session.userId = token.userId;
      session.userRole = token.userRole;

      if (session.user) {
        session.user.email = token.email;
        session.user.name =
          [token.first_name, token.last_name].filter(Boolean).join(" ") ||
          session.user.name;
        session.user.image = token.image ?? session.user.image;
      }
      return session; // renvoie de la session enrichie à NextAuth.
    },

    // Sert à la protection des routes dans le middleware/proxy Auth.js.
    /*
    It is called before a request is completed, and it receives an object with the auth and request properties. 
    The auth property contains the user's session, and the request property contains the incoming request.
    */
    authorized({ auth, request: { nextUrl } }) {
      // The logic to protect the routes with Next.js proxy and prevent users from accessing some pages unless they are logged in.
      return applyAuthorization(auth, nextUrl);
    },
  },

  // The providers option is an array where we list different login options :
  providers: [],
} satisfies NextAuthConfig;
