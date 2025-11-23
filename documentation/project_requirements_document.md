# Project Requirements Document (PRD)

## 1. Project Overview

This project is a modern, interactive personal finance tracker built as a web application. Its main goal is to help users monitor their income and expenses, categorize transactions, and visualize their financial health through charts and summaries. By offering a secure, easy-to-use interface, it solves the common problem of scattered financial data and manual tracking in spreadsheets.

We are building this app to give users a centralized place for all their personal finance activities—recording transactions, generating reports, and planning budgets. The key success criteria are a smooth sign-up/sign-in experience, reliable data storage and retrieval, real-time dashboard updates, and responsive UI on both desktop and mobile browsers. In the long run, this solution should be a stable foundation for future mobile apps or hybrid deployments.

## 2. In-Scope vs. Out-of-Scope

### In-Scope (First Version)
- User registration and authentication (JWT-based via Better Auth)
- CRUD operations for financial categories and transactions
- Interactive dashboard with bar, pie, and line charts
- Summary widgets (total income, total expenses, net balance)
- Dark mode / light mode toggle
- CSV and PDF export of transaction data
- File upload endpoint for receipt images (local or cloud storage)
- Responsive design for desktop and mobile browsers
- PostgreSQL database with schemas managed by Drizzle ORM
- API built with Next.js API Routes
- Unit and integration tests for core endpoints

### Out-of-Scope (Future Versions)
- Native Android or iOS applications (mobile via PWA, Capacitor, or React Native planned later)
- Multi-currency or exchange rate conversions
- Advanced budgeting (goal setting, envelope budgeting)
- Social features (sharing, collaboration)
- Machine learning / predictive analytics on spending
- Third-party bank integrations (Plaid, Open Banking APIs)

## 3. User Flow

A new user visits the app landing page and clicks “Sign Up.” They fill out their email, password, and basic profile info. Upon successful registration, they are redirected to the main dashboard. Returning users sign in with their credentials and land on the same dashboard screen. Both flows validate credentials via the JWT-based auth API and store session tokens securely.

On the dashboard, users see a sidebar for navigation (Dashboard, Transactions, Categories, Settings). The main area shows interactive charts and summary cards. To add a transaction, the user clicks “Add Transaction,” fills out a form with amount, date, category, description, and optionally uploads a receipt image. They submit and see their new entry appear immediately in the list and reflected in the charts. They can switch to transaction list view, apply filters or search, and export data as CSV or PDF.

## 4. Core Features

- **Authentication & Authorization**: Secure sign-up, sign-in, JWT management, session handling via Better Auth.
- **Transactions CRUD**: Create, read, update, delete transactions with fields for amount, date, category, description, and receipt image upload.
- **Categories CRUD**: Manage income and expense categories.
- **Interactive Dashboard**: Bar, pie, line charts; summary cards for income, expenses, net balance.
- **Filtering & Search**: Date range filters, category filters, keyword search on transaction descriptions.
- **Data Export**: CSV and PDF generation endpoints.
- **Theming**: Light and dark mode toggle.
- **File Upload**: API endpoint for image uploads (local `/public/uploads` or cloud storage).
- **Responsive Design**: Adapts to desktop and mobile browser widths.
- **Testing**: Unit and integration tests covering API routes and critical UI components.

## 5. Tech Stack & Tools

- **Frontend**:
  - Next.js 15 (App Router) with React and TypeScript
  - Tailwind CSS and shadcn/ui component library
  - Charting library (e.g., Chart.js or Recharts)
- **Backend**:
  - Next.js API Routes (Node.js environment)
  - Better Auth for JWT-based authentication
  - Drizzle ORM for PostgreSQL interaction
- **Database**:
  - PostgreSQL (hosted or managed service)
- **Dev Tools & IDE**:
  - Visual Studio Code with recommended extensions (ESLint, Prettier, Tailwind CSS IntelliSense)
  - Testing frameworks: Jest or Vitest for unit tests, React Testing Library
- **Future Mobile/Hybrid**:
  - PWA support (Next.js built-in)
  - CapacitorJS for native wrappers
  - React Native for full native apps

## 6. Non-Functional Requirements

- **Performance**: API response time under 200ms for common requests; dashboard charts render within 300ms.
- **Scalability**: Modular API routes to handle growing data; database indexing on common query fields (date, category).
- **Security**: HTTPS all endpoints; secure JWT storage (HTTP-only cookies or secure storage); input validation to prevent SQL injection and XSS.
- **Usability**: Accessible components (ARIA labels); keyboard navigation; color contrast compliant with WCAG 2.1.
- **Reliability**: 99.9% uptime SLA; automated tests covering 80% of core code paths.
- **Maintainability**: Consistent code style (Prettier/ESLint); clear folder structure; inline documentation for API contracts.

## 7. Constraints & Assumptions

- The Better Auth library and Next.js API Routes must support JWT-based auth without additional server frameworks.
- PostgreSQL instance is available and supports feature set required by Drizzle ORM (e.g., JSON fields if needed).
- No external bank or payment integrations in the first version.
- Users run the app in modern browsers that support ES6+ and CSS custom properties.
- File uploads will be limited to 5MB per file unless cloud storage quotas are increased.

## 8. Known Issues & Potential Pitfalls

- **API Rate Limits**: If hosted on free tiers (e.g., Vercel, supabase free), watch out for rate limiting. Mitigation: implement caching or request throttling.
- **Large Data Sets**: Rendering thousands of transactions at once can slow down the UI. Mitigation: add pagination or infinite scroll.
- **File Upload Storage**: Local storage may not scale; consider S3 or other cloud storage early if upload traffic grows.
- **Chart Performance**: Complex charts with many data points can lag. Mitigation: limit data range or use Web Workers for heavy calculations.
- **Type Mismatch**: Ensure Drizzle ORM definitions match database schema exactly. Mitigation: run schema migrations and tests on every deploy.

---

This PRD provides a clear, unambiguous guide for building the first version of the personal finance tracker web application. All core features, technical choices, and potential pitfalls are documented to eliminate guesswork in follow-up technical and design documents.