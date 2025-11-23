import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as authSchema from './schema/auth';
import * as financeSchema from './schema/finance';

export const db = drizzle(process.env.DATABASE_URL!, {
    schema: {
        ...authSchema,
        ...financeSchema,
    },
});

// Export schemas for easy access
export const { user, session, account, verification } = authSchema;
export const { category, transaction, accountAccess, budget } = financeSchema;

// Export types
export type User = typeof user.$inferSelect;
export type NewUser = typeof user.$inferInsert;
export type Session = typeof session.$inferSelect;
export type NewSession = typeof session.$inferInsert;
export type Account = typeof account.$inferSelect;
export type NewAccount = typeof account.$inferInsert;
export type Verification = typeof verification.$inferSelect;
export type NewVerification = typeof verification.$inferInsert;