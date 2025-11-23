import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db, transaction, category } from '@/db';
import { eq, and, desc, asc, ilike, gte, lte, sql } from 'drizzle-orm';
import { createTransactionSchema, updateTransactionSchema, getTransactionsSchema } from '@/lib/validations/finance';
import { auth } from '@/lib/auth';

// GET /api/transactions - Get user's transactions with filtering and pagination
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

    const validatedParams = getTransactionsSchema.safeParse(params);

    if (!validatedParams.success) {
      return NextResponse.json(
        { error: 'Invalid parameters', details: validatedParams.error.issues },
        { status: 400 }
      );
    }

    const {
      page,
      limit,
      type,
      categoryId,
      startDate,
      endDate,
      search,
      sortBy,
      sortOrder,
    } = validatedParams.data;

    const offset = (page - 1) * limit;

    // Build the base query
    let whereConditions = [eq(transaction.userId, session.user.id)];

    if (type) {
      whereConditions.push(eq(transaction.type, type));
    }

    if (categoryId) {
      whereConditions.push(eq(transaction.categoryId, categoryId));
    }

    if (startDate) {
      whereConditions.push(gte(transaction.date, startDate));
    }

    if (endDate) {
      whereConditions.push(lte(transaction.date, endDate));
    }

    if (search) {
      whereConditions.push(
        sql`(${ilike(transaction.description, `%${search}%`)} OR ${ilike(transaction.notes, `%${search}%`)})`
      );
    }

    // Build order by clause
    const orderByColumn = {
      date: transaction.date,
      amount: transaction.amount,
      description: transaction.description,
      createdAt: transaction.createdAt,
    }[sortBy];

    const orderByDirection = sortOrder === 'asc' ? asc : desc;

    // Get total count for pagination
    const totalCountQuery = db
      .select({ count: sql<number>`count(*)` })
      .from(transaction)
      .where(and(...whereConditions));

    const [{ count: totalCount }] = await totalCountQuery;

    // Get transactions
    const transactionsQuery = db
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
      .where(and(...whereConditions))
      .orderBy(orderByDirection(orderByColumn))
      .limit(limit)
      .offset(offset);

    const transactions = await transactionsQuery;

    return NextResponse.json({
      data: transactions.map(t => ({
        ...t,
        amount: parseFloat(t.amount.toString()),
      })),
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasNext: page * limit < totalCount,
        hasPrev: page > 1,
      },
    });

  } catch (error) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/transactions - Create a new transaction
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createTransactionSchema.safeParse(body);

    if (!validatedData.success) {
      return NextResponse.json(
        { error: 'Invalid data', details: validatedData.error.issues },
        { status: 400 }
      );
    }

    // Verify that the category exists and belongs to the user (or is shared)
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

    const newTransaction = {
      id: crypto.randomUUID(),
      userId: session.user.id,
      amount: validatedData.data.amount.toString(),
      description: validatedData.data.description || null,
      type: validatedData.data.type,
      date: validatedData.data.date,
      categoryId: validatedData.data.categoryId,
      receiptUrl: validatedData.data.receiptUrl || null,
      receiptFileName: null,
      notes: validatedData.data.notes || null,
      tags: validatedData.data.tags || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const [createdTransaction] = await db
      .insert(transaction)
      .values(newTransaction)
      .returning();

    return NextResponse.json(
      {
        data: {
          ...createdTransaction,
          amount: parseFloat(createdTransaction.amount.toString()),
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error creating transaction:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}