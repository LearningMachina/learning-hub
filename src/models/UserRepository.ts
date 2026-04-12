//import { NextResponse } from "next/server";
import { User, GENDER, Gender } from "@/models/entities/User";
import { Role } from "@/libs/auth/roles";
import connectionPool from "@/libs/db/db";

const pool = await connectionPool.connect();

export async function fetchUsers() {
  try {
    const rst = await pool.query(`
      SELECT * FROM users
      ORDER BY first_name, last_name, username
      `);
    const data = <User[]>rst.rows;
    return data;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch users.");
  }
}

export async function fetchUserById(id: string) {
  try {
    const data = await pool.query<User[]>(`
      SELECT * FROM users
      WHERE id_user = '${id}';
    `);

    return data.rows[0];
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch user.");
  }
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  try {
    const user = await pool.query<User[]>(
      `SELECT * FROM users WHERE email='${email}'`,
    );
    return user.rows[0];
  } catch (error) {
    console.error("Failed to fetch user:", error);
    throw new Error("Failed to fetch user.");
  }
}
export function getUserByEmail2(email: string): Promise<User | undefined> {
  try {
    const user = pool.query<User[]>(
      `SELECT * FROM users WHERE email='${email}'`,
    );
    return user.rows[0];
  } catch (error) {
    console.error("Failed to fetch user:", error);
    throw new Error("Failed to fetch user.");
  }
}

// returns the items based on the search query and the page number.
const ITEMS_PER_PAGE = 10;
export async function fetchFilteredUsers(
  query: string,
  currentPage: number,
  role: Role = null,
  gender: Gender = null,
) {
  const offset = (currentPage - 1) * ITEMS_PER_PAGE;

  // Build the WHERE clause based on the presence of role and gender filters:
  const conditions: string[] = [];
  if (role !== null) {
    conditions.push(`role = ${role}`);
  }
  if (gender !== null) {
    conditions.push(`gender = ${gender}`);
  }
  const whereClause =
    conditions.length > 0 ? `AND ${conditions.join(" AND ")}` : "";

  try {
    const data = await pool.query<User[]>(`
      SELECT * FROM users
      WHERE
      (
        first_name ILIKE '${`%${query}%`}' OR
        last_name ILIKE '${`%${query}%`}' OR
        username ILIKE '${`%${query}%`}' OR
        email ILIKE '${`%${query}%`}'
      )
        ${whereClause}
      ORDER BY first_name, last_name
      LIMIT ${ITEMS_PER_PAGE} OFFSET ${offset}
    `);

    return data.rows;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch users.");
  }
}

// returns the total number of pages based on the search query.
// For example, if there are 12 items that match the search query, and each page displays 6 items, then the total number of pages would be 2.
export async function fetchFilteredUsersPagesNumber(
  query: string,
  role: Role = null,
  gender: Gender = null,
) {
  // Build the WHERE clause based on the presence of role and gender filters:
  const conditions: string[] = [];
  if (role !== null) {
    conditions.push(`role = ${role}`);
  }
  if (gender !== null) {
    conditions.push(`gender = ${gender}`);
  }
  const whereClause =
    conditions.length > 0 ? `AND ${conditions.join(" AND ")}` : "";

  try {
    const data = await pool.query<User[]>(`
		SELECT COUNT(*)
		FROM users
		WHERE
    (
		  first_name ILIKE '${`%${query}%`}' OR
      last_name ILIKE '${`%${query}%`}' OR
      username ILIKE '${`%${query}%`}' OR
      email ILIKE '${`%${query}%`}'
    )
    ${whereClause}
    `);

    const totalPages = Math.ceil(Number(data.rows[0].count) / ITEMS_PER_PAGE);
    return totalPages;
  } catch (err) {
    console.error("Database Error:", err);
    throw new Error("Failed to fetch pages number.");
  }
}

export async function fetchLatestUsers() {
  try {
    const rst = await pool.query(`
      SELECT * FROM users
      LEFT JOIN countries ON users.country_id = countries.id_country
      LEFT JOIN cities ON users.city_id = cities.id_city
      ORDER BY users.date_register DESC
      LIMIT 5`);
    const data = rst.rows;
    return data;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch the latest users.");
  }
}

export async function saveUser(entity: User) {
  if (entity.id_user === "") {
    try {
      await pool.query(`
        INSERT INTO users (first_name, last_name, username, gender, email, password, image_url, role, date_register, last_seen, ip_address, country_id, city_id, phone_country_code, phone_number)
        VALUES ('${entity.first_name}', '${entity.last_name}', '${entity.username}', ${entity.gender}, '${entity.email}', '${entity.password}', '${entity.image_url}', ${entity.role}, '${entity.date_register.toISOString()}', '${entity.last_seen.toISOString()}', '${entity.ip_address}', ${entity.country_id}, ${entity.city_id}, '${entity.phone_country_code}', '${entity.phone_number}' )
      `);
    } catch (error) {
      console.error(error);
      throw error; //new Error("Database Error: Failed to Create User.");
    }
  } else {
    try {
      await pool.query(`
        UPDATE users
        SET first_name = '${entity.first_name}', last_name = '${entity.last_name}', username = '${entity.username}', gender = ${entity.gender}, email = '${entity.email}', password = '${entity.password}', role=${entity.role}, country_id=${entity.country_id}, city_id=${entity.city_id}, image_url='${entity.image_url}', last_seen='${entity.last_seen.toISOString()}', ip_address='${entity.ip_address}', phone_country_code='${entity.phone_country_code}', phone_number='${entity.phone_number}' 
        WHERE id_user = '${entity.id_user}'
      `);
    } catch (error) {
      console.error(error);
      throw error; //new Error("Database Error: Failed to Update User.");
    }
  }
}

export async function updateUsersPassword(
  id_user: string,
  newPassword: string,
) {
  try {
    await pool.query(`
        UPDATE users
        SET password = '${newPassword}'
        WHERE id_user = '${id_user}'
      `);
  } catch (error) {
    console.error(error);
    throw error; //new Error("Database Error: Failed to Update User.");
  }
}

export async function deleteUser(id: string) {
  try {
    await pool.query(`DELETE FROM users WHERE id_user = '${id}'`);
  } catch (error) {
    console.error(error);
    throw new Error("Database Error: Failed to Delete User.");
  }
}

export async function countUsers() {
  try {
    const total = await pool.query(`SELECT count(*) FROM users`);

    return total.rows[0].count;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch users.");
  }
}

export async function countUsersByRole(role: Role) {
  try {
    const total = await pool.query(
      `SELECT count(*) FROM users WHERE role = ${role}`,
    );

    return total.rows[0].count;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch users.");
  }
}

export async function countUsersByGender(gender: Gender) {
  try {
    const total = await pool.query(
      `SELECT count(*) FROM users WHERE gender = ${gender}`,
    );

    return total.rows[0].count;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch users.");
  }
}

export async function setOnlineByEmail(email: string) {
  try {
    await pool.query(`
        UPDATE users
        SET is_online = ${true}, last_seen = NOW() 
        WHERE email = '${email}'
      `);
  } catch (error) {
    // We'll log the error to the console for now
    console.error(error);
    return {
      message: "Database Error: Failed to set the User offline.",
    };
  }
}

export async function setOfflineByEmail(email: string) {
  try {
    await pool.query(`
        UPDATE users
        SET is_online = ${false}, last_seen = NOW() 
        WHERE email = '${email}'
      `);
  } catch (error) {
    // We'll log the error to the console for now
    console.error(error);
    return {
      message: "Database Error: Failed to set the User offline.",
    };
  }
}
