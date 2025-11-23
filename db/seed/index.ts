import { db } from '../index';
import { user } from '../schema/auth';
import { seedDefaultCategories } from './default-categories';
import { nanoid } from 'nanoid';

// Main seeding function
async function seedDatabase() {
    try {
        console.log('🌱 Starting database seeding...');

        // Check if we need to seed for any existing users
        const existingUsers = await db.select().from(user);

        if (existingUsers.length === 0) {
            console.log('ℹ️ No existing users found. Skipping category seeding.');
            console.log('✅ Database seeding completed successfully!');
            return;
        }

        // Seed default categories for each user that doesn't have categories yet
        const { category } = await import('../schema/finance');

        for (const user of existingUsers) {
            const existingCategories = await db.select()
                .from(category)
                .where(eq(category.userId, user.id));

            if (existingCategories.length === 0) {
                console.log(`📁 Seeding categories for user: ${user.email}`);
                await seedDefaultCategories(user.id, db);
            } else {
                console.log(`ℹ️ User ${user.email} already has ${existingCategories.length} categories. Skipping.`);
            }
        }

        console.log('✅ Database seeding completed successfully!');

    } catch (error) {
        console.error('❌ Error during database seeding:', error);
        process.exit(1);
    }
}

// Run seeding if this file is executed directly
if (require.main === module) {
    seedDatabase();
}

export { seedDatabase };

// Helper function to check if a user needs categories
export async function userNeedsCategories(userId: string): Promise<boolean> {
    const { category } = await import('../schema/finance');
    const userCategories = await db.select()
        .from(category)
        .where(eq(category.userId, userId))
        .limit(1);

    return userCategories.length === 0;
}

// Import eq for querying
import { eq } from 'drizzle-orm';