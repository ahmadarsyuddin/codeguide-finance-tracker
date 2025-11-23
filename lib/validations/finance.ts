import { z } from 'zod';

// Transaction validation schemas
export const createTransactionSchema = z.object({
  amount: z.string().transform((val) => parseFloat(val)).pipe(
    z.number().positive("Amount must be positive")
  ),
  description: z.string().optional(),
  type: z.enum(['income', 'expense'], {
    errorMap: () => ({ message: "Type must be either 'income' or 'expense'" })
  }),
  date: z.string().transform((val) => new Date(val)).pipe(
    z.date()
  ),
  categoryId: z.string().min(1, "Category is required"),
  receiptUrl: z.string().url().optional().or(z.literal('')),
  notes: z.string().optional(),
  tags: z.string().optional(),
});

export const updateTransactionSchema = createTransactionSchema.partial();

export const getTransactionsSchema = z.object({
  page: z.string().transform((val) => parseInt(val)).pipe(
    z.number().int().positive().default(1)
  ),
  limit: z.string().transform((val) => parseInt(val)).pipe(
    z.number().int().positive().max(100).default(20)
  ),
  type: z.enum(['income', 'expense']).optional(),
  categoryId: z.string().optional(),
  startDate: z.string().transform((val) => new Date(val)).pipe(
    z.date()
  ).optional(),
  endDate: z.string().transform((val) => new Date(val)).pipe(
    z.date()
  ).optional(),
  search: z.string().optional(),
  sortBy: z.enum(['date', 'amount', 'description', 'createdAt']).default('date'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// Category validation schemas
export const createCategorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(50, "Category name too long"),
  type: z.enum(['income', 'expense'], {
    errorMap: () => ({ message: "Type must be either 'income' or 'expense'" })
  }),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Color must be a valid hex color").default('#6B7280'),
  icon: z.string().optional(),
  isShared: z.boolean().default(false),
});

export const updateCategorySchema = createCategorySchema.partial();

export const getCategoriesSchema = z.object({
  type: z.enum(['income', 'expense']).optional(),
  includeShared: z.string().transform((val) => val === 'true').optional(),
});

// Budget validation schemas
export const createBudgetSchema = z.object({
  name: z.string().min(1, "Budget name is required").max(100, "Budget name too long"),
  amount: z.string().transform((val) => parseFloat(val)).pipe(
    z.number().positive("Budget amount must be positive")
  ),
  period: z.enum(['weekly', 'monthly', 'yearly'], {
    errorMap: () => ({ message: "Period must be 'weekly', 'monthly', or 'yearly'" })
  }),
  startDate: z.string().transform((val) => new Date(val)).pipe(
    z.date()
  ),
  endDate: z.string().transform((val) => new Date(val)).pipe(
    z.date()
  ),
  categoryId: z.string().min(1, "Category is required"),
});

export const updateBudgetSchema = createBudgetSchema.partial();

// Export types for TypeScript
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type GetTransactionsInput = z.infer<typeof getTransactionsSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type GetCategoriesInput = z.infer<typeof getCategoriesSchema>;
export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;