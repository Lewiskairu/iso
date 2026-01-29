const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "iso_compliance_hub",
});

async function run() {
    try {
        await client.connect();
        console.log("Connected to DB");

        console.log("\n--- Site Settings ---");
        const settings = await client.query('SELECT key, value FROM site_settings');
        console.log(settings.rows);

        console.log("\n--- About Us ---");
        const about = await client.query('SELECT * FROM about_us');
        console.log(about.rows);

    } catch (e) {
        console.error(e);
    } finally {
        await client.end();
    }
}

run();
