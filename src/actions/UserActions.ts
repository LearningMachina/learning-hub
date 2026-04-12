"use server";

import { signIn } from "@/auth";
import { User, GENDER } from "@/models/entities/User";
import { ROLES } from "@/libs/auth/roles";
import {
  deleteUser,
  saveUser,
  fetchUserById,
  getUserByEmail,
  updateUsersPassword,
} from "@/models/UserRepository";
import {
  savePasswordResetToken,
  fetchPasswordResetTokenByToken,
  deletePasswordResetTokenByToken,
} from "@/models/PasswordResetTokenRepository";
import { PasswordResetToken } from "@/models/entities/PasswordResetToken";
import { saveAvatar, removeAvatar } from "@/services/FileSave";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { error } from "console";
import { Resend } from "resend";
const resend = new Resend(process.env.RESEND_API_KEY);

export type State = {
  errors?: {
    first_name?: string[];
    last_name?: string[];
    username?: string[];
    gender?: string[];
    email?: string[];
    role?: string[];
    password?: string[];
    password_confirm?: string[];
    image_url?: string[];
    country_id?: string[];
    city_id?: string[];
    phone_number?: string[];
    phone_country_code?: string[];
  };
  data?: {
    first_name?: string;
    last_name?: string;
    username?: string;
    gender?: number;
    email?: string;
    role?: number;
    image_url?: File;
    country_id?: string | "";
    city_id?: string | "";
    phone_number?: string | null;
    phone_country_code?: string | null;
  };
  message?: string | null;
};

const FormSchema = z.object({
  id_user: z.string(),
  first_name: z
    .string()
    .trim()
    .nonempty("First Name is required")
    .min(2, "First Name must be more than 2 characters"),
  last_name: z
    .string()
    .trim()
    .nonempty("Last Name is required")
    .min(2, "Last Name must be more than 2 characters"),
  username: z
    .string()
    .trim()
    .nonempty("Username is required")
    .min(2, "Username must be more than 2 characters"),
  gender: z.coerce
    .number()
    .refine((v) => v === GENDER.MAN || v === GENDER.WOMAN, {
      message: "Invalid gender",
    }),
  email: z.string().trim().email("Invalid email"),
  password: z
    .string()
    .nonempty("Password is required")
    .min(6, "Password must be more than 8 characters")
    .max(32, "Password must be less than 32 characters"),
  password_confirm: z.string(),
  role: z.coerce // coerce convertit en number avant validation
    .number()
    .refine((v) => v === ROLES.ADMIN || v === ROLES.USER, {
      message: "Invalid role",
    }),
  is_online: z.coerce.boolean(),
  last_seen: z.string().datetime(),
  date_register: z.string().datetime(),
  ip_address: z.string(),
  image_url: z.instanceof(File).optional(),
  country_id: z.coerce.number().int().optional(),
  city_id: z.coerce.number().int().optional(),
  //city_id: z.union([z.coerce.number().int(), z.null()]).optional(),
  phone_number: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s\-()]+$/, "Invalid phone number")
    .min(8, "Invalid phone number")
    .max(20, "Invalid phone number")
    .nullable()
    .optional(),
  phone_country_code: z.string().nullable().optional(),
});

// Use Zod to update the expected types
const CreateUserSchema = FormSchema.omit({
  id_user: true,
  role: true,
  is_online: true,
  last_seen: true,
  date_register: true,
  ip_address: true,
  image_url: true,
  country_id: true,
  city_id: true,
  phone_number: true,
  phone_country_code: true,
}).refine((data) => data.password === data.password_confirm, {
  path: ["password_confirm"],
  message: "Passwords do not match",
});
const UpdateUserSchema = FormSchema.omit({
  id_user: true,
  role: true,
  is_online: true,
  last_seen: true,
  date_register: true,
  ip_address: true,
  password: true,
  password_confirm: true,
});
//
const CreateUserByAdminSchema = FormSchema.omit({
  id_user: true,
  is_online: true,
  last_seen: true,
  date_register: true,
  ip_address: true,
}).refine((data) => data.password === data.password_confirm, {
  path: ["password_confirm"],
  message: "Passwords do not match",
});
//
const UpdateUserProfileByAdminSchema = FormSchema.omit({
  id_user: true,
  is_online: true,
  last_seen: true,
  date_register: true,
  ip_address: true,
  password: true,
  password_confirm: true,
});
//
const UpdateUserPasswordByAdminSchema = FormSchema.omit({
  id_user: true,
  is_online: true,
  last_seen: true,
  date_register: true,
  ip_address: true,
  first_name: true,
  last_name: true,
  username: true,
  gender: true,
  email: true,
  role: true,
  image_url: true,
  country_id: true,
  city_id: true,
  phone_number: true,
  phone_country_code: true,
}).refine((data) => data.password === data.password_confirm, {
  path: ["password_confirm"],
  message: "Passwords do not match",
});

