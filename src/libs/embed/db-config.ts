// Create database instance using Drizzle ORM and Neon client
//import { drizzle } from "drizzle-orm/postgres-js";
import { drizzle } from "drizzle-orm/neon-http";
// To create the connection
import { neon } from "@neondatabase/serverless";
// To load the environment variables from the .env file
// Next.js automatically loads environment variables from .env.local, but we need to load it manually here
// so we can use this lib in other contexts (like a Node.js script or a serverless function)
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

// Create SQL client using Neon to connect to the PostgreSQL database using the connection string from the environment variable
const sql = neon(process.env.NEON_DATABASE_URL!); // The `!` to let TypeScript know we know what we're doing.

// Create Drizzle ORM instance (the `db` object) using the SQL client
export const db = drizzle(sql);
