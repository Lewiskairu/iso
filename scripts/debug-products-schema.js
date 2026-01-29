const { Client } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

const envLocalPath = path.resolve(__dirname, '../.env.local');
require('dotenv').config({ path: envLocalPath });

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function checkProducts() {
    try {
        await client.connect();
        const cols = await client.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'products';
        `);
        console.log("\nColumns in 'products':");
        cols.rows.forEach(c => console.log(`- ${c.column_name} (${c.data_type})`));
    } catch (err) {
        console.error(err);
    } finally {
        await client.end();
    }
}

checkProducts();
