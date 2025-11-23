# Security Guidelines for codeguide-finance-tracker

This document outlines mandatory security principles and best practices to guide the ongoing development of the `codeguide-finance-tracker` application. It ensures a secure, resilient, and maintainable codebase by embedding security at every layer.

---

## 1. Security by Design & Secure Defaults

- **Embed Security Early:** Incorporate threat modeling and design reviews before writing features (user authentication, file uploads, etc.).
- **Secure Configuration Out-of-the-Box:** Use secure Next.js defaults (`strictMode`, `reactStrictMode`, secure cookie attributes). Disable debug/build info in production.
- **Least Privilege Principle:** Grant each component (API routes, database connections, file storage) only the minimal permissions needed.
- **Defense in Depth:** Layer controls (TLS, input validation, access checks, logging) so a single failure doesn’t compromise the entire system.

## 2. Authentication & Access Control

- **JWT Security:**
  - Use a strong signing algorithm (prefer RS256 or HS512). Never use `none`.
  - Validate `exp`, `nbf`, and token issuer/audience on every request.
  - Store JWTs in secure, HttpOnly, `SameSite=Strict` cookies to prevent XSS.
  - Rotate refresh tokens on use and revoke compromised tokens.
- **Session Management:**
  - Enforce short-lived access tokens and configurable absolute/idle session timeouts.
  - Implement logout endpoints that invalidate tokens server-side.
  - Protect against session fixation by regenerating tokens on privilege changes.
- **Strong Password Policies:**
  - Enforce minimum length (≥ 12), complexity (upper/lowercase, digits, symbols).
  - Hash passwords with Argon2 or bcrypt + unique, per-user salts.
  - Enforce periodic password rotation for higher-privileged users.
- **Multi-Factor Authentication (MFA):**
  - Offer TOTP (e.g., Google Authenticator) or SMS/Email OTP for sensitive operations (password resets, role changes).
- **Role-Based Access Control (RBAC):**
  - Define roles (e.g., `user`, `admin`) and assign permissions at the API-route level.
  - Enforce server-side authorization on every CRUD endpoint (`/api/transactions`, `/api/categories`).

## 3. Input Handling & Processing

- **Server-Side Validation:**
  - Use a schema validation library (e.g., Zod or Yup) in each API route to enforce data types, lengths, formats.
  - Reject or sanitize unexpected fields to prevent mass assignment.
- **Prevent Injection:**
  - Use Drizzle ORM’s parameterized queries—never interpolate strings into SQL.
  - Sanitize any dynamic values used in shell commands or external library calls.
- **Cross-Site Scripting (XSS) Mitigation:**
  - Escape/encode all user-supplied data before rendering in React components.
  - Enable React’s built-in XSS protections and avoid `dangerouslySetInnerHTML`.
- **Validate Redirects:**
  - Maintain an allow-list of safe internal routes. Reject or sanitize any redirect targets received from clients.
- **Secure File Uploads:**
  - Validate MIME types, extensions, and file sizes on the server.
  - Store uploads outside the webroot or in a private S3 bucket with pre-signed URLs.
  - Scan files with a malware detection service or library.

## 4. Data Protection & Privacy

- **Encryption in Transit:**
  - Enforce HTTPS (TLS 1.2+). Use HSTS (`strict-transport-security` header) with a long max-age.
- **Encryption at Rest:**
  - Enable PostgreSQL Transparent Data Encryption (TDE) or encrypt sensitive fields (PII) at the application layer (AES-256).
- **Secrets Management:**
  - Store API keys, database credentials, JWT secrets in a vault (e.g., AWS Secrets Manager, HashiCorp Vault), not in source code or `.env` files.
- **Minimize Data Exposure:**
  - Only return required fields in API responses (avoid sending entire database records).
  - Mask or redact partial PII in logs.
- **Error Handling:**
  - Fail securely by returning generic error messages. Log full stack traces only in protected logs, never to end-users.

## 5. API & Service Security

- **HTTPS Enforcement:**
  - Redirect all HTTP traffic to HTTPS. Reject non-TLS connections.
- **Rate Limiting & Throttling:**
  - Implement per-IP and per-user rate limiting (e.g., 100 requests/min) using middleware (e.g., `express-rate-limit` or Next.js middleware).
- **CORS Policy:**
  - Restrict `Access-Control-Allow-Origin` to your known frontends (e.g., `https://app.example.com`).
  - Reject unauthorized cross-origin requests.
- **HTTP Method Enforcement:**
  - Validate and allow only intended methods for each endpoint (`GET` for reads, `POST` for create, etc.).
- **API Versioning:**
  - Prefix routes with `/v1/` to allow safe, non-breaking changes in the future.

## 6. Web Application Security Hygiene

- **Security Headers:**
  - Content-Security-Policy: restrict script/style/image sources.
  - X-Frame-Options: `DENY` or `SAMEORIGIN`.
  - X-Content-Type-Options: `nosniff`.
  - Referrer-Policy: `no-referrer-when-downgrade`.
- **CSRF Protection:**
  - Use synchronizer tokens (e.g., `next-csrf`) on all state-changing API calls.
- **Secure Cookies:**
  - Set `HttpOnly`, `Secure`, and `SameSite=Strict` on session or JWT cookies.
- **Client-Side Storage:**
  - Avoid localStorage/sessionStorage for sensitive tokens. Use HttpOnly cookies instead.
- **Subresource Integrity (SRI):**
  - Include `integrity` and `crossorigin` attributes on CDN links.

## 7. Infrastructure & Configuration Management

- **Server Hardening:**
  - Disable unnecessary ports and services.
  - Regularly apply OS and package updates (automate via patch management).
- **Environment Separation:**
  - Separate development, staging, and production environments with distinct credentials and configurations.
- **Secure CI/CD Pipelines:**
  - Scan pull requests with SAST tools (e.g., SonarQube).
  - Use ephemeral build agents and enforce least privilege for pipeline service accounts.
- **Disable Debug in Production:**
  - Ensure Next.js `dev` mode is never enabled in production. Remove verbose logs and debugging endpoints.

## 8. Dependency Management

- **Use Trusted Libraries:**
  - Vet third-party modules before inclusion; prefer well-maintained projects.
- **Lockfile & Pinning:**
  - Commit `package-lock.json` or `yarn.lock` to ensure deterministic installs.
- **Vulnerability Scanning:**
  - Integrate SCA tools (e.g., Dependabot, Snyk) to detect CVEs in dependencies.
- **Minimize Dependencies:**
  - Remove unused packages; reduce the attack surface.

---

Adherence to these guidelines is mandatory. Periodically review and update this document as the application evolves or new threats emerge. Security is a continuous process—treat every feature and change with scrutiny to maintain a robust, trustworthy finance tracker.