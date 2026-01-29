const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.POSTGRES_URL || process.env.DATABASE_URL,
});

async function run() {
    try {
        // Read the SQL file
        const fs = require('fs');
        const sql = fs.readFileSync('./sql/add-hero-settings.sql', 'utf8');

        await pool.query(sql);
        console.log('✅ Hero settings added successfully!');

        // Verify
        const res = await pool.query("SELECT key, value FROM site_settings WHERE key LIKE 'hero_%'");
        console.log('\nAdded settings:');
        res.rows.forEach(r => console.log(`  ${r.key}: ${r.value.substring(0, 50)}...`));
    } catch (err) {
        console.error('❌ Error:', err.message);
    } finally {
        pool.end();
    }
}

run();
