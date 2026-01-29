const { Pool } = require('pg')
const fs = require('fs')
const path = require('path')
require('dotenv').config({ path: '.env.local' })

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
})

async function runSqlFile(filename) {
    const sqlPath = path.join(__dirname, '..', filename)
    const sql = fs.readFileSync(sqlPath, 'utf8')

    try {
        console.log(`Running SQL file: ${filename}`)
        await pool.query(sql)
        console.log('✓ SQL executed successfully')
    } catch (error) {
        console.error('✗ Error executing SQL:', error.message)
        throw error
    } finally {
        await pool.end()
    }
}

const filename = process.argv[2]
if (!filename) {
    console.error('Usage: node scripts/run-sql.js <sql-file-path>')
    process.exit(1)
}

runSqlFile(filename)
    .then(() => process.exit(0))
    .catch(() => process.exit(1))
