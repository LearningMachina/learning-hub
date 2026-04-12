/*
A seed script to populate the database with an initial set of data.
The script uses SQL to create the tables, and the data from placeholder-data.ts file to populate them after they've been created.
*/
import connectionPool from "@/libs/db/db";
import { NextRequest /*, NextResponse*/ } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import bcrypt from "bcrypt";
import { headers } from "next/headers";
import { ROLES } from "@/libs/auth/roles";
import { GENDER } from "@/models/entities/User";

const pool = await connectionPool.connect();

async function seedUsers(req: NextRequest) {
  try {
    //id_user SERIAL PRIMARY KEY,
    await pool.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id_user UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        first_name varchar(50) NOT NULL,
        last_name varchar(50) NOT NULL,
        username varchar(50) NOT NULL UNIQUE,
        gender smallint DEFAULT 1,
        email varchar(128) NOT NULL UNIQUE,
        password varchar(250) NOT NULL,
        role smallint DEFAULT 0,
        phone_country_code VARCHAR(6),
        phone_number VARCHAR(20),
        is_online boolean DEFAULT false,
        date_register TIMESTAMPTZ DEFAULT NOW(),
        last_seen TIMESTAMPTZ DEFAULT NOW(),
        ip_address varchar(255),
        image_url varchar(255),
        country_id int references countries(id_country),
        city_id int references cities(id_city)
      )
    `);

    // Add admin user
    const first_name = "admin";
    const last_name = "admin";
    const username = "admin";
    const email = "admin@learning-machina.com";
    const hashedPassword = await bcrypt.hash("123456", 10);
    const date_register = new Date();
    const header = await headers();
    const ip_address = (header.get("x-forwarded-for") ?? "127.0.0.1").split(
      ",",
    )[0];

    await pool.query(`
        INSERT INTO users (first_name, last_name, username, gender, email, password,role, date_register, ip_address)
        VALUES ('${first_name}', '${last_name}', '${username}', ${GENDER.MAN}, '${email}', '${hashedPassword}', ${ROLES.ADMIN}, '${date_register.toISOString()}', '${ip_address}')
        ON CONFLICT (id_user) DO NOTHING;
      `);
  } catch (error) {
    console.error("Error:", error);
  }
}

async function createTablesCountriesAndCities() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS countries (
      id_country SERIAL PRIMARY KEY,
      iso_code VARCHAR(3) NOT NULL UNIQUE,
      name_en TEXT,
      name_fr TEXT,
      name_es TEXT,
      name_ar TEXT,
      phone_code VARCHAR(10)
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS cities (
      id_city SERIAL PRIMARY KEY,
      country_id INT REFERENCES countries(id_country) ON DELETE CASCADE,
      name TEXT NOT NULL,
      UNIQUE(country_id, name)
    );
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_country_iso ON countries(iso_code);
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_city_country ON cities(country_id);
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_city_name ON cities(name);
  `);
}

type CountryItem = {
  iso: string;
  name_en: string;
  name_fr: string;
  name_es: string;
  name_ar: string;
  cities: string[];
  phone_code: string;
};

async function seedCountriesAndCities() {
  const filePath = path.join(
    process.cwd(),
    "src/datas",
    "countries_cities_with_phone_code.json",
  );
  const fileContent = await readFile(filePath, "utf-8");
  const data: CountryItem[] = JSON.parse(fileContent);

  try {
    await pool.query("BEGIN");

    for (const country of data) {
      const countryRes = await pool.query(
        `
        INSERT INTO countries (iso_code, name_en, name_fr, name_es, name_ar, phone_code)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (iso_code)
        DO UPDATE SET
          name_en = EXCLUDED.name_en,
          name_fr = EXCLUDED.name_fr,
          name_es = EXCLUDED.name_es,
          name_ar = EXCLUDED.name_ar
        RETURNING id_country
        `,
        [
          country.iso,
          country.name_en,
          country.name_fr,
          country.name_es,
          country.name_ar,
          country.phone_code,
        ],
      );

      const countryId = countryRes.rows[0].id;

      for (const city of country.cities ?? []) {
        await pool.query(
          `
          INSERT INTO cities (country_id, name)
          VALUES ($1, $2)
          ON CONFLICT (country_id, name) DO NOTHING
          `,
          [countryId, city],
        );
      }
    }

    await pool.query("COMMIT");
  } catch (error) {
    console.log("Error:", error);
    await pool.query("ROLLBACK");
    throw error;
  } finally {
    pool.release();
  }
}

async function createTableResetTokens() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id SERIAL PRIMARY KEY,
      user_id UUID REFERENCES users(id_user) ON DELETE CASCADE,
      token VARCHAR(255) NOT NULL UNIQUE,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}

export async function GET(req: NextRequest) {
  try {
    await createTablesCountriesAndCities();
    await seedCountriesAndCities();
    await seedUsers(req);
    await createTableResetTokens();

    return Response.json({ message: "Database seeded successfully" });
  } catch (error) {
    return Response.json({ error }, { status: 500 });
  }
}
