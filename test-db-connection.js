// Quick test script to check database connection
const mysql = require("mysql2/promise")
require("dotenv").config({ path: ".env.local" })

async function testConnection() {
  try {
    const dbUrl = process.env.DATABASE_URL
    let config

    if (dbUrl) {
      try {
        const url = new URL(dbUrl.replace("mysql://", "http://"))
        config = {
          host: url.hostname,
          port: parseInt(url.port || "3306"),
          user: url.username || "root",
          password: url.password || "",
          database: url.pathname.slice(1).split("?")[0] || "iso_compliance_hub",
        }
      } catch (error) {
        console.error("Error parsing DATABASE_URL:", error.message)
        return
      }
    } else {
      config = {
        host: process.env.DB_HOST || "localhost",
        port: parseInt(process.env.DB_PORT || "3306"),
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME || "iso_compliance_hub",
      }
    }

    console.log("Attempting connection with config:", { ...config, password: "***" })
    
    const connection = await mysql.createConnection(config)
    console.log("✅ Connected successfully!")
    
    const [rows] = await connection.execute("SELECT COUNT(*) as count FROM users")
    console.log("✅ Users table accessible. Current user count:", rows[0].count)
    
    await connection.end()
    console.log("✅ Connection closed")
  } catch (error) {
    console.error("❌ Connection failed:", error.message)
    console.error("Full error:", error)
  }
}

testConnection()


