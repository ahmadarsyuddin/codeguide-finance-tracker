# Backend Structure Document

## 1. Backend Architecture

This project uses a modern, modular backend built directly into your Next.js application via API Routes. Here’s how it’s organized:

- Node.js Environment with Next.js API Routes
  - No separate server framework (e.g., Express) needed. API logic lives in `/app/api`.
  - Routes are file-based and map directly to URL endpoints.
- Layered Design Pattern
  - **Controller layer**: Handles incoming requests, validation, and formatting responses.
  - **Service / Business layer**: Contains application logic (calculations, data aggregation).
  - **Data Access layer**: Uses Drizzle ORM to talk to PostgreSQL, isolating SQL details.
- Middleware and Utilities
  - Authentication middleware (via Better Auth) runs before protected routes.
  - Error-handling layer catches and formats API errors consistently.

How this design supports your goals:
- **Scalability**: Serverless or edge functions can scale automatically with demand (e.g., Vercel).
- **Maintainability**: Clear separation of concerns (controllers, services, data access) makes it easy to add features.
- **Performance**: Server-side rendering and incremental static regeneration in Next.js reduce frontend load, while database queries are optimized via indexing and connection pooling.

## 2. Database Management

Our data layer relies on PostgreSQL, a robust SQL database:

Tech stack:
- PostgreSQL (relational SQL database)
- Drizzle ORM (type-safe, modern ORM for Node.js)
- Connection pooling via the built-in driver

Data management practices:
- **Schema migrations**: Keep track of changes with migration scripts in `/db/migrations`.
- **Indexing**: Common query fields (e.g., user_id, date) are indexed for fast lookups.
- **Backups**: Automated daily snapshots (e.g., AWS RDS snapshots).
- **Transactions**: Critical multi-step operations (like moving funds) are executed in database transactions to maintain consistency.

## 3. Database Schema

Below is a human-readable overview followed by an example SQL schema.

Tables and their main fields:
- **Users**: Stores account and authentication details.
  - id, email, password_hash, created_at, updated_at
- **Categories**: Custom labels for transactions.
  - id, user_id, name, color, created_at
- **Transactions**: Records of income or expenses.
  - id, user_id, category_id, amount, type (income/expense), date, description, created_at
- **Receipts (Optional)**: Store metadata for uploaded images.
  - id, transaction_id, file_url, uploaded_at

Example PostgreSQL schema (SQL):

