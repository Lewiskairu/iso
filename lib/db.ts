import { Pool, PoolClient } from "pg"

// Use individual environment variables or DATABASE_URL
function getDbConfig() {
  // If DATABASE_URL is provided, use it (standard for PostgreSQL)
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
    }
  }

  // Otherwise use individual environment variables
  return {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "iso_compliance_hub",
    max: 10, // Maximum number of clients in the pool
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  }
}

// Create a connection pool for better performance
const pool = new Pool(getDbConfig())

// Helper function to execute queries
export async function query(sql: string, params?: any[]) {
  try {
    const result = await pool.query(sql, params)
    return result.rows
  } catch (error) {
    console.error("Database query error:", error)
    throw error
  }
}

// Helper function for transactions
export async function transaction<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect()
  await client.query("BEGIN")

  try {
    const result = await callback(client)
    await client.query("COMMIT")
    return result
  } catch (error) {
    await client.query("ROLLBACK")
    throw error
  } finally {
    client.release()
  }
}

// Export pool for advanced usage
export { pool }

// Close pool (for cleanup)
export async function closePool() {
  await pool.end()
}

// Helper function to get a single row
export async function queryOne<T = any>(sql: string, params?: any[]): Promise<T | null> {
  const results = (await query(sql, params)) as any[]
  return results.length > 0 ? (results[0] as T) : null
}

// Helper function to get multiple rows
export async function queryAll<T = any>(sql: string, params?: any[]): Promise<T[]> {
  return (await query(sql, params)) as T[]
}
