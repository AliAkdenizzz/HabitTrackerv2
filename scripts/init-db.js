require('dotenv').config({ path: '.env.local' });
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

async function initDatabase() {
  console.log('🔑 Using database:', process.env.DATABASE_URL?.substring(0, 50) + '...');

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('🔌 Connecting to database...');

    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    console.log('📝 Running schema...');
    await pool.query(schema);

    console.log('✅ Database initialized successfully!');

    // Test connection
    const result = await pool.query('SELECT COUNT(*) FROM users');
    console.log(`📊 Users table ready (${result.rows[0].count} users)`);

  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

initDatabase();