```sql
-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categories table
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  color VARCHAR(7) DEFAULT '#CCCCCC',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transactions table
CREATE TABLE transactions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  amount NUMERIC(12,2) NOT NULL,
  type VARCHAR(10) NOT NULL CHECK (type IN ('income','expense')),
  date DATE NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Receipts table (for uploads)
CREATE TABLE receipts (
  id SERIAL PRIMARY KEY,
  transaction_id INTEGER NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 4. API Design and Endpoints

The backend exposes a RESTful JSON API via Next.js API Routes. Key characteristics:
- **File-based routing**: Each file in `/app/api` corresponds to an endpoint path.
- **HTTP methods**: `GET`, `POST`, `PUT`, `DELETE` for CRUD operations.
- **Unified error format**: `{ error: true, message: 'Detailed message' }`.

Primary endpoints:

| Endpoint                            | Method | Purpose                                           |
|-------------------------------------|--------|---------------------------------------------------|
| /api/auth/signup                    | POST   | Create a new user account                         |
| /api/auth/signin                    | POST   | Authenticate and return a JWT token               |
| /api/auth/signout                   | POST   | Invalidate user session                           |
| /api/categories                    | GET    | List all categories for logged-in user            |
| /api/categories                    | POST   | Create a new category                             |
| /api/categories/[id]               | PUT    | Update category name or color                     |
| /api/categories/[id]               | DELETE | Remove a category (optional data cleanup)         |
| /api/transactions                  | GET    | List or filter transactions (by date, category)   |
| /api/transactions                  | POST   | Add a new transaction                             |
| /api/transactions/[id]             | PUT    | Update an existing transaction                    |
| /api/transactions/[id]             | DELETE | Delete a transaction record                       |
| /api/receipts                      | POST   | Upload receipt image (returns URL)                |
| /api/exports/transactions.csv      | GET    | Download transactions as CSV                      |

Each endpoint checks authentication before proceeding and validates input using a shared schema (e.g., Zod or Joi).

## 5. Hosting Solutions

Frontend and backend functions are hosted together on Vercel:
- **Vercel Serverless Functions**: Hosts Next.js API Routes and scales automatically.
- **Edge Network/CDN**: Static assets and SSR pages served from a global edge network.

Database hosting on AWS RDS (PostgreSQL):
- **High availability** with multi-AZ deployments.
- **Automated backups** and point-in-time recovery.

File storage (optional) on AWS S3:
- **Scalable object storage** for receipt images.

Benefits:
- **Reliability**: SLA-backed services.
- **Scalability**: Auto-scaling for functions and database replicas for read-heavy loads.
- **Cost-effectiveness**: Pay-as-you-go billing across services.

## 6. Infrastructure Components

- **Load Balancer & API Gateway** (managed by Vercel)
  - Distributes requests across serverless instances.
- **Content Delivery Network (CDN)**
  - Vercel Edge or custom Cloudflare for static assets and pre-rendered pages.
- **Caching**
  - Edge caching for public assets and ISR (Incremental Static Regeneration).
  - Optional Redis for session or query caching.
- **Object Storage**
  - AWS S3 for large files (receipt images).
- **Environment Variables**
  - Securely store credentials and secrets (e.g., database URL, JWT secret) via Vercel dashboard.

All components work together to deliver fast responses, smooth user experience, and easy scaling during traffic spikes.

## 7. Security Measures

- **Authentication & Authorization**
  - JWT-based flows via Better Auth.
  - Protected API routes that verify tokens before granting access.
- **Data Encryption**
  - HTTPS everywhere (TLS) for all client–server communication.
  - Encryption at rest on AWS RDS and S3.
- **Input Validation & Sanitization**
  - Validate API request bodies (e.g., with Zod schemas).
  - Prevent SQL injection via parameterized queries in Drizzle ORM.
- **Rate Limiting & Throttling**
  - Protect endpoints from abuse (e.g., login brute force) via Vercel Edge Middleware or API middleware.
- **Security Headers**
  - HTTP headers (CSP, HSTS, X-Content-Type-Options) configured at the CDN or via Next.js.
- **Secrets Management**
  - Store secrets in environment variables, never in code.
- **Compliance**
  - Follow GDPR best practices for user data privacy and access.

## 8. Monitoring and Maintenance

- **Logging & Error Tracking**
  - Sentry for real-time error reporting.
  - Vercel built-in logs for function invocations.
- **Performance Monitoring**
  - Vercel Analytics for page load times and function latency.
  - Optional APM (Datadog, New Relic) for deeper insights.
- **Automated Testing & CI/CD**
  - GitHub Actions runs unit tests, integration tests, and linting on each push.
  - Deploy previews automatically available for pull requests.
- **Database Health**
  - AWS RDS automated health checks.
  - Scheduled maintenance and minor version upgrades.
- **Backup & Recovery**
  - Daily database snapshots with point-in-time recovery.
  - Versioned S3 buckets for file data.

## 9. Conclusion and Overall Backend Summary

This backend is designed to be:
- **Modular & Scalable**: File-based API routes, clear layer separation, serverless scaling.
- **Maintainable & Safe**: Type-safe contracts (TypeScript + Drizzle ORM), robust authentication, and clear validation.
- **Performant & Reliable**: Edge CDN, indexed database, connection pooling, and automatic scaling.

Unique aspects:
- **Unified Next.js environment**: Frontend and backend share code, types, and deployment pipeline.
- **Mobile-ready API**: The same REST endpoints power web dashboards and future mobile apps without changes.
- **Integrated Authentication**: Better Auth gives a secure, production-ready login system from day one.

Together, these components deliver a solid foundation for your personal finance application, ensuring you can focus on adding unique features rather than reinventing backend infrastructure.