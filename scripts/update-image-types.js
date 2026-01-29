const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.POSTGRES_URL || process.env.DATABASE_URL,
});

async function run() {
    try {
        await pool.query("UPDATE site_settings SET type = 'file' WHERE key = 'hero_image'");
        console.log('✅ Updated hero_image to type "file"');

        // Also update company_logo if needed
        await pool.query("UPDATE site_settings SET type = 'file' WHERE key = 'company_logo'");
        console.log('✅ Updated company_logo to type "file"');

        // Verify
        const res = await pool.query("SELECT key, type FROM site_settings WHERE key IN ('hero_image', 'company_logo')");
        console.log('\nUpdated settings:');
        res.rows.forEach(r => console.log(`  ${r.key}: ${r.type}`));
    } catch (err) {
        console.error('❌ Error:', err.message);
    } finally {
        pool.end();
    }
}

run();
