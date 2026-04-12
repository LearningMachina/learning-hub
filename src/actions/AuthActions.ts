"use server";

import { signIn, signOut } from "@/auth";
import { AuthError } from "next-auth";

export async function authenticateCredentialsAction(
  prevState: string | undefined,
  formData: FormData,
) {
  try {
    await signIn("credentials", formData);
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        //If there's a 'CredentialsSignin' error, show an appropriate error message:
        case "CredentialsSignin":
          return "Invalid credentials.";
        default:
          return "Something went wrong.";
      }
    }
    throw error;
  }
}

export async function authenticateGitHubAction() {
  try {
    await signIn("github");
  } catch (error) {
    if (error instanceof AuthError) {
      return "Something went wrong with GitHub authentication.";
    }
    throw error;
  }
}

export async function authenticateGoogleAction() {
  try {
    await signIn("google");
  } catch (error) {
    if (error instanceof AuthError) {
      return "Something went wrong with Google authentication.";
    }
    throw error;
  }
}

export async function signOutAction() {
  try {
    await signOut({ redirectTo: "/" });
  } catch (error) {
    if (error instanceof AuthError) {
      return "Something went wrong while signing out.";
    }
    throw error;
  }
}
