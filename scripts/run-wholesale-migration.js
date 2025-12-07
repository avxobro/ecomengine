const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Load environment variables from .env.local
require('dotenv').config({ path: '.env.local' });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

async function runMigration() {
  const client = await pool.connect();
  
  try {
    const migrationPath = path.join(__dirname, '..', 'migrations', '006_create_wholesale_enquiries.sql');
    const sql = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('Running wholesale enquiries migration...');
    await client.query(sql);
    console.log('✅ Migration completed successfully!');
    
    // Verify the table was created
    const result = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'wholesale_enquiries'
      ORDER BY ordinal_position
    `);
    
    console.log('\n📋 Table structure:');
    result.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type}`);
    });
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration();








