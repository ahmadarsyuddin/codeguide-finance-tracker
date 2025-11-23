import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db, category } from '@/db';
import { eq, and, desc, asc } from 'drizzle-orm';
import { createCategorySchema, updateCategorySchema, getCategoriesSchema } from '@/lib/validations/finance';
import { auth } from '@/lib/auth';

// GET /api/categories - Get user's categories
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const params = Object.fromEntries(searchParams.entries());

    const validatedParams = getCategoriesSchema.safeParse(params);

    if (!validatedParams.success) {
      return NextResponse.json(
        { error: 'Invalid parameters', details: validatedParams.error.issues },
        { status: 400 }
      );
    }

    const { type, includeShared } = validatedParams.data;

    // Build the base query
    let whereConditions = [
      eq(category.userId, session.user.id),
    ];

    if (type) {
      whereConditions.push(eq(category.type, type));
    }

    if (includeShared) {
      whereConditions = [
        and(
          eq(category.userId, session.user.id),
          eq(category.isShared, false)
        ),
      ];
    }

    const categories = await db
      .select()
      .from(category)
      .where(and(...whereConditions))
      .orderBy(asc(category.type), asc(category.name));

    return NextResponse.json({
      data: categories,
    });

  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/categories - Create a new category
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createCategorySchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: 'Invalid data', details: validatedData.error.issues },
        { status: 400 }
      );
    }

    // Check if category with same name and type already exists for this user
    const existingCategory = await db
      .select()
      .from(category)
      .where(
        and(
          eq(category.userId, session.user.id),
          eq(category.name, validatedData.data.name),
          eq(category.type, validatedData.data.type)
        )
      )
      .limit(1);

    if (existingCategory.length > 0) {
      return NextResponse.json(
        { error: 'Category with this name and type already exists' },
        { status: 400 }
      );
    }

    const newCategory = {
      id: crypto.randomUUID(),
      userId: session.user.id,
      ...validatedData.data,
      isShared: validatedData.data.isShared && session.user.email ? validatedData.data.isShared : false, // Only allow sharing for authenticated users
      isDefault: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const [createdCategory] = await db
      .insert(category)
      .values(newCategory)
      .returning();

    return NextResponse.json(
      { data: createdCategory },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}