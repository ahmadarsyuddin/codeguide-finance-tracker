import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db, transaction, category } from '@/db';
import { eq, and, desc, gte, lte } from 'drizzle-orm';
import { auth } from '@/lib/auth';

interface RouteParams {
  params: Promise<{ format: string }>;
}

const exportSchema = z.object({
  startDate: z.string().transform((val) => new Date(val)).pipe(
    z.date()
  ).optional(),
  endDate: z.string().transform((val) => new Date(val)).pipe(
    z.date()
  ).optional(),
  type: z.enum(['income', 'expense']).optional(),
  categoryId: z.string().optional(),
  search: z.string().optional(),
});

// CSV Export Function
function generateCSV(data: any[]): string {
  if (data.length === 0) return 'No data found';

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const value = row[header];
        // Handle different data types and escape commas and quotes
        if (value === null || value === undefined) return '';
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        if (typeof value === 'object' && value instanceof Date) {
          return value.toISOString().split('T')[0];
        }
        return String(value);
      }).join(',')
    )
  ].join('\n');

  return csvContent;
}

// PDF Export Function (basic implementation)
async function generatePDF(data: any[]): Promise<Buffer> {
  // For a real implementation, you would use a library like jsPDF or puppeteer
  // For now, we'll create a simple text-based PDF-like format

  let content = 'Financial Transactions Export\n';
  content += '===============================\n\n';

  if (data.length === 0) {
    content += 'No transactions found for the selected criteria.\n';
    return Buffer.from(content, 'utf-8');
  }

  // Group transactions by date
  const groupedData = data.reduce((acc, transaction) => {
    const date = transaction.date instanceof Date
      ? transaction.date.toISOString().split('T')[0]
      : transaction.date;

    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(transaction);
    return acc;
  }, {} as Record<string, any[]>);

  let totalIncome = 0;
  let totalExpenses = 0;

  Object.entries(groupedData).forEach(([date, transactions]) => {
    content += `Date: ${date}\n`;
    content += '----------------------------\n';

    transactions.forEach(transaction => {
      const amount = parseFloat(transaction.amount || 0);
      const type = transaction.type.toUpperCase();
      const description = transaction.description || 'No description';
      const category = transaction.categoryName || 'Uncategorized';

      content += `${type.padEnd(8)} ${category.padEnd(20)} ${description.padEnd(30)} Rp ${amount.toLocaleString('id-ID')}\n`;

      if (transaction.type === 'income') {
        totalIncome += amount;
      } else {
        totalExpenses += amount;
      }
    });

    content += '\n';
  });

  content += '\nSUMMARY\n';
  content += '========\n';
  content += `Total Income:    Rp ${totalIncome.toLocaleString('id-ID')}\n`;
  content += `Total Expenses:  Rp ${totalExpenses.toLocaleString('id-ID')}\n`;
  content += `Net Balance:     Rp ${(totalIncome - totalExpenses).toLocaleString('id-ID')}\n`;

  return Buffer.from(content, 'utf-8');
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { format } = await params;

    if (!['csv', 'pdf'].includes(format)) {
      return NextResponse.json(
        { error: 'Invalid export format. Use csv or pdf' },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(request.url);
    const paramsData = Object.fromEntries(searchParams.entries());

    const validatedParams = exportSchema.safeParse(paramsData);

    if (!validatedParams.success) {
      return NextResponse.json(
        { error: 'Invalid parameters', details: validatedParams.error.issues },
        { status: 400 }
      );
    }

    const { startDate, endDate, type, categoryId, search } = validatedParams.data;

    // Build query conditions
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

    // Get transactions
    const transactions = await db
      .select({
        date: transaction.date,
        description: transaction.description,
        amount: transaction.amount,
        type: transaction.type,
        categoryName: category.name,
        categoryType: category.type,
        notes: transaction.notes,
        tags: transaction.tags,
        createdAt: transaction.createdAt,
      })
      .from(transaction)
      .leftJoin(category, eq(transaction.categoryId, category.id))
      .where(and(...whereConditions))
      .orderBy(desc(transaction.date));

    // Filter by search term if provided
    let filteredTransactions = transactions;
    if (search) {
      const searchLower = search.toLowerCase();
      filteredTransactions = transactions.filter(t =>
        (t.description && t.description.toLowerCase().includes(searchLower)) ||
        (t.notes && t.notes.toLowerCase().includes(searchLower)) ||
        (t.categoryName && t.categoryName.toLowerCase().includes(searchLower)) ||
        (t.tags && t.tags.toLowerCase().includes(searchLower))
      );
    }

    // Format data for export
    const exportData = filteredTransactions.map(t => ({
      Date: t.date instanceof Date ? t.date.toISOString().split('T')[0] : t.date,
      Type: t.type,
      Category: t.categoryName || 'Uncategorized',
      Description: t.description || '',
      Amount: parseFloat(t.amount?.toString() || 0),
      Notes: t.notes || '',
      Tags: t.tags || '',
    }));

    // Generate file based on format
    const now = new Date();
    const timestamp = now.toISOString().replace(/[:.]/g, '-').split('T')[0];
    const filename = `transactions-export-${timestamp}`;

    if (format === 'csv') {
      const csvContent = generateCSV(exportData);

      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="${filename}.csv"`,
        },
      });
    } else if (format === 'pdf') {
      const pdfContent = await generatePDF(exportData);

      return new NextResponse(pdfContent, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${filename}.pdf"`,
        },
      });
    }

  } catch (error) {
    console.error('Error exporting data:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}