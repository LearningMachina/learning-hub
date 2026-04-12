import { CityJoinCountry } from "@/models/entities/City";

export type User = {
  id_user: string;
  first_name: string;
  last_name: string;
  username: string | null;
  gender: number;
  email: string;
  password: string;
  image_url: string | null;
  phone_country_code: string | null;
  phone_number: string | null;
  country_id: number | null;
  city_id: number | null;
  role: number;
  is_online: boolean;
  last_seen: Date;
  date_register: Date;
  ip_address: string;
};

export type UserWithLocation = User & {
  cityJoinCountry: CityJoinCountry;
};

export const GENDER = {
  MAN: 0,
  WOMAN: 1,
} as const;

export type Gender = (typeof GENDER)[keyof typeof GENDER] | null; // export type Role = 0 | 1 | null

export const GENDER_LABELS = {
  [GENDER.MAN]: "Man",
  [GENDER.WOMAN]: "Woman",
};

export function getGenderLabel(gender: Gender) {
  switch (gender) {
    case GENDER.MAN:
      return "Man";
    case GENDER.WOMAN:
      return "Woman";
    default:
      return "Unknown";
  }
}

export function isUserOnline(lastSeen: Date | null) {
  if (!lastSeen) return false;
  const diff = Date.now() - new Date(lastSeen).getTime();
  return diff < 60 * 1000; // 60 secondes
}

export const getFullName = (user: User) =>
  `${user.first_name} ${user.last_name}`.trim();

export const getInitials = (user: User) => {
  const a = user.first_name?.[0] ?? "";
  const b = user.last_name?.[0] ?? "";
  return (
    `${a}${b}`.toUpperCase() || user.username?.slice(0, 2).toUpperCase() || "U"
  );
};
