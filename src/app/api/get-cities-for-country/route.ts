import { fetchCitiesForCountry } from "@/models/CityRepository";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const country = searchParams.get("country");

  const cities = await fetchCitiesForCountry(
    isNaN(Number(country)) ? null : Number(country),
  );
  return Response.json(cities);
}
