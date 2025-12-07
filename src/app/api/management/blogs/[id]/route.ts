import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// PUT update blog article
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { store_id, title, slug, excerpt, content, image_url, author, is_featured, is_published, published_at } = await request.json();

    if (!store_id || !title || !slug || !content) {
      return NextResponse.json(
        { error: 'Store, title, slug, and content are required' },
        { status: 400 }
      );
    }

    // Check if slug already exists (excluding current article)
    const existing = await pool.query(
      'SELECT id FROM blog_articles WHERE slug = $1 AND id != $2',
      [slug, id]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'A blog article with this slug already exists' },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `UPDATE blog_articles 
       SET store_id = $1, title = $2, slug = $3, excerpt = $4, content = $5, image_url = $6, author = $7, is_featured = $8, is_published = $9, published_at = $10, updated_at = CURRENT_TIMESTAMP
       WHERE id = $11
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
        published_at || new Date().toISOString(),
        id
      ]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Blog article not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Update blog error:', error);
    return NextResponse.json(
      { error: 'Failed to update blog article' },
      { status: 500 }
    );
  }
}

// DELETE blog article
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const result = await pool.query(
      'DELETE FROM blog_articles WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Blog article not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete blog error:', error);
    return NextResponse.json(
      { error: 'Failed to delete blog article' },
      { status: 500 }
    );
  }
}







