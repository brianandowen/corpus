import { neon } from "@neondatabase/serverless";
import * as dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env.local") });
dotenv.config({ path: path.resolve(__dirname, "../.env") });

async function initDb() {
  const sql = neon(process.env.DATABASE_URL!);

  console.log("Dropping existing tables (if any)...");
  await sql`DROP TABLE IF EXISTS strength_records CASCADE`;
  await sql`DROP TABLE IF EXISTS stairmaster_records CASCADE`;
  await sql`DROP TABLE IF EXISTS running_records CASCADE`;
  await sql`DROP TABLE IF EXISTS weight_records CASCADE`;
  await sql`DROP TABLE IF EXISTS users CASCADE`;

  console.log("Creating users table...");
  await sql`
    CREATE TABLE users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      display_name VARCHAR(50) NOT NULL,
      password_hash TEXT NOT NULL,
      baseline_weight NUMERIC(5,2) NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  console.log("Creating weight_records table...");
  await sql`
    CREATE TABLE weight_records (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      record_date DATE NOT NULL,
      weight_kg NUMERIC(5,2) NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(user_id, record_date)
    )
  `;

  console.log("Creating running_records table...");
  await sql`
    CREATE TABLE running_records (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      record_date DATE NOT NULL,
      duration_minutes INTEGER NOT NULL,
      distance_km NUMERIC(4,2),
      note TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  console.log("Creating stairmaster_records table...");
  await sql`
    CREATE TABLE stairmaster_records (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      record_date DATE NOT NULL,
      duration_minutes INTEGER NOT NULL,
      level INTEGER,
      note TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  console.log("Creating strength_records table...");
  await sql`
    CREATE TABLE strength_records (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      record_date DATE NOT NULL,
      body_part VARCHAR(20) NOT NULL CHECK (body_part IN ('upper', 'lower')),
      exercises TEXT NOT NULL,
      total_sets INTEGER,
      note TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  console.log("Creating indexes...");
  await sql`CREATE INDEX idx_weight_user_date ON weight_records(user_id, record_date DESC)`;
  await sql`CREATE INDEX idx_running_user_date ON running_records(user_id, record_date DESC)`;
  await sql`CREATE INDEX idx_stair_user_date ON stairmaster_records(user_id, record_date DESC)`;
  await sql`CREATE INDEX idx_strength_user_date ON strength_records(user_id, record_date DESC)`;

  console.log("✅ Database initialized successfully!");
}

initDb().catch((err) => {
  console.error("❌ Init failed:", err);
  process.exit(1);
});
