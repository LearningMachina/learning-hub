import { Country } from "@/models/entities/Country";
import connectionPool from "@/libs/db/db";
import { CityJoinCountry } from "@/models/entities/City";

const pool = await connectionPool.connect();

export async function fetchCountries() {
  try {
    const rst = await pool.query(`
      SELECT * FROM countries
      ORDER BY name_en
      `);
    const data = <Country[]>rst.rows;
    return data;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch countries.");
  }
}

export async function fetchCountryById(id: number) {
  try {
    const data = await pool.query<Country[]>(`
      SELECT * FROM countries
      WHERE id_country = '${id}';
    `);

    return data.rows[0];
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch country.");
  }
}

export async function fetchCountryJoinCityByIds(
  idCountry: number | null,
  idCity: number | null,
) {
  try {
    const data = await pool.query<CityJoinCountry>(`
      SELECT * FROM countries
      LEFT JOIN cities ON cities.country_id = countries.id_country AND cities.id_city = ${idCity}
      WHERE id_country = ${idCountry};
    `);

    if (data.rows?.length > 0) return data.rows[0];
    else return null;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch city.");
  }
}

// returns the items based on the search query and the page number.
const ITEMS_PER_PAGE = 10;
export async function fetchFilteredCountries(
  query: string,
  currentPage: number,
) {
  const offset = (currentPage - 1) * ITEMS_PER_PAGE;

  try {
    const data = await pool.query<Country[]>(`
      SELECT * FROM countries
      WHERE
        iso_code ILIKE '${`%${query}%`}' OR
        name_en ILIKE '${`%${query}%`}' OR
        name_fr ILIKE '${`%${query}%`}' OR
        name_es ILIKE '${`%${query}%`}' OR
        name_ar ILIKE '${`%${query}%`}'
      ORDER BY iso_code, name_en
      LIMIT ${ITEMS_PER_PAGE} OFFSET ${offset}
    `);

    return data.rows;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch countries.");
  }
}

// returns the total number of pages based on the search query.
// For example, if there are 12 items that match the search query, and each page displays 6 items, then the total number of pages would be 2.
export async function fetchFilteredCountriesPagesNumber(query: string) {
  try {
    const data = await pool.query<Country[]>(`
		SELECT COUNT(*)
		FROM countries
		WHERE
		    iso_code ILIKE '${`%${query}%`}' OR
        name_en ILIKE '${`%${query}%`}' OR
        name_fr ILIKE '${`%${query}%`}' OR
        name_es ILIKE '${`%${query}%`}' OR
        name_ar ILIKE '${`%${query}%`}'
        `);

    const totalPages = Math.ceil(Number(data.rows[0].count) / ITEMS_PER_PAGE);
    return totalPages;
  } catch (err) {
    console.error("Database Error:", err);
    throw new Error("Failed to fetch pages number.");
  }
}

export async function saveCountry(entity: Country) {
  if (entity.id_country === "") {
    try {
      await pool.query(`
        INSERT INTO countries (iso_code, name_en, name_fr, name_es, name_ar)
        VALUES ('${entity.iso_code}', '${entity.name_en}', '${entity.name_fr}', '${entity.name_es}', '${entity.name_ar}' )
      `);
    } catch (error) {
      // We'll log the error to the console for now
      console.error(error);
      return {
        message: "Database Error: Failed to Create Country.",
      };
    }
  } else {
    try {
      await pool.query(`
        UPDATE countries
        SET iso_code = '${entity.iso_code}', name_en = '${entity.name_en}', name_fr = '${entity.name_fr}', name_es = '${entity.name_es}', name_ar = '${entity.name_ar}' 
        WHERE id_country = '${entity.id_country}'
      `);
    } catch (error) {
      // We'll log the error to the console for now
      console.error(error);
      return {
        message: "Database Error: Failed to Update Country.",
      };
    }
  }
}

export async function deleteCountry(id: number) {
  await pool.query(`DELETE FROM countries WHERE id_country = '${id}'`);
}

export async function countCountries() {
  try {
    const total = await pool.query(`SELECT count(*) FROM countries`);

    return total.rows[0].count;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch countries.");
  }
}
