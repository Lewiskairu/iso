const { Client } = require('pg');
const path = require('path');
const envLocalPath = path.resolve(__dirname, '../.env.local');
require('dotenv').config({ path: envLocalPath });

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

async function addCompanyLogoColumn() {
    try {
        console.log('Connecting to database...');
        await client.connect();
        console.log('Adding companyLogo column to leads table...');
        await client.query(`
      ALTER TABLE leads 
      ADD COLUMN IF NOT EXISTS "companyLogo" VARCHAR(255);
    `);
        console.log('Successfully added companyLogo column.');
    } catch (error) {
        console.error('Error adding column:', error);
    } finally {
        await client.end();
    }
}

addCompanyLogoColumn();
