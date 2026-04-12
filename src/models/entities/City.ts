export type City = {
  id_city: number;
  country_id: string;
  name: string;
};

export type CityJoinCountry = {
  id_city: number;
  country_id: string;
  name: string;
  id_country: string;
  iso_code: string;
  name_en: string;
  name_fr: string;
  name_es: string;
  name_ar: string;
};

export const getLocation = (
  city_name: string | null,
  country_name: string | null,
) => {
  return (
    [city_name, country_name].filter(Boolean).join(", ") || "Not specified"
  ); //"Non renseigné";
};
