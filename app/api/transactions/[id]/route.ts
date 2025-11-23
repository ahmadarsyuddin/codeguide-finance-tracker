import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db, transaction, category } from '@/db';
import { eq, and, sql } from 'drizzle-orm';
import { updateTransactionSchema } from '@/lib/validations/finance';
import { auth } from '@/lib/auth';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/transactions/[id] - Get a specific transaction
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const [transactionData] = await db
      .select({
        id: transaction.id,
        amount: transaction.amount,
        description: transaction.description,
        type: transaction.type,
        date: transaction.date,
        categoryId: transaction.categoryId,
        receiptUrl: transaction.receiptUrl,
        receiptFileName: transaction.receiptFileName,
        notes: transaction.notes,
        tags: transaction.tags,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
        categoryName: category.name,
        categoryColor: category.color,
        categoryIcon: category.icon,
      })
      .from(transaction)
      .leftJoin(category, eq(transaction.categoryId, category.id))
      .where(
        and(
          eq(transaction.id, id),
          eq(transaction.userId, session.user.id)
        )
      )
      .limit(1);

    if (!transactionData) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }

    return NextResponse.json({
      data: {
        ...transactionData,
        amount: parseFloat(transactionData.amount.toString()),
      },
    });

  } catch (error) {
    console.error('Error fetching transaction:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/transactions/[id] - Update a specific transaction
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
    const validatedData = updateTransactionSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: 'Invalid data', details: validatedData.error.issues },
        { status: 400 }
      );
    }

    // Check if transaction exists and belongs to user
    const [existingTransaction] = await db
      .select()
      .from(transaction)
      .where(
        and(
          eq(transaction.id, id),
          eq(transaction.userId, session.user.id)
        )
      )
      .limit(1);

    if (!existingTransaction) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }

    // If categoryId is being updated, verify the new category
    if (validatedData.data.categoryId) {
      const categoryCheck = await db
        .select()
        .from(category)
        .where(
          and(
            eq(category.id, validatedData.data.categoryId),
            sql`(${eq(category.userId, session.user.id)} OR ${eq(category.isShared, true)})`
          )
        )
        .limit(1);

      if (categoryCheck.length === 0) {
        return NextResponse.json(
          { error: 'Invalid or unauthorized category' },
          { status: 400 }
        );
      }
    }

    const updateData: any = {
      ...validatedData.data,
      updatedAt: new Date(),
    };

    // Convert amount to string if provided
    if (validatedData.data.amount !== undefined) {
      updateData.amount = validatedData.data.amount.toString();
    }

    const [updatedTransaction] = await db
      .update(transaction)
      .set(updateData)
      .where(eq(transaction.id, id))
      .returning();

    return NextResponse.json({
      data: {
        ...updatedTransaction,
        amount: parseFloat(updatedTransaction.amount.toString()),
      },
    });

  } catch (error) {
    console.error('Error updating transaction:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/transactions/[id] - Delete a specific transaction
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Check if transaction exists and belongs to user
    const [existingTransaction] = await db
      .select()
      .from(transaction)
      .where(
        and(
          eq(transaction.id, id),
          eq(transaction.userId, session.user.id)
        )
      )
      .limit(1);

    if (!existingTransaction) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
    }

    await db
      .delete(transaction)
      .where(eq(transaction.id, id));

    return NextResponse.json(
      { message: 'Transaction deleted successfully' },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error deleting transaction:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}