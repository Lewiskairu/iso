const { Client } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

const envLocalPath = path.resolve(__dirname, '../.env.local');
require('dotenv').config({ path: envLocalPath });

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function checkData() {
    try {
        await client.connect();
        const res = await client.query(`
            SELECT id, "userId", status, "complianceScore", "completedAt"
            FROM assessments
            LIMIT 5;
        `);
        console.log("Assessments:");
        console.table(res.rows);

        const users = await client.query(`SELECT id, name, email FROM users LIMIT 5;`);
        console.log("Users:");
        console.table(users.rows);

        const leads = await client.query(`SELECT "userId", "companyName" FROM leads LIMIT 5;`);
        console.log("Leads:");
        console.table(leads.rows);

    } catch (err) {
        console.error(err);
    } finally {
        await client.end();
    }
}

checkData();