export async function createUserAction(
  role: number,
  prevState: State,
  formData: FormData,
) {
  //state : contains the state passed from the useActionState hook.
  const data = {
    first_name: formData.get("first_name")?.toString() ?? "",
    last_name: formData.get("last_name")?.toString() ?? "",
    username: formData.get("username")?.toString() ?? "",
    gender: Number(formData.get("gender")),
    email: formData.get("email")?.toString() ?? "",
    password: formData.get("password")?.toString() ?? "",
    password_confirm: formData.get("password_confirm")?.toString() ?? "",
  };

  // Validate form fields using Zod
  const validatedFields = CreateUserSchema.safeParse(data);
  // If form validation fails, return errors early. Otherwise, continue.
  if (!validatedFields.success) {
    return {
      message: "Missing Fields. Failed to Create User.",
      errors: validatedFields.error.flatten().fieldErrors,
      data: data,
    };
  }

  const image_url = await saveAvatar(null, validatedFields.data.gender);

  const hashedPassword = await bcrypt.hash(validatedFields.data.password, 10);
  const date_register = new Date();
  const header = await headers();
  const ip_address = (header.get("x-forwarded-for") ?? "127.0.0.1").split(
    ",",
  )[0];
  const last_seen = new Date();

  const user: User = {
    id_user: "",
    first_name: validatedFields.data.first_name,
    last_name: validatedFields.data.last_name,
    username: validatedFields.data.username,
    gender: validatedFields.data.gender,
    email: validatedFields.data.email,
    password: hashedPassword,
    image_url: image_url,
    role: role,
    is_online: false,
    date_register: date_register,
    ip_address: ip_address,
    country_id: null,
    city_id: null,
    last_seen: last_seen,
    phone_country_code: null,
    phone_number: null,
  };

  const redirectTo = formData.get("redirectTo")?.toString() ?? "/";
  console.log(redirectTo);

  try {
    await saveUser(user);
  } catch (error) {
    console.error("Error:", error);
    return {
      message:
        "Failed to create user.\nError:" +
        (error instanceof Error ? error.message : "Something went wrong."),
      errors: {},
      data: data,
    };
  }

  await signIn("credentials", {
    email: user.email,
    password: validatedFields.data.password,
    redirectTo: redirectTo,
  });
}

export async function updateUserAction(
  id_user: string,
  prevState: State, //contains the state passed from the useActionState hook.
  formData: FormData,
) {
  const u = await fetchUserById(id_user);

  if (!u) {
    console.error("User not found");
    throw new Error("User not found");
  }

  const data = {
    first_name: formData.get("first_name")?.toString() ?? "",
    last_name: formData.get("last_name")?.toString() ?? "",
    username: formData.get("username")?.toString() ?? "",
    gender: Number(formData.get("gender")),
    email: formData.get("email")?.toString() ?? "",
    country_id: formData.get("country_id")?.toString() ?? "",
    city_id: formData.get("city_id")?.toString() ?? "",
    image_url: formData.get("image_url") ?? null,
    phone_country_code: formData.get("phone_country_code")?.toString() ?? "",
    phone_number:
      formData.get("phone_number")?.toString() !== ""
        ? formData.get("phone_number")?.toString()
        : null,
  };

  // Validate form fields using Zod
  const validatedFields = UpdateUserSchema.safeParse(data);

  // If form validation fails, return errors early. Otherwise, continue.
  if (!validatedFields.success) {
    console.log(data);
    return {
      message: "Missing Fields. Failed to Update User.",
      errors: validatedFields.error.flatten().fieldErrors,
      data: data,
    };
  }

  let image_url = u.image_url;
  if (
    validatedFields.data.image_url &&
    validatedFields.data.image_url.size !== 0
  ) {
    image_url = await saveAvatar(
      validatedFields.data.image_url ?? null,
      validatedFields.data.gender,
    );
    if (u.image_url !== "/users/0.png" && u.image_url !== "/users/1.png") {
      removeAvatar(u.image_url);
    }
  }

  const header = await headers();
  const ip_address = (header.get("x-forwarded-for") ?? "127.0.0.1").split(
    ",",
  )[0];

  const last_seen = new Date();
  if (!validatedFields.data.phone_number)
    validatedFields.data.phone_country_code = null;

  const user: User = {
    id_user: u.id_user,
    first_name: validatedFields.data.first_name,
    last_name: validatedFields.data.last_name,
    username: validatedFields.data.username,
    gender: validatedFields.data.gender,
    email: validatedFields.data.email,
    password: u.password,
    image_url: image_url,
    role: u.role,
    is_online: false,
    date_register: u.date_register,
    ip_address: ip_address,
    country_id: getNullableNumber(validatedFields.data.country_id),
    city_id: getNullableNumber(validatedFields.data.city_id),
    last_seen: last_seen,
    phone_country_code: validatedFields.data.phone_country_code ?? null,
    phone_number: validatedFields.data.phone_number ?? null,
  };

  try {
    await saveUser(user);
  } catch {
    console.error("Error:", error);
    return {
      message: `Failed to Update User, please try again.\nError:${error instanceof Error ? error.message : ""}`,
      errors: {},
      data: data,
    };
  }

  const redirectTo = (formData.get("redirectTo") as string) ?? "/";
  //Clear the client-side router cache that stores the route segments in the user's browser for a time, and trigger a new request to the server:
  //Once the database has been updated, the /admin/users path will be revalidated, and fresh data will be fetched from the server.
  revalidatePath(redirectTo);
  //Redirect the user back to the /admin/users page:
  redirect(redirectTo);
}

