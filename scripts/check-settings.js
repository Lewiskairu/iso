const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.POSTGRES_URL || process.env.DATABASE_URL,
});

async function run() {
    try {
        const res = await pool.query("SELECT key, value FROM site_settings WHERE key LIKE 'hero%' OR key = 'company_logo'");
        res.rows.forEach(r => console.log(`${r.key}: ${r.value}`));
    } catch (err) {
        console.error(err);
    } finally {
        pool.end();
    }
}

run();
