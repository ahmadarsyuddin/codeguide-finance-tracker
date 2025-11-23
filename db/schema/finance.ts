import {
    pgTable,
    text,
    timestamp,
    decimal,
    integer,
    boolean,
    pgEnum,
    index,
    primaryKey
} from "drizzle-orm/pg-core";
import { user } from "./auth";

// Enums for transaction type and category type
export const transactionTypeEnum = pgEnum("transaction_type", ["income", "expense"]);
export const categoryTypeEnum = pgEnum("category_type", ["income", "expense"]);

// Categories table for organizing transactions
export const category = pgTable("category", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    type: categoryTypeEnum("type").notNull(), // 'income' or 'expense'
    color: text("color").notNull().default("#6B7280"), // Hex color code for UI
    icon: text("icon"), // Icon name for UI (optional)
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    isShared: boolean("is_shared").notNull().default(false), // For future multi-user sharing
    isDefault: boolean("is_default").notNull().default(false), // System default categories
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
    updatedAt: timestamp("updated_at")
        .$defaultFn(() => new Date())
        .notNull(),
}, (table) => ({
    // Index for performance when querying user categories
    userIdIdx: index("category_user_id_idx").on(table.userId),
    // Unique constraint: category name per user per type
    userCategoryNameIdx: index("category_user_name_type_idx").on(table.userId, table.name, table.type),
}));

// Transactions table for recording income and expenses
export const transaction = pgTable("transaction", {
    id: text("id").primaryKey(),
    amount: decimal("amount", { precision: 15, scale: 2 }).notNull(), // 15 digits, 2 decimal places
    description: text("description"), // Optional description
    type: transactionTypeEnum("type").notNull(), // 'income' or 'expense'
    date: timestamp("date", { withTime: false }).notNull(), // Transaction date (no time)
    categoryId: text("category_id")
        .notNull()
        .references(() => category.id, { onDelete: "restrict" }), // Restrict delete to maintain data integrity
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    receiptUrl: text("receipt_url"), // URL to uploaded receipt image
    receiptFileName: text("receipt_file_name"), // Original filename for reference
    receiptFileSize: integer("receipt_file_size"), // File size in bytes
    notes: text("notes"), // Additional notes (optional)
    tags: text("tags"), // Comma-separated tags for advanced filtering
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
    updatedAt: timestamp("updated_at")
        .$defaultFn(() => new Date())
        .notNull(),
}, (table) => ({
    // Indexes for common queries and performance
    userIdIdx: index("transaction_user_id_idx").on(table.userId),
    dateIdx: index("transaction_date_idx").on(table.date),
    categoryIdIdx: index("transaction_category_id_idx").on(table.categoryId),
    typeIdx: index("transaction_type_idx").on(table.type),
    // Composite index for user's transactions by date (most common query)
    userDateIdx: index("transaction_user_date_idx").on(table.userId, table.date.desc()),
    // Composite index for user's transactions by type and date
    userTypeDateIdx: index("transaction_user_type_date_idx").on(table.userId, table.type, table.date.desc()),
}));

// Account access table for future multi-user data sharing
export const accountAccess = pgTable("account_access", {
    id: text("id").primaryKey(),
    ownerId: text("owner_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    sharedWithUserId: text("shared_with_user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    permissions: text("permissions").notNull(), // JSON string: { "read": true, "write": false, "delete": false }
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
    updatedAt: timestamp("updated_at")
        .$defaultFn(() => new Date())
        .notNull(),
}, (table) => ({
    // Ensure a user can't be granted access multiple times by the same owner
    ownerSharedWithUserUnique: primaryKey({ columns: [table.ownerId, table.sharedWithUserId] }),
    // Index for finding users who have shared access with current user
    sharedWithUserIdx: index("account_access_shared_with_user_id_idx").on(table.sharedWithUserId),
}));

// Budget table for financial planning (optional feature)
export const budget = pgTable("budget", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
    period: text("period").notNull(), // 'monthly', 'yearly', 'weekly'
    startDate: timestamp("start_date", { withTime: false }).notNull(),
    endDate: timestamp("end_date", { withTime: false }).notNull(),
    categoryId: text("category_id")
        .notNull()
        .references(() => category.id, { onDelete: "cascade" }),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
    updatedAt: timestamp("updated_at")
        .$defaultFn(() => new Date())
        .notNull(),
}, (table) => ({
    userIdIdx: index("budget_user_id_idx").on(table.userId),
    categoryIdIdx: index("budget_category_id_idx").on(table.categoryId),
    userPeriodIdx: index("budget_user_period_idx").on(table.userId, table.period),
}));

// Export all tables for easy importing
export const financeTables = {
    category,
    transaction,
    accountAccess,
    budget,
} as const;

// Types for TypeScript
export type Category = typeof category.$inferSelect;
export type NewCategory = typeof category.$inferInsert;
export type Transaction = typeof transaction.$inferSelect;
export type NewTransaction = typeof transaction.$inferInsert;
export type AccountAccess = typeof accountAccess.$inferSelect;
export type NewAccountAccess = typeof accountAccess.$inferInsert;
export type Budget = typeof budget.$inferSelect;
export type NewBudget = typeof budget.$inferInsert;