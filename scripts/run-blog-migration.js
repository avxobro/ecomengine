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
    const migrationPath = path.join(__dirname, '..', 'migrations', '007_create_blog_articles.sql');
    const sql = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('Running blog articles migration...');
    await client.query(sql);
    console.log('✅ Migration completed successfully!');
    
    // Verify the table was created
    const result = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'blog_articles'
      ORDER BY ordinal_position
    `);
    
    console.log('\n📋 Table structure:');
    result.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type}`);
    });

    // Check if the mock article was inserted
    const articleResult = await client.query(`
      SELECT id, title, slug, is_featured, is_published
      FROM blog_articles
      LIMIT 1
    `);

    if (articleResult.rows.length > 0) {
      console.log('\n📝 Mock article inserted:');
      console.log(`  - Title: ${articleResult.rows[0].title}`);
      console.log(`  - Slug: ${articleResult.rows[0].slug}`);
      console.log(`  - Featured: ${articleResult.rows[0].is_featured}`);
      console.log(`  - Published: ${articleResult.rows[0].is_published}`);
    }
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration();







