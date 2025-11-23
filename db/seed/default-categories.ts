import { category } from '../schema/finance';
import { nanoid } from 'nanoid';

// Default categories for new users
export const defaultCategories = [
    // Income categories
    {
        name: 'Gaji',
        type: 'income' as const,
        color: '#10B981', // Green
        icon: 'wallet',
        isDefault: true,
    },
    {
        name: 'Bonus',
        type: 'income' as const,
        color: '#34D399', // Light Green
        icon: 'gift',
        isDefault: true,
    },
    {
        name: 'Investasi',
        type: 'income' as const,
        color: '#6EE7B7', // Very Light Green
        icon: 'trending-up',
        isDefault: true,
    },
    {
        name: 'Freelance',
        type: 'income' as const,
        color: '#059669', // Dark Green
        icon: 'briefcase',
        isDefault: true,
    },
    {
        name: 'Lainnya',
        type: 'income' as const,
        color: '#D1FAE5', // Very Light Green Background
        icon: 'more-horizontal',
        isDefault: true,
    },

    // Expense categories
    {
        name: 'Makanan & Minuman',
        type: 'expense' as const,
        color: '#F59E0B', // Amber
        icon: 'utensils',
        isDefault: true,
    },
    {
        name: 'Transportasi',
        type: 'expense' as const,
        color: '#3B82F6', // Blue
        icon: 'car',
        isDefault: true,
    },
    {
        name: 'Belanja',
        type: 'expense' as const,
        color: '#8B5CF6', // Purple
        icon: 'shopping-cart',
        isDefault: true,
    },
    {
        name: 'Tagihan & Utilitas',
        type: 'expense' as const,
        color: '#EF4444', // Red
        icon: 'file-text',
        isDefault: true,
    },
    {
        name: 'Hiburan',
        type: 'expense' as const,
        color: '#EC4899', // Pink
        icon: 'gamepad-2',
        isDefault: true,
    },
    {
        name: 'Kesehatan',
        type: 'expense' as const,
        color: '#06B6D4', // Cyan
        icon: 'heart',
        isDefault: true,
    },
    {
        name: 'Pendidikan',
        type: 'expense' as const,
        color: '#6366F1', // Indigo
        icon: 'graduation-cap',
        isDefault: true,
    },
    {
        name: 'Tempat Tinggal',
        type: 'expense' as const,
        color: '#84CC16', // Lime
        icon: 'home',
        isDefault: true,
    },
    {
        name: 'Asuransi',
        type: 'expense' as const,
        color: '#F97316', // Orange
        icon: 'shield',
        isDefault: true,
    },
    {
        name: 'Tabungan & Investasi',
        type: 'expense' as const,
        color: '#14B8A6', // Teal
        icon: 'piggy-bank',
        isDefault: true,
    },
    {
        name: 'Hadiah & Donasi',
        type: 'expense' as const,
        color: '#F43F5E', // Rose
        icon: 'gift',
        isDefault: true,
    },
    {
        name: 'Biaya Tak Terduga',
        type: 'expense' as const,
        color: '#6B7280', // Gray
        icon: 'alert-triangle',
        isDefault: true,
    },
    {
        name: 'Lainnya',
        type: 'expense' as const,
        color: '#9CA3AF', // Light Gray
        icon: 'more-horizontal',
        isDefault: true,
    },
];

// Function to seed default categories for a user
export async function seedDefaultCategories(userId: string, db: any) {
    const categoriesToInsert = defaultCategories.map(cat => ({
        id: nanoid(),
        userId,
        ...cat,
    }));

    try {
        await db.insert(category).values(categoriesToInsert);
        console.log(`✅ Successfully seeded ${categoriesToInsert.length} default categories for user ${userId}`);
        return categoriesToInsert;
    } catch (error) {
        console.error('❌ Error seeding default categories:', error);
        throw error;
    }
}