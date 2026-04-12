"use client";

import { updateUserProfileByAdminAction, State } from "@/actions/UserActions";
import { Button } from "@/app/components/ui/button";
import { Label } from "@/app/components/ui/label";
import { Country } from "@/models/entities/Country";
import {
  UserCircleIcon,
  MapPinIcon,
  UserMinusIcon,
  UserPlusIcon,
  AtSymbolIcon,
  KeyIcon,
  CameraIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { useActionState } from "react";
import { useState, useEffect, useMemo } from "react";
import { ROLES, ROLE_LABELS } from "@/libs/auth/roles";
import { User as UserIcon, UserKey, Phone } from "lucide-react";
import clsx from "clsx";
import { City } from "@/models/entities/City";
import Image from "next/image";
import { User, GENDER, GENDER_LABELS } from "@/models/entities/User";
import { useRouter } from "next/navigation";

export default function FormProfile({
  user,
  countries,
  callbackUrl,
}: {
  user: User;
  countries: Country[];
  callbackUrl?: string;
}) {
  const updateUserProfileByAdminActionWithId =
    updateUserProfileByAdminAction.bind(null, user.id_user); // null corresponds to this of the fonction.
  const initialState: State = { message: null, errors: {}, data: {} };
  const [state, formAction] = useActionState(
    updateUserProfileByAdminActionWithId,
    initialState,
  );

  const [country, setCountry] = useState(
    state.data?.country_id ?? String(user.country_id),
  );
  const [countryName, setCountryName] = useState<string | null>(null);
  const [cityName, setCityName] = useState<string | null>(null);
  const [cities, setCities] = useState([]);
  const [selectedGender, setSelectedGender] = useState<0 | 1>(0);
  const [selectedImage, setSelectedImage] = useState<{
    file: File | null;
    url: string | null;
  }>({ file: null, url: null });
  const [phoneCode, setPhoneCode] = useState("+33");

  // Get all the cities for the selected country:
  useEffect(() => {
    async function fetchCities() {
      try {
        const res = await fetch(
          `/api/get-cities-for-country?country=${country}&q=`,
        );
        const data = await res.json();
        setCities(data);
      } catch (error) {
        console.error("Erreur lors du fetch des villes :", error);
      }
    }

    fetchCities();
  }, [country]);

  // Get the default avatar for the selected gender:
  const defaultAvatar = useMemo(() => {
    if (user.image_url === "/users/0.png" || user.image_url === "/users/1.png")
      return selectedGender === 0 ? "/users/0.png" : "/users/1.png";
    else return user.image_url;
  }, [selectedGender]);

  // show the selected image on Image Change:
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedImage({ file: null, url: null });
      return;
    }
    const fileURL = URL.createObjectURL(file);
    setSelectedImage({ file: file, url: fileURL });
  };

  // Free memory when using URL.createObjectURL(file):
  useEffect(() => {
    return () => {
      if (selectedImage.url) URL.revokeObjectURL(selectedImage.url);
    };
  }, [selectedImage]);

  // Clean the prevew image because the browser don't allows to keep data for input files and fill the phone number code:
  useEffect(() => {
    if (state.message) {
      setSelectedImage({ file: null, url: null });
    }
    setPhoneCode(
      state.data?.phone_country_code ?? user.phone_country_code ?? "+33",
    );
  }, [state]);

  const sortedCountriesByCode = [...countries].sort((a, b) =>
    a.iso_code.localeCompare(b.iso_code),
  );

  return (
    <form action={formAction}>
      <div className="rounded-md p-4 md:p-6 border border-border bg-card text-card-foreground">
        <div className="grid md:grid-cols-2 gap-4">
          {/* Gender */}
          <fieldset className="space-y-2">
            <legend className="mb-2 block text-sm font-medium text-foreground">
              Gender
            </legend>
            <div className="grid gap-4 grid-cols-2 rounded-md px-[14px] py-2 border border-border bg-background text-foreground outline-2 transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20">
              <div className="flex items-center">
                <input
                  id="man"
                  name="gender"
                  type="radio"
                  value={GENDER.MAN}
                  className="h-4 w-4 cursor-pointer border-gray-300 bg-gray-100 text-gray-600 focus:ring-2"
                  aria-describedby="gender-error"
                  defaultChecked={
                    state.data?.gender !== undefined
                      ? state.data?.gender === GENDER.MAN
                      : user.gender === GENDER.MAN
                  }
                  onChange={() => setSelectedGender(GENDER.MAN)}
                />
                <label
                  htmlFor="man"
                  className="ml-2 flex cursor-pointer items-center gap-1.5 rounded-full bg-blue-400 px-3 py-1 text-xs font-medium"
                >
                  {GENDER_LABELS[GENDER.MAN]}
                  <UserMinusIcon className="h-4 w-4" />
                </label>
              </div>
              <div className="flex items-center">
                <input
                  id="woman"
                  name="gender"
                  type="radio"
                  value={GENDER.WOMAN}
                  className="h-4 w-4 cursor-pointer border-gray-300 bg-gray-100 text-gray-600 focus:ring-2"
                  aria-describedby="gender-error" //Establishes a relationship between the element and the error message container.
                  defaultChecked={
                    state.data?.gender !== undefined
                      ? state.data?.gender === GENDER.WOMAN
                      : user.gender === GENDER.WOMAN
                  }
                  onChange={() => setSelectedGender(GENDER.WOMAN)}
                />
                <label
                  htmlFor="woman"
                  className="ml-2 flex cursor-pointer items-center gap-1.5 rounded-full bg-pink-400 px-3 py-1 text-xs font-medium"
                >
                  {GENDER_LABELS[GENDER.WOMAN]}{" "}
                  <UserPlusIcon className="h-4 w-4" />
                </label>
              </div>
            </div>
            <div id="gender-error" aria-live="polite" aria-atomic="true">
              {state.errors?.gender &&
                state.errors.gender.map((error: string) => (
                  <p className="mt-2 text-sm text-red-500" key={error}>
                    {error}
                  </p>
                ))}
            </div>
          </fieldset>

          {/* Role */}
          <fieldset className="space-y-2">
            <legend className="mb-2 block text-sm font-medium text-foreground">
              Role
            </legend>
            <div className="grid gap-4 grid-cols-2 rounded-md px-[14px] py-2 border border-border bg-background text-foreground outline-2 transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20">
              {Object.entries(ROLES).map(([k, v]) => (
                <div key={k} className="flex items-center">
                  <input
                    id={`role-${k}`}
                    name="role"
                    type="radio"
                    value={v}
                    className="h-4 w-4 cursor-pointer border-gray-300 bg-gray-100 text-gray-600 focus:ring-2"
                    aria-describedby="role-error"
                    defaultChecked={
                      state.data?.role !== undefined
                        ? state.data?.role === v
                        : user.role === v
                    }
                  />
                  <label
                    htmlFor={`role-${k}`}
                    className={clsx(
                      "ml-2 flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
                      { "bg-red-500": v === ROLES.ADMIN },
                      { "bg-green-500": v === ROLES.USER },
                    )}
                  >
                    {k} {!state.data?.role && v === ROLES.USER}
                    {v === ROLES.USER && <UserIcon className="h-4 w-4" />}
                    {v === ROLES.ADMIN && <UserKey className="h-4 w-4" />}
                  </label>
                </div>
              ))}
            </div>
            <div id="role-error" aria-live="polite" aria-atomic="true">
              {state.errors?.role &&
                state.errors.role.map((error: string) => (
                  <p className="mt-2 text-sm text-red-500" key={error}>
                    {error}
                  </p>
                ))}
            </div>
          </fieldset>
        </div>

        {/* First & Last Name */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* First Name */}
          <div className="space-y-2 relative">
            <Label htmlFor="first_name" className="block text-sm">
              First Name
            </Label>
            <input
              type="text"
              name="first_name"
              placeholder="Enter your first name"
              id="first_name"
              className="pl-6 peer block w-full cursor-pointer rounded-md border border-border bg-background text-foreground py-2 text-sm outline-2 transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
              aria-describedby="first-name-error"
              defaultValue={
                state.data?.first_name !== undefined &&
                state.data?.first_name !== ""
                  ? state.data?.first_name
                  : user.first_name
              }
            />
            <UserCircleIcon className="pointer-events-none absolute left-1 top-12 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground peer-focus:text-foreground" />
            <div id="first-name-error" aria-live="polite" aria-atomic="true">
              {state.errors?.first_name &&
                state.errors.first_name.map((error: string) => (
                  <p className="mt-2 text-sm text-red-500" key={error}>
                    {error}
                  </p>
                ))}
            </div>
          </div>
          {/* Last Name */}
          <div className="space-y-2 relative">
            <Label htmlFor="last_name" className="block text-sm">
              Last Name
            </Label>
            <input
              type="text"
              //required
              name="last_name"
              placeholder="Enter your last name"
              id="last_name"
              className="pl-6 peer block w-full cursor-pointer rounded-md border border-border bg-background text-foreground py-2 text-sm outline-2 transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
              aria-describedby="last-name-error"
              defaultValue={
                state.data?.last_name !== undefined &&
                state.data?.last_name !== ""
                  ? state.data?.last_name
                  : user.last_name
              }
            />
            <UserCircleIcon className="pointer-events-none absolute left-1 top-12 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground peer-focus:text-foreground" />
            <div id="last-name-error" aria-live="polite" aria-atomic="true">
              {state.errors?.last_name &&
                state.errors.last_name.map((error: string) => (
                  <p className="mt-2 text-sm text-red-500" key={error}>
                    {error}
                  </p>
                ))}
            </div>
          </div>
        </div>

        {/* Username and Email */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Username */}
          <div className="space-y-2 relative">
            <Label htmlFor="username" className="block text-sm">
              Username
            </Label>
            <input
              type="text"
              //required
              name="username"
              placeholder="Enter your username"
              id="username"
              className="pl-6 peer block w-full cursor-pointer rounded-md border border-border bg-background text-foreground py-2 text-sm outline-2 transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
              aria-describedby="username-error"
              defaultValue={
                state.data?.username !== undefined &&
                state.data?.username !== ""
                  ? state.data?.username
                  : user.username
              }
            />
            <UserCircleIcon className="pointer-events-none absolute left-1 top-12 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground peer-focus:text-foreground" />
            <div id="username-error" aria-live="polite" aria-atomic="true">
              {state.errors?.username &&
                state.errors.username.map((error: string) => (
                  <p className="mt-2 text-sm text-red-500" key={error}>
                    {error}
                  </p>
                ))}
            </div>
          </div>

          {/* Email */}
          <div className="space-y-2 relative">
            <Label htmlFor="email" className="block text-sm">
              Email
            </Label>
            <input
              type="email"
              //required
              name="email"
              placeholder="Enter your email address"
              id="email"
              className="pl-6 peer block w-full cursor-pointer rounded-md border border-border bg-background text-foreground py-2 text-sm outline-2 transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
              defaultValue={
                state.data?.email !== undefined && state.data?.email !== ""
                  ? state.data?.email
                  : user.email
              }
              aria-describedby="email-error"
            />
            <AtSymbolIcon className="pointer-events-none absolute left-1 top-12 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground peer-focus:text-foreground" />
            <div id="email-error" aria-live="polite" aria-atomic="true">
              {state.errors?.email &&
                state.errors.email.map((error: string) => (
                  <p className="mt-2 text-sm text-red-500" key={error}>
                    {error}
                  </p>
                ))}
            </div>
          </div>
        </div>

        {/* Phone number & Avatar and Country & City with map */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Phone number & Avatar */}
          <div className="flex flex-col h-full space-y-2">
            <div className="flex flex-col">
              <div>
                <label
                  htmlFor="phone_number"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  Phone number
                </label>
              </div>
              {/** Phone code and number */}
              <div className="flex gap-2">
                {/** Phone code with error */}
                <div>
                  <div className="relative min-w-28">
                    <select
                      key={`${phoneCode}`} // Force React à recréer complètement le <select> à chaque changement de valeur afin de préremplir le select par la valeur envoyé avec le formulaire en erreur.
                      id="phone_country_code"
                      name="phone_country_code"
                      className="peer block w-full cursor-pointer rounded-md border border-border bg-background text-foreground py-2 pl-6 text-sm outline-2 transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                      defaultValue={phoneCode}
                      aria-describedby="phone-code-error"
                    >
                      {sortedCountriesByCode.map((entity) => (
                        <option
                          key={entity.id_country}
                          value={entity.phone_code}
                        >
                          {entity.iso_code} ({entity.phone_code})
                        </option>
                      ))}
                    </select>
                    <Phone className="pointer-events-none absolute left-1.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground peer-focus:text-foreground" />
                  </div>
                  <div
                    id="phone-code-error"
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    {state.errors?.phone_country_code &&
                      state.errors.phone_country_code.map((error: string) => (
                        <p className="mt-2 text-sm text-red-500" key={error}>
                          {error}
                        </p>
                      ))}
                  </div>
                </div>
                {/** Phone number with error */}
                <div className="w-full">
                  <input
                    type="tel"
                    name="phone_number"
                    placeholder="6 12 34 56 78"
                    id="phone_number"
                    defaultValue={
                      state.data?.phone_number &&
                      state.data.phone_number !== "null"
                        ? state.data.phone_number
                        : user.phone_number && user.phone_number !== "null"
                          ? user.phone_number
                          : ""
                    }
                    className="input sz-md variant-mixed pl-2 peer block w-full cursor-pointer rounded-md border border-border bg-background text-foreground py-2 text-sm outline-2 transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                    aria-describedby="phone-number-error"
                  />
                  <div
                    id="phone-number-error"
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    {state.errors?.phone_number &&
                      state.errors.phone_number.map((error: string) => (
                        <p className="mt-2 text-sm text-red-500" key={error}>
                          {error}
                        </p>
                      ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Avatar upload */}
            <div className="flex h-full flex-col space-y-2">
              <Label className="block text-sm">Profile picture</Label>
              <div className="flex-1 flex flex-col items-center gap-4 rounded-xl border border-border bg-background p-2 outline-2">
                <div className="relative overflow-hidden rounded-full border border-border w-40 h-40 p-20">
                  <Image
                    src={selectedImage.url || defaultAvatar}
                    alt="User avatar preview"
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="w-full max-w-sm space-y-2">
                  <div className="relative">
                    <input
                      id="image_url"
                      name="image_url"
                      type="file"
                      accept="image/*"
                      defaultValue={state.data?.image_url}
                      //className="peer block w-full cursor-pointer rounded-md border border-border bg-background py-2 pl-10 pr-3 text-sm text-foreground outline-2 transition-colors file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm file:font-medium hover:file:bg-accent focus:border-ring focus:ring-2 focus:ring-ring/20"
                      className="hidden"
                      aria-describedby="image-error" //Establishes a relationship between the element and the error message container.
                      onChange={handleImageChange}
                    />
                    <label
                      htmlFor="image_url"
                      className="cursor-pointer rounded-md border border-border bg-background py-2 pl-8 pr-2 mr-2 text-sm text-foreground outline-2 transition-colors"
                    >
                      Choose image
                    </label>
                    <span className="break-all">
                      (
                      {selectedImage.file
                        ? selectedImage.file?.name
                        : "No file selected"}
                      )
                    </span>
                    <CameraIcon className="pointer-events-none absolute left-2 top-3 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    If no image is selected, a default avatar is used based on
                    gender.
                  </p>
                </div>
              </div>
              <div id="image-error" aria-live="polite" aria-atomic="true">
                {state.errors?.image_url &&
                  state.errors.image_url.map((error: string) => (
                    <p className="mt-2 text-sm text-red-500" key={error}>
                      {error}
                    </p>
                  ))}
              </div>
            </div>
          </div>

          {/* Country & City with map */}
          <div className="space-y-2">
            {/* Country */}
            <div className="">
              <label
                htmlFor="country"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                Choose country
              </label>
              <div className="relative">
                <select
                  key={`${state.data?.country_id}-${String(user.country_id)}`} // Force React à recréer complètement le <select> à chaque changement de valeur afin de préremplir le select par la valeur envoyé avec le formulaire en erreur.
                  id="country"
                  name="country_id"
                  className="peer block w-full cursor-pointer rounded-md border border-border bg-background text-foreground py-2 pl-6 text-sm outline-2 transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                  defaultValue={
                    state.data?.country_id !== undefined &&
                    state.data?.country_id !== ""
                      ? state.data?.country_id
                      : String(user.country_id)
                  }
                  aria-describedby="country-error"
                  onChange={(e) => {
                    const value = e.target.value;
                    setCountry(value);
                    const selected = countries.find(
                      (c) => c.id_country === Number(value),
                    );
                    setCountryName(selected?.name_en ?? null);
                    setPhoneCode(selected?.phone_code ?? "+33");
                  }}
                >
                  <option value="">Select a country</option>
                  {countries.map((entity) => (
                    <option
                      key={entity.id_country}
                      value={String(entity.id_country)}
                    >
                      {entity.name_en}
                    </option>
                  ))}
                </select>
                <MapPinIcon className="pointer-events-none absolute left-2 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground peer-focus:text-foreground" />
              </div>
              <div id="country-error" aria-live="polite" aria-atomic="true">
                {state.errors?.country_id &&
                  state.errors.country_id.map((error: string) => (
                    <p className="mt-2 text-sm text-red-500" key={error}>
                      {error}
                    </p>
                  ))}
              </div>
            </div>

            {/* City */}
            <div className="">
              <label
                htmlFor="city"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                Choose city
              </label>
              <div className="relative">
                <select
                  key={`${state.data?.city_id}-${String(user.city_id)}-${cities.length}`} // ${cities.length} so the city wil be selected after charging all cities
                  id="city"
                  name="city_id"
                  className="peer block w-full cursor-pointer rounded-md border border-border bg-background text-foreground py-2 pl-6 text-sm outline-2 transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                  defaultValue={
                    state.data?.city_id !== undefined &&
                    state.data?.city_id !== ""
                      ? state.data?.city_id
                      : String(user.city_id)
                  }
                  aria-describedby="city-error"
                  onChange={(e) => {
                    const value =
                      e.target.value === "" ? null : Number(e.target.value);
                    if (value !== null) {
                      const selected = cities.find((c) => c.id_city === value);
                      setCityName(selected?.name ?? null);
                    } else {
                      setCityName(null);
                    }
                  }}
                >
                  <option value="">Select a city</option>
                  {cities.map((entity: City) => (
                    <option key={entity.id_city} value={String(entity.id_city)}>
                      {entity.name}
                    </option>
                  ))}
                </select>
                <MapPinIcon className="pointer-events-none absolute left-2 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground peer-focus:text-foreground" />
              </div>
              <div id="city-error" aria-live="polite" aria-atomic="true">
                {state.errors?.city_id &&
                  state.errors.city_id.map((error: string) => (
                    <p className="mt-2 text-sm text-red-500" key={error}>
                      {error}
                    </p>
                  ))}
              </div>
            </div>

            {/* Map */}
            <div className="mt-4">
              <iframe
                title="map"
                width="100%"
                height="250"
                className="rounded-md border"
                loading="lazy"
                src={`https://www.google.com/maps?q=${encodeURIComponent(
                  `${cityName}, ${countryName}`,
                )}&output=embed`}
              />
            </div>
          </div>
        </div>

        {/* Show errors */}
        <div id="" aria-live="polite" aria-atomic="true">
          <p className="mt-2 text-sm text-red-500" key={state.message}>
            {state.message}
          </p>
        </div>
      </div>

      {/* Redirect To */}
      <input type="hidden" name="redirectTo" value={callbackUrl} />

      <div className="grid gap-4 grid-cols-2 mt-4">
        <Button className="p-0 hover:no-underline">
          <Link
            href="/admin/users"
            className="w-full m-0 py-1.5 no-underline! hover:text-background!"
          >
            Cancel
          </Link>
        </Button>
        <Button type="submit" className="cursor-pointer">
          Update Profile
        </Button>
      </div>
    </form>
  );
}
