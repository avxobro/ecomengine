import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// GET all blog articles
export async function GET() {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await pool.query(`
      SELECT 
        b.*,
        s.name as store_name
      FROM blog_articles b
      LEFT JOIN stores s ON b.store_id = s.id
      ORDER BY b.created_at DESC
    `);

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Get blogs error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blogs' },
      { status: 500 }
    );
  }
}

// POST create new blog article
export async function POST(request: NextRequest) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { store_id, title, slug, excerpt, content, image_url, author, is_featured, is_published, published_at } = await request.json();

    if (!store_id || !title || !slug || !content) {
      return NextResponse.json(
        { error: 'Store, title, slug, and content are required' },
        { status: 400 }
      );
    }

    // Check if slug already exists
    const existing = await pool.query(
      'SELECT id FROM blog_articles WHERE slug = $1',
      [slug]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'A blog article with this slug already exists' },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `INSERT INTO blog_articles (store_id, title, slug, excerpt, content, image_url, author, is_featured, is_published, published_at) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
       RETURNING *`,
      [
        store_id,
        title,
        slug,
        excerpt || null,
        content,
        image_url || null,
        author || null,
        is_featured || false,
        is_published !== undefined ? is_published : true,
        published_at || new Date().toISOString()
      ]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('Create blog error:', error);
    return NextResponse.json(
      { error: 'Failed to create blog article' },
      { status: 500 }
    );
  }
}