export async function deleteUserAction(id: string) {
  const u = await fetchUserById(id);

  if (!u) {
    console.error("User not found");
    throw new Error("User not found");
  }

  if (u.image_url !== "/users/0.png" && u.image_url !== "/users/1.png") {
    removeAvatar(u.image_url);
  }

  await deleteUser(id);
  revalidatePath("/admin/users");
}

function getNullableNumber(value) {
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}

export async function createUserByAdminAction(
  prevState: State,
  formData: FormData,
) {
  //state : contains the state passed from the useActionState hook.
  const data = {
    first_name: formData.get("first_name")?.toString() ?? "",
    last_name: formData.get("last_name")?.toString() ?? "",
    username: formData.get("username")?.toString() ?? "",
    gender: Number(formData.get("gender")),
    email: formData.get("email")?.toString() ?? "",
    password: formData.get("password")?.toString() ?? "",
    password_confirm: formData.get("password_confirm")?.toString() ?? "",
    role: Number(formData.get("role")),
    country_id: formData.get("country_id")?.toString() ?? "",
    city_id: formData.get("city_id")?.toString() ?? "",
    image_url: formData.get("image_url") ?? null,
    phone_country_code: formData.get("phone_country_code")?.toString() ?? "",
    phone_number:
      formData.get("phone_number")?.toString() !== ""
        ? formData.get("phone_number")?.toString()
        : null,
  };

  // Validate form fields using Zod
  const validatedFields = CreateUserByAdminSchema.safeParse(data);

  // If form validation fails, return errors early. Otherwise, continue.
  if (!validatedFields.success) {
    return {
      message: "Missing Fields. Failed to Create User.",
      errors: validatedFields.error.flatten().fieldErrors,
      data: data,
    };
  }

  const image_url = await saveAvatar(
    validatedFields.data.image_url ?? null,
    validatedFields.data.gender,
  );

  const hashedPassword = await bcrypt.hash(validatedFields.data.password, 10);
  const date_register = new Date();
  const header = await headers();
  const ip_address = (header.get("x-forwarded-for") ?? "127.0.0.1").split(
    ",",
  )[0];
  const last_seen = new Date();
  if (!validatedFields.data.phone_number)
    validatedFields.data.phone_country_code = null;

  const user: User = {
    id_user: "",
    first_name: validatedFields.data.first_name,
    last_name: validatedFields.data.last_name,
    username: validatedFields.data.username,
    gender: validatedFields.data.gender,
    email: validatedFields.data.email,
    password: hashedPassword,
    image_url: image_url,
    role: validatedFields.data.role,
    is_online: false,
    date_register: date_register,
    ip_address: ip_address,
    country_id: getNullableNumber(validatedFields.data.country_id),
    city_id: getNullableNumber(validatedFields.data.city_id),
    last_seen: last_seen,
    phone_country_code: validatedFields.data.phone_country_code ?? null,
    phone_number: validatedFields.data.phone_number ?? null,
  };

  try {
    await saveUser(user);
  } catch {
    console.error("Error:", error);
    return {
      message: `Failed to Create User, please try again.\nError:${error instanceof Error ? error.message : ""}`,
      errors: {},
      data: data,
    };
  }

  //Clear the client-side router cache that stores the route segments in the user's browser for a time, and trigger a new request to the server:
  //Once the database has been updated, the /admin/users path will be revalidated, and fresh data will be fetched from the server.
  revalidatePath("/admin/users");
  //Redirect the user back to the /admin/users page:
  redirect("/admin/users");
}

