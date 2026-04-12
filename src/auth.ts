/**
 * The Auth.js config file and object where control the behaviour of the library and specify custom authentication logic, adapters, etc
 */

import { authConfig } from "@/auth.config";
import {
  getUserByEmail,
  setOnlineByEmail,
  setOfflineByEmail,
} from "@/models/UserRepository";
import bcrypt from "bcrypt";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { z } from "zod";

const signInSchema = z.object({
  email: z
    .string()
    .nonempty("Email is required")
    .min(5, "Email must be more than 5 characters")
    .email("Invalid email"),
  password: z
    .string()
    .nonempty("Password is required")
    .min(6, "Password must be more than 6 characters")
    .max(32, "Password must be less than 32 characters"),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,

  // providers is an array where we list different login options such as Google or GitHub.
  providers: [
    //The Credentials provider allows users to log in with a username and a password.
    Credentials({
      //the authorize function handle the authentication logic.
      async authorize(credentials) {
        //validate the email and password with zod:
        const parsedCredentials = signInSchema.safeParse(credentials);

        if (parsedCredentials.success) {
          const { email, password } = parsedCredentials.data;
          //check if the user exists in the database
          const user = await getUserByEmail(email);
          if (!user) return null;
          const passwordsMatch = await bcrypt.compare(password, user.password);

          if (passwordsMatch) return user;
        }

        console.log("Invalid credentials");
        return null;
      },
    }),

    // The GitHub provider
    GitHub,

    //The Google provider
    Google,
  ],

  events: {
    async signIn({ user }) {
      if (user?.email) {
        await setOnlineByEmail(user.email);
      }
    },
    async signOut(message) {
      if ("token" in message && message.token?.email) {
        await setOfflineByEmail(message.token.email);
      }

      if ("session" in message && message.session?.user?.email) {
        await setOfflineByEmail(message.session.user.email);
      }
    },
  },
});
