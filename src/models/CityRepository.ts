import { City, CityJoinCountry } from "@/models/entities/City";
import connectionPool from "@/libs/db/db";

const pool = await connectionPool.connect();

export async function fetchCities() {
  try {
    const rst = await pool.query(`
      SELECT * FROM cities
      ORDER BY name
      `);
    const data = <City[]>rst.rows;
    return data;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch cities.");
  }
}

export async function fetchCitiesForCountry(id: number | null) {
  if (!id) id = 0;

  try {
    const rst = await pool.query(`
      SELECT * FROM cities
      WHERE country_id = '${id}'
      ORDER BY name
      `);

    const data = <City[]>rst.rows;
    return data;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch cities.");
  }
}

export async function fetchCityById(id: number) {
  try {
    const data = await pool.query<City[]>(`
      SELECT * FROM cities
      WHERE id_city = '${id}';
    `);

    return data.rows[0];
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch city.");
  }
}

export async function fetchCityJoinCountryById(id: number) {
  try {
    const data = await pool.query<CityJoinCountry[]>(`
      SELECT * FROM cities
      JOIN countries ON cities.country_id = countries.id_country
      WHERE id_city = '${id}';
    `);

    return data.rows[0];
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch city.");
  }
}

// returns the items based on the search query and the page number.
const ITEMS_PER_PAGE = 10;
export async function fetchFilteredCities(query: string, currentPage: number) {
  const offset = (currentPage - 1) * ITEMS_PER_PAGE;

  try {
    const data = await pool.query<City[]>(`
      SELECT * FROM cities
      WHERE
        name ILIKE '${`%${query}%`}'
      ORDER BY name
      LIMIT ${ITEMS_PER_PAGE} OFFSET ${offset}
    `);

    return data.rows;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch cities.");
  }
}

// returns the total number of pages based on the search query.
// For example, if there are 12 items that match the search query, and each page displays 6 items, then the total number of pages would be 2.
export async function fetchFilteredCitiesPagesNumber(query: string) {
  try {
    const data = await pool.query<City[]>(`
		SELECT COUNT(*)
		FROM cities
		WHERE
		    name ILIKE '${`%${query}%`}'
        `);

    const totalPages = Math.ceil(Number(data.rows[0].count) / ITEMS_PER_PAGE);
    return totalPages;
  } catch (err) {
    console.error("Database Error:", err);
    throw new Error("Failed to fetch pages number.");
  }
}

export async function saveCity(entity: City) {
  if (entity.id_city === "") {
    try {
      await pool.query(`
        INSERT INTO cities (country_id, name)
        VALUES (${entity.country_id}, '${entity.name}' )
      `);
    } catch (error) {
      // We'll log the error to the console for now
      console.error(error);
      return {
        message: "Database Error: Failed to Create City.",
      };
    }
  } else {
    try {
      await pool.query(`
        UPDATE cities
        SET name = '${entity.name}' 
        WHERE id_city = '${entity.id_city}'
      `);
    } catch (error) {
      // We'll log the error to the console for now
      console.error(error);
      return {
        message: "Database Error: Failed to Update City.",
      };
    }
  }
}

export async function deleteCity(id: number) {
  await pool.query(`DELETE FROM cities WHERE id_city = '${id}'`);
}

export async function countCities() {
  try {
    const total = await pool.query(`SELECT count(*) FROM cities`);

    return total.rows[0].count;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch cities.");
  }
}
