import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db, category, transaction } from '@/db';
import { eq, and, sql } from 'drizzle-orm';
import { updateCategorySchema } from '@/lib/validations/finance';
import { auth } from '@/lib/auth';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/categories/[id] - Get a specific category
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const [categoryData] = await db
      .select()
      .from(category)
      .where(
        and(
          eq(category.id, id),
          eq(category.userId, session.user.id)
        )
      )
      .limit(1);

    if (!categoryData) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    return NextResponse.json({
      data: categoryData,
    });

  } catch (error) {
    console.error('Error fetching category:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/categories/[id] - Update a specific category
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = updateCategorySchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: 'Invalid data', details: validatedData.error.issues },
        { status: 400 }
      );
    }

    // Check if category exists and belongs to user
    const [existingCategory] = await db
      .select()
      .from(category)
      .where(
        and(
          eq(category.id, id),
          eq(category.userId, session.user.id)
        )
      )
      .limit(1);

    if (!existingCategory) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    // Don't allow updating default categories
    if (existingCategory.isDefault) {
      return NextResponse.json(
        { error: 'Cannot update default categories' },
        { status: 400 }
      );
    }

    // Check if new name conflicts with existing category of same type
    if (validatedData.data.name || validatedData.data.type) {
      const newName = validatedData.data.name || existingCategory.name;
      const newType = validatedData.data.type || existingCategory.type;

      const conflictingCategory = await db
        .select()
        .from(category)
        .where(
          and(
            eq(category.userId, session.user.id),
            eq(category.name, newName),
            eq(category.type, newType),
            sql`${eq(category.id, id)} = false` // Exclude current category
          )
        )
        .limit(1);

      if (conflictingCategory.length > 0) {
        return NextResponse.json(
          { error: 'Category with this name and type already exists' },
          { status: 400 }
        );
      }
    }

    const updateData = {
      ...validatedData.data,
      updatedAt: new Date(),
    };

    const [updatedCategory] = await db
      .update(category)
      .set(updateData)
      .where(eq(category.id, id))
      .returning();

    return NextResponse.json({
      data: updatedCategory,
    });

  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/categories/[id] - Delete a specific category
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Check if category exists and belongs to user
    const [existingCategory] = await db
      .select()
      .from(category)
      .where(
        and(
          eq(category.id, id),
          eq(category.userId, session.user.id)
        )
      )
      .limit(1);

    if (!existingCategory) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    // Don't allow deleting default categories
    if (existingCategory.isDefault) {
      return NextResponse.json(
        { error: 'Cannot delete default categories' },
        { status: 400 }
      );
    }

    // Check if category is being used by any transactions
    const [transactionCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(transaction)
      .where(eq(transaction.categoryId, id));

    if (transactionCount.count > 0) {
      return NextResponse.json(
        {
          error: 'Cannot delete category that is being used by transactions',
          transactionCount: transactionCount.count
        },
        { status: 400 }
      );
    }

    await db
      .delete(category)
      .where(eq(category.id, id));

    return NextResponse.json(
      { message: 'Category deleted successfully' },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}