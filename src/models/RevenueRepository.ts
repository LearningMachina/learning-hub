import { Revenue } from "@/models/entities/Revenue";
import connectionPool from "@/libs/db/db";
const pool = await connectionPool.connect();

export async function fetchRevenue() {
  try {
    // Artificially delay a response for demo purposes.
    //console.log("Fetching revenue data...");
    //await new Promise((resolve) => setTimeout(resolve, 3000));

    const data = await pool.query(`SELECT * FROM revenue`); //<Revenue[]>

    //console.log("Data fetch completed after 3 seconds.");

    return data.rows<Revenue[]>;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch revenue data.");
  }
}