export async function updateUserProfileByAdminAction(
  id_user: string,
  prevState: State, //contains the state passed from the useActionState hook.
  formData: FormData,
) {
  const u = await fetchUserById(id_user);

  if (!u) {
    console.error("User not found");
    throw new Error("User not found");
  }

  const data = {
    first_name: formData.get("first_name")?.toString() ?? "",
    last_name: formData.get("last_name")?.toString() ?? "",
    username: formData.get("username")?.toString() ?? "",
    gender: Number(formData.get("gender")),
    email: formData.get("email")?.toString() ?? "",
    role: Number(formData.get("role")),
    country_id: formData.get("country_id")?.toString() ?? "",
    city_id: formData.get("city_id")?.toString() ?? "",
    image_url: formData.get("image_url") ?? null,
    phone_country_code: formData.get("phone_country_code")?.toString() ?? "",
    phone_number:
      formData.get("phone_number")?.toString() !== ""
        ? formData.get("phone_number")?.toString()
        : null,
  };

  // Validate form fields using Zod
  const validatedFields = UpdateUserProfileByAdminSchema.safeParse(data);

  // If form validation fails, return errors early. Otherwise, continue.
  if (!validatedFields.success) {
    return {
      message: "Missing Fields. Failed to Update User.",
      errors: validatedFields.error.flatten().fieldErrors,
      data: data,
    };
  }

  let image_url = u.image_url;
  if (
    validatedFields.data.image_url &&
    validatedFields.data.image_url.size !== 0
  ) {
    image_url = await saveAvatar(
      validatedFields.data.image_url ?? null,
      validatedFields.data.gender,
    );
    if (u.image_url !== "/users/0.png" && u.image_url !== "/users/1.png") {
      removeAvatar(u.image_url);
    }
  }

  const header = await headers();
  const ip_address = (header.get("x-forwarded-for") ?? "127.0.0.1").split(
    ",",
  )[0];

  const last_seen = new Date();
  if (!validatedFields.data.phone_number)
    validatedFields.data.phone_country_code = null;

  const user: User = {
    id_user: u.id_user,
    first_name: validatedFields.data.first_name,
    last_name: validatedFields.data.last_name,
    username: validatedFields.data.username,
    gender: validatedFields.data.gender,
    email: validatedFields.data.email,
    password: u.password,
    image_url: image_url,
    role: validatedFields.data.role,
    is_online: false,
    date_register: u.date_register,
    ip_address: ip_address,
    country_id: getNullableNumber(validatedFields.data.country_id),
    city_id: getNullableNumber(validatedFields.data.city_id),
    last_seen: last_seen,
    phone_country_code: validatedFields.data.phone_country_code ?? null,
    phone_number: validatedFields.data.phone_number ?? null,
  };

  try {
    await saveUser(user);
  } catch {
    console.error("Error:", error);
    return {
      message: `Failed to Update User, please try again.\nError:${error instanceof Error ? error.message : ""}`,
      errors: {},
      data: data,
    };
  }

  const redirectTo = (formData.get("redirectTo") as string) ?? "/";
  //Clear the client-side router cache that stores the route segments in the user's browser for a time, and trigger a new request to the server:
  //Once the database has been updated, the /admin/users path will be revalidated, and fresh data will be fetched from the server.
  revalidatePath(redirectTo);
  //Redirect the user back to the /admin/users page:
  redirect(redirectTo);
}

