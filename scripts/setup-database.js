/**
 * Database Setup Script
 * Run this to create all tables in PostgreSQL
 * Usage: npm run db:setup
 */

const { Pool } = require("pg")
require("dotenv").config({ path: ".env.local" })

async function setupDatabase() {
  let pool

  try {
    // Parse DATABASE_URL or use individual env variables
    const dbUrl = process.env.DATABASE_URL
    let config

    if (dbUrl) {
      // Use DATABASE_URL directly (standard for PostgreSQL)
      config = {
        connectionString: dbUrl,
      }
    } else {
      // Use individual environment variables
      config = {
        host: process.env.DB_HOST || "localhost",
        port: parseInt(process.env.DB_PORT || "5432"),
        user: process.env.DB_USER || "postgres",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME || "iso_compliance_hub",
      }
    }

    console.log("Connecting to PostgreSQL...")
    pool = new Pool(config)

    // Test connection
    await pool.query("SELECT NOW()")
    console.log("✅ Connected to PostgreSQL")

    console.log("Reading schema file...")
    const fs = require("fs")
    const path = require("path")
    const schemaPath = path.join(__dirname, "..", "sql", "schema.postgresql.sql")
    const schema = fs.readFileSync(schemaPath, "utf8")

    console.log("Executing schema...")
    // Execute the entire schema as one query (PostgreSQL supports multi-statement queries)
    await pool.query(schema)

    console.log("✅ Database setup completed successfully!")
  } catch (error) {
    console.error("❌ Database setup failed:", error.message)
    console.error(error)
    process.exit(1)
  } finally {
    if (pool) {
      await pool.end()
    }
  }
}

setupDatabase()
