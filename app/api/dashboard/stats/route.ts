import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db, transaction, category } from '@/db';
import { eq, and, gte, lte, sql, sum, count } from 'drizzle-orm';
import { auth } from '@/lib/auth';

const getStatsSchema = z.object({
  startDate: z.string().transform((val) => new Date(val)).pipe(
    z.date()
  ).optional(),
  endDate: z.string().transform((val) => new Date(val)).pipe(
    z.date()
  ).optional(),
  period: z.enum(['week', 'month', 'year', 'all']).default('month'),
});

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

    const validatedParams = getStatsSchema.safeParse(params);

    if (!validatedParams.success) {
      return NextResponse.json(
        { error: 'Invalid parameters', details: validatedParams.error.issues },
        { status: 400 }
      );
    }

    const { startDate, endDate, period } = validatedParams.data;

    // Calculate date range based on period
    let calculatedStartDate = startDate;
    let calculatedEndDate = endDate || new Date();

    if (!startDate) {
      const now = new Date();
      switch (period) {
        case 'week':
          calculatedStartDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
          break;
        case 'month':
          calculatedStartDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case 'year':
          calculatedStartDate = new Date(now.getFullYear(), 0, 1);
          break;
        case 'all':
        default:
          calculatedStartDate = new Date(0); // Beginning of time
          break;
      }
    }

    const whereConditions = [
      eq(transaction.userId, session.user.id),
      gte(transaction.date, calculatedStartDate),
      lte(transaction.date, calculatedEndDate),
    ];

    // Get total income and expenses
    const [totals] = await db
      .select({
        totalIncome: sql<number>`SUM(CASE WHEN ${transaction.type} = 'income' THEN ${transaction.amount} ELSE 0 END)`,
        totalExpenses: sql<number>`SUM(CASE WHEN ${transaction.type} = 'expense' THEN ${transaction.amount} ELSE 0 END)`,
        transactionCount: count(),
      })
      .from(transaction)
      .where(and(...whereConditions));

    // Get category breakdown for expenses
    const categoryBreakdown = await db
      .select({
        categoryId: transaction.categoryId,
        categoryName: category.name,
        categoryColor: category.color,
        categoryIcon: category.icon,
        totalAmount: sum(transaction.amount).mapWith(Number),
        transactionCount: count(transaction.id),
      })
      .from(transaction)
      .leftJoin(category, eq(transaction.categoryId, category.id))
      .where(and(...whereConditions, eq(transaction.type, 'expense')))
      .groupBy(transaction.categoryId, category.name, category.color, category.icon)
      .orderBy(sql`SUM(${transaction.amount}) DESC`);

    // Get monthly trend data
    const monthlyTrend = await db
      .select({
        month: sql<string>`TO_CHAR(${transaction.date}, 'YYYY-MM')`,
        income: sql<number>`SUM(CASE WHEN ${transaction.type} = 'income' THEN ${transaction.amount} ELSE 0 END)`,
        expenses: sql<number>`SUM(CASE WHEN ${transaction.type} = 'expense' THEN ${transaction.amount} ELSE 0 END)`,
        transactionCount: count(),
      })
      .from(transaction)
      .where(and(...whereConditions))
      .groupBy(sql`TO_CHAR(${transaction.date}, 'YYYY-MM')`)
      .orderBy(sql`TO_CHAR(${transaction.date}, 'YYYY-MM')`);

    // Get recent transactions
    const recentTransactions = await db
      .select({
        id: transaction.id,
        amount: transaction.amount,
        description: transaction.description,
        type: transaction.type,
        date: transaction.date,
        categoryName: category.name,
        categoryColor: category.color,
        categoryIcon: category.icon,
      })
      .from(transaction)
      .leftJoin(category, eq(transaction.categoryId, category.id))
      .where(eq(transaction.userId, session.user.id))
      .orderBy(desc(transaction.date))
      .limit(5);

    // Calculate profit/loss
    const profitLoss = (totals.totalIncome || 0) - (totals.totalExpenses || 0);

    // Calculate daily average
    const daysDiff = Math.ceil((calculatedEndDate.getTime() - calculatedStartDate.getTime()) / (1000 * 60 * 60 * 24));
    const dailyAverageIncome = daysDiff > 0 ? (totals.totalIncome || 0) / daysDiff : 0;
    const dailyAverageExpenses = daysDiff > 0 ? (totals.totalExpenses || 0) / daysDiff : 0;

    return NextResponse.json({
      data: {
        summary: {
          totalIncome: totals.totalIncome || 0,
          totalExpenses: totals.totalExpenses || 0,
          profitLoss,
          transactionCount: totals.transactionCount || 0,
          dailyAverageIncome,
          dailyAverageExpenses,
          period: {
            start: calculatedStartDate,
            end: calculatedEndDate,
            type: period,
          },
        },
        categoryBreakdown: categoryBreakdown.map(item => ({
          ...item,
          percentage: totals.totalExpenses > 0 ? (item.totalAmount / totals.totalExpenses) * 100 : 0,
        })),
        monthlyTrend: monthlyTrend.map(item => ({
          ...item,
          profitLoss: (item.income || 0) - (item.expenses || 0),
        })),
        recentTransactions: recentTransactions.map(t => ({
          ...t,
          amount: parseFloat(t.amount.toString()),
        })),
      },
    });

  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}