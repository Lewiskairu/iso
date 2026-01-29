const { Client } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

const envLocalPath = path.resolve(__dirname, '../.env.local');
require('dotenv').config({ path: envLocalPath });

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function checkConstraints() {
    try {
        await client.connect();
        const cols = await client.query(`
            SELECT column_name, is_nullable, column_default
            FROM information_schema.columns 
            WHERE table_name = 'products';
        `);
        console.log("\nConstraints for 'products':");
        cols.rows.forEach(c => console.log(`- ${c.column_name}: Nullable=${c.is_nullable}, Default=${c.column_default}`));
    } catch (err) {
        console.error(err);
    } finally {
        await client.end();
    }
}

checkConstraints();
