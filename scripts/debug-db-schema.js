const { Client } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

const envLocalPath = path.resolve(__dirname, '../.env.local');
require('dotenv').config({ path: envLocalPath });

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function listTables() {
    try {
        await client.connect();
        const res = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name;
        `);
        console.log("Tables found:");
        res.rows.forEach(r => console.log(`- ${r.table_name}`));

        // Check columns for 'assessments' if it exists
        if (res.rows.find(r => r.table_name === 'assessments')) {
            const cols = await client.query(`
                SELECT column_name, data_type 
                FROM information_schema.columns 
                WHERE table_name = 'assessments';
            `);
            console.log("\nColumns in 'assessments':");
            cols.rows.forEach(c => console.log(`- ${c.column_name} (${c.data_type})`));
        }

        // Check columns for 'user_assessments' if it exists
        if (res.rows.find(r => r.table_name === 'user_assessments')) {
            const cols = await client.query(`
                SELECT column_name, data_type 
                FROM information_schema.columns 
                WHERE table_name = 'user_assessments';
            `);
            console.log("\nColumns in 'user_assessments':");
            cols.rows.forEach(c => console.log(`- ${c.column_name} (${c.data_type})`));
        }

    } catch (err) {
        console.error(err);
    } finally {
        await client.end();
    }
}

listTables();