export async function updateUserPasswordAction(
  id_user: string,
  prevState: State, //contains the state passed from the useActionState hook.
  formData: FormData,
) {
  const u = await fetchUserById(id_user);

  if (!u) {
    console.error("User not found");
    throw new Error("User not found");
  }

  const data = {
    password: formData.get("password")?.toString() ?? "",
    password_confirm: formData.get("password_confirm")?.toString() ?? "",
  };

  // Validate form fields using Zod
  const validatedFields = UpdateUserPasswordByAdminSchema.safeParse(data);

  // If form validation fails, return errors early. Otherwise, continue.
  if (!validatedFields.success) {
    return {
      message: "Missing Fields. Failed to Update User.",
      errors: validatedFields.error.flatten().fieldErrors,
      data: data,
    };
  }

  const hashedPassword = await bcrypt.hash(validatedFields.data.password, 10);
  const header = await headers();
  const ip_address = (header.get("x-forwarded-for") ?? "127.0.0.1").split(
    ",",
  )[0];
  const last_seen = new Date();

  const user: User = {
    id_user: u.id_user,
    first_name: u.first_name,
    last_name: u.last_name,
    username: u.username,
    gender: u.gender,
    email: u.email,
    password: hashedPassword,
    image_url: u.image_url,
    role: u.role,
    is_online: false,
    date_register: u.date_register,
    ip_address: ip_address,
    country_id: u.country_id,
    city_id: u.city_id,
    last_seen: last_seen,
    phone_country_code: u.phone_country_code,
    phone_number: u.phone_number,
  };

  try {
    await saveUser(user);
  } catch {
    console.error("Error:", error);
    return {
      message: `Failed to Update Password, please try again.\nError:${error instanceof Error ? error.message : ""}`,
      errors: {},
      data: data,
    };
  }

  const redirectTo = (formData.get("redirectTo") as string) ?? "/";
  //Clear the client-side router cache that stores the route segments in the user's browser for a time, and trigger a new request to the server:
  //Once the database has been updated, the /admin/users path will be revalidated, and fresh data will be fetched from the server.
  revalidatePath(redirectTo);
  //Redirect the user back to the /admin/users page:
  redirect(redirectTo);
}

export async function sendResetPasswordEmailAction(
  prevState: State,
  formData: FormData,
) {
  // Get the email from the form data and find the corresponding user in the database
  const email = formData.get("email") as string;
  if (!email) {
    return { error: "Email requis" };
  }
  const user = await getUserByEmail(email);

  // Ne pas révéler si l'email existe ou non
  if (!user) {
    return { success: "Si ce compte existe, un email a été envoyé." };
  }

  // Generate a secure random token and save it in the database with an expiration time (e.g., 30 minutes)
  const token = crypto.randomBytes(32).toString("hex");
  const expires_at = new Date(Date.now() + 1000 * 60 * 30); // 30 min

  // Save the token in the database (you need to create a table for this, e.g., password_reset_tokens)
  await savePasswordResetToken({
    id: "",
    user_id: user.id_user,
    token,
    expires_at,
    created_at: new Date(),
  } as PasswordResetToken);

  const resetLink = `${process.env.APP_URL}/reset-password?token=${token}`;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "App <onboarding@resend.dev>";

  // Send an email to the user with the reset link (you need to implement the sendEmail function)
  const { data, error } = await resend.emails.send({
    from: fromEmail,
    to: user.email,
    subject: "Réinitialisation du mot de passe",
    html: `
      <p>Tu as demandé une réinitialisation de mot de passe.</p>
      <p><a href="${resetLink}">Cliquer ici pour choisir un nouveau mot de passe</a></p>
      <p>Ce lien expire dans 30 minutes.</p>
    `,
  });

  if (error) {
    console.error("RESEND ERROR:", error);
    return { message: "Erreur lors de l'envoi de l'email" };
  }
  return { message: "Si ce compte existe, un email a été envoyé." };
}

export async function resetPasswordAction(
  prevState: State,
  formData: FormData,
) {
  const token = formData.get("token")?.toString() ?? "";

  if (!token) {
    console.error("Invalid token");
    return { message: `Invalid token: ${token}` };
  }

  const data = {
    password: formData.get("password")?.toString() ?? "",
    password_confirm: formData.get("password_confirm")?.toString() ?? "",
  };

  // Validate form fields using Zod
  const validatedFields = UpdateUserPasswordByAdminSchema.safeParse(data);

  // If form validation fails, return errors early. Otherwise, continue.
  if (!validatedFields.success) {
    return {
      message: "Missing Fields. Failed to Update User.",
      errors: validatedFields.error.flatten().fieldErrors,
      data: data,
    };
  }

  const resetToken = await fetchPasswordResetTokenByToken(token);

  if (!resetToken) {
    return { message: "Invalid token" };
  }

  if (resetToken.expiresAt < new Date()) {
    return { message: "Expired token" };
  }

  const hashedPassword = await bcrypt.hash(validatedFields.data.password, 10);

  try {
    await updateUsersPassword(resetToken.user_id, hashedPassword);
  } catch (error) {
    console.error("Error:", error);
    return {
      message: `Failed to reset password, please try again.\nError:${error instanceof Error ? error.message : ""}`,
    };
  }

  await deletePasswordResetTokenByToken(token);

  revalidatePath("/login");
  redirect("/login");
}
