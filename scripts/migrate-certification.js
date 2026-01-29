const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Try to load env vars
require('dotenv').config({ path: '.env.local' });
require('dotenv').config(); // Fallback to .env
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Only use component parts if URL is not present (though connectionString usually takes precedence)
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "iso_compliance_hub",
});

async function migrate() {
    const client = await pool.connect();
    try {
        console.log('Running migration for certification_requests table...');
        const sqlPath = path.join(__dirname, '../sql/certification_requests.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        await client.query(sql);
        console.log('Migration completed successfully.');
    } catch (err) {
        console.error('Error running migration:', err);
    } finally {
        client.release();
        await pool.end();
    }
}

migrate();
