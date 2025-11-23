# Frontend Guideline Document

This document outlines the frontend architecture, design principles, and technology choices for the `codeguide-finance-tracker` project. It’s written in everyday language so anyone can understand how the frontend is built and why.

## 1. Frontend Architecture

### Overview
- **Framework**: Next.js 15 (App Router) on top of React
- **Language**: TypeScript for type safety
- **Styling**: Tailwind CSS (with shadcn/ui component library)
- **Data Fetching & API**: Next.js API Routes (built-in Node.js environment)
- **Authentication**: Better Auth (JWT-based)

### How It Supports Scalability, Maintainability, and Performance
- **File-based routing (App Router)** keeps pages, layouts, and API routes organized by folder structure.
- **Server Components + Client Components** split heavy work to the server while keeping UI interactive on the client.
- **TypeScript** catches errors at compile time, making large codebases easier to maintain.
- **Tailwind’s utility-first approach** lets you build UI quickly without wrestling with CSS specificity.
- **API-centric design** (separate `/app/api` folder) makes it easy to extend backend routes for new features or mobile clients.

## 2. Design Principles

### Key Principles
1. **Usability**: Easy to understand forms and clear feedback on user actions (success, error, loading).
2. **Accessibility**: All elements follow WCAG guidelines—proper labels on inputs, logical tab order, color contrast.
3. **Responsiveness**: The layout adapts from mobile to desktop smoothly using Tailwind’s responsive utilities.
4. **Consistency**: Reusing the same UI components and spacing system keeps the look uniform.

### How We Apply Them
- **Forms & Buttons**: Use shadcn/ui components which include built-in focus states and ARIA attributes.
- **Layout**: A single `DashboardLayout` component wraps pages to keep navigation and headers consistent.
- **Feedback Patterns**: Toast notifications for success/error, skeleton loaders for data fetching.

## 3. Styling and Theming

### Styling Approach
- **Methodology**: Utility-first CSS with Tailwind. No separate CSS files—styles live in class names.
- **Component Library**: `shadcn/ui` for pre-built, accessible primitives (buttons, inputs, cards).
- **Pre-processor**: None (Tailwind processes your classes at build time).

### Theming
- Light and Dark modes are configured using Tailwind’s `dark:` classes and a `ThemeContext` to toggle.

### Visual Style
- **Overall Style**: Modern, flat, minimal. Clean lines, simple shapes, subtle shadows where needed.
- **Accent Style**: Slight glassmorphic panels on dashboard cards (semi-transparent white/black with blur).

### Color Palette
- Primary Blue: #3B82F6 (Tailwind `blue-500`)
- Primary Blue Dark: #1E40AF (`blue-800`)
- Secondary Green: #10B981 (`emerald-500`)
- Accent Orange: #F97316 (`orange-500`)
- Neutral Light: #F3F4F6 (`gray-100`)
- Neutral Dark: #1F2937 (`gray-800`)
- Error Red: #EF4444 (`red-500`)
- Success Green: #22C55E (`green-500`)

### Typography
- **Font Family**: Inter (sans-serif)
- **Headings**: Bold, larger sizes (e.g., `text-2xl`, `text-3xl`)
- **Body**: Regular weight, `text-base` or `text-sm` for captions

## 4. Component Structure

### Organization
```
/app                # pages & layouts
  /api              # API routes (auth, transactions, categories)
/components         # shared UI components
  /ui               # shadcn/ui wrappers and custom components
/db/schema          # Drizzle ORM table definitions
/lib                # utility functions (auth config, fetch helpers)
/public             # static assets (images, icons)
```

### Reusability and Maintainability
- **Atomic Components**: Buttons, inputs, form fields live in `/components/ui` and are composable.
- **Composite Components**: Cards, chart containers, layout wrappers built from atomic parts.
- **D.R.Y.**: Don’t repeat styles—use Tailwind utility classes and component props.

## 5. State Management

### Approach
- **Authentication & Theme**: React Context API (wrapped in `ThemeProvider` and `AuthProvider`).
- **Data Fetching & Caching**: Next.js built-in `fetch` in server components for initial data. For client-side updates, use React Query (optional) or `useSWR` to keep UI in sync.

### Data Flow
1. **Server Component** fetches data at page load.
2. **Client Components** use React Query/SWR to mutate and refetch (e.g., adding transactions).
3. **Context** shares user session and theme state globally.

## 6. Routing and Navigation

### Routing Library
- **Next.js App Router** handles navigation via the filesystem:
  - `/app/dashboard/page.tsx` → Dashboard
  - `/app/settings/page.tsx` → User settings

### Navigation Structure
- **Sidebar/Menu** component lists links to main pages using `next/link`.
- **Protected Routes**: Pages wrapped in an `AuthGuard` that checks session from `AuthContext`.

## 7. Performance Optimization

### Strategies
- **Code Splitting**: Automatic with Next.js—each page is its own bundle.
- **Dynamic Imports**: `next/dynamic` for heavy chart libraries (Recharts or Chart.js) to load only when needed.
- **Image Optimization**: Next.js `Image` component for automatic resizing and lazy loading.
- **Tailwind JIT**: Generates only the CSS you use, keeping bundle size small.
- **Caching**: HTTP caching on API routes and SWR or React Query for client caching.

## 8. Testing and Quality Assurance

### Unit & Integration Tests
- **Framework**: Jest + React Testing Library
- **Targets**: UI components, utility functions, context providers

### End-to-End Tests
- **Framework**: Cypress or Playwright
- **Scenarios**: User login/logout, adding/editing/deleting transactions, theme switching, mobile view checks.

### Linting & Formatting
- **ESLint** with Next.js and TypeScript plugins
- **Prettier** for code formatting
- **Husky** + **lint-staged** to run checks before commits

## 9. Conclusion and Overall Frontend Summary

This frontend setup is geared for fast development and long-term stability. By using Next.js, TypeScript, and Tailwind CSS, we:
- Keep code **organized** and **scalable** with file-based routing and API routes.
- Ensure **accessibility** and **responsiveness** through design best practices.
- Provide a **modern, minimal UI** with theming and component reuse.
- Optimize performance with built-in tooling and best practices.

Unique aspects: the combination of Next.js API Routes with Drizzle ORM and Better Auth gives you an end-to-end TypeScript stack that’s ready for both web and mobile clients. With these guidelines, anyone can jump in and understand the frontend’s structure, styling, and workflows.