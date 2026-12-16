# Security Policy — Ngao

## 1. Scope

Ngao is an academic full-stack digital scam reporting and investigation platform developed using React, Spring Boot and PostgreSQL.

The application demonstrates secure software engineering principles within a controlled educational environment.

This document describes the security controls implemented in the current application, the available testing evidence and known limitations.

Ngao is not intended to process real victim information or operate as an official cybercrime reporting service.

## 2. Security Objectives

Ngao aims to:

- Protect account credentials.
- Separate Reporter and Safety Analyst privileges.
- Prevent unauthorized report access.
- Enforce ownership and investigation-state restrictions.
- Validate untrusted input.
- Protect authenticated sessions.
- Reduce accidental disclosure of sensitive information.
- Maintain consistent application error handling.

## 3. Security Architecture

```mermaid
flowchart TD
    A[Untrusted Browser Request] --> B[Spring Security Filter Chain]
    B --> C[Authentication and Session Verification]
    C --> D[CSRF and Role-Based Authorization]
    D --> E[REST Controller and Request Validation]
    E --> F[Service-Layer Business Rules]
    F --> G[Ownership and Investigation State Checks]
    G --> H[(PostgreSQL)]
```

The frontend provides input validation, protected navigation and role-aware interfaces.

The backend is the authoritative security boundary.

Hiding a button or restricting a React route does not replace server-side authorization.

## 4. Authentication and Account Security

### Password Protection

Ngao uses BCrypt with a work factor of 12 to hash passwords before storage.

Registration enforces:

- A minimum password length of 15 characters.
- A maximum password length of 72 characters.
- A maximum encoded length of 72 UTF-8 bytes.
- Valid account information.

Passwords and password hashes are not included in public account responses.

### Account Registration

Public registration creates Reporter accounts only.

Safety Analyst accounts are created through restricted server-side provisioning.

The analyst initializer is disabled by default and must be explicitly enabled when provisioning an account.

Temporary provisioning credentials should be removed after successful account creation.

The initializer is not a password reset mechanism and does not overwrite existing accounts.

### Authentication Errors

Invalid login attempts receive a generic invalid-email-or-password response.

This reduces information exposed through login failures, but does not constitute a complete account-enumeration defence.

Inactive accounts are prevented from authenticating through the Spring Security user-details implementation.

## 5. Session Management

Ngao uses server-managed HTTP sessions through Spring Security.

| Configuration | Implementation |
|---|---|
| Session cookie | `NGAO_SESSION` |
| HttpOnly | Enabled |
| SameSite | Lax |
| Cookie path | `/` |
| Inactivity timeout | 30 minutes |
| Session tracking | Cookies |
| Session fixation protection | Session identifier rotation |
| Logout | Session invalidation and cookie removal |
| Secure attribute | Configurable for local development and HTTPS deployment |

Local development uses HTTP and therefore permits a non-Secure session cookie.

Any future HTTPS deployment must enable secure cookie settings.

The current session architecture is suitable for local demonstration but has not been designed for resilient multi-instance production hosting.

## 6. CSRF Protection

Cross-Site Request Forgery protection is enabled through Spring Security.

The frontend retrieves CSRF information from:

```http
GET /api/auth/csrf
```

State-changing requests include the token using the header returned by the backend, normally:

```http
X-CSRF-TOKEN
```

Protected operations include:

- Registration.
- Login.
- Logout.
- Report submission.
- Report updates.
- Report deletion.
- Investigation status changes.

The API service retrieves CSRF information before state-changing requests.

CSRF tokens do not authenticate users and cannot replace session cookies.

CSRF protection must not be disabled merely to simplify testing.

## 7. Authorization

Ngao implements role-based and object-level authorization.

### Role-Based Access

| Operation | Reporter | Safety Analyst |
|---|---|---|
| Create report | Allowed | Denied |
| Retrieve own reports | Allowed | Reporter endpoint denied |
| Retrieve individual report | Own reports only | Allowed |
| Retrieve all reports | Denied | Allowed |
| Edit submitted report | Own reports only | Denied |
| Delete submitted report | Own reports only | Denied |
| Start investigation | Denied | Allowed |
| Resolve investigation | Denied | Allowed |

Unmatched API requests are denied by default.

### Object-Level Authorization

Report ownership is derived from the authenticated account.

The backend does not depend on a client-supplied reporter identifier to establish ownership.

Unauthorized access to another reporter's record is rejected as not found.

This limits unnecessary disclosure of record existence.

### Investigation Lifecycle

Only the following investigation transitions are implemented:

```text
SUBMITTED → UNDER_REVIEW → RESOLVED
```

Reports cannot be edited or deleted by their reporter after review begins.

Final assessment outcomes must be valid and consistent with the requested investigation transition.

The backend uses locking during report modifications to help enforce business rules when competing requests occur.

## 8. Input Validation

### Frontend Validation

The React frontend uses React Hook Form and Zod for structured input validation.

The reporting wizard validates information at each step and again before final submission.

Frontend validation supports:

- Required fields.
- Field length restrictions.
- Incident date validation.
- Allowed report classifications.
- Conditional financial information.
- Consistent impact selections.
- URL validation.
- Warnings and pattern checks against submitting sensitive credentials.

These controls improve usability but must not be treated as the backend security boundary.

### Backend Validation

Spring Boot applies Jakarta Bean Validation to incoming request DTOs.

Server-side validation enforces:

- Required fields.
- Registration constraints.
- Report title and description lengths.
- Allowed classification values.
- Incident date restrictions.
- Valid URL structures.
- Consistent financial and impact information.

Suspicious URLs must use HTTP or HTTPS, contain a valid host and must not contain embedded user credentials.

URL validation does not establish that a destination is trustworthy.

The backend does not automatically fetch, visit or scan reported URLs.

## 9. Handling Suspicious Content

Reported suspicious URLs are displayed as plain, non-clickable text in the reporting review and investigation interfaces.

Incident information is treated as untrusted data.

Users should not:

- Open suspicious URLs while preparing reports.
- Submit passwords or PINs.
- Submit OTPs or authentication codes.
- Include payment credentials.
- Provide unnecessary personal information.
- Upload or share real victim evidence.

Frontend credential-pattern detection is a limited safeguard and may not detect every sensitive value.

Equivalent comprehensive server-side credential detection has not been implemented.

Ngao must not be described as a data-loss-prevention system.

## 10. Network and API Security

### CORS

The backend permits the explicitly configured frontend origin.

The default development origin is:

```text
http://localhost:5173
```

The frontend origin can be configured through `CLIENT_ORIGIN`.

Session credentials and the CSRF request header are supported.

CORS is not a replacement for authentication, authorization or CSRF protection.

### Security Headers

Spring Security provides default response security headers.

Observed controls during development include:

- X-Content-Type-Options.
- X-Frame-Options.
- Cache-control restrictions.

Authentication responses explicitly use no-store cache-control settings.

Deployment-specific Content Security Policy, HTTPS and HSTS settings require separate verification before public hosting.

### Error Handling

The API uses structured error responses and distinguishes:

| Status | Meaning |
|---|---|
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Access denied or invalid CSRF token |
| 404 | Resource unavailable |
| 409 | Business-rule or state conflict |
| 500 | Unexpected server error |

Internal exception details should not be disclosed to application users.

## 11. Secrets and Database Configuration

The application uses environment-based configuration for database credentials and other sensitive settings.

Security practices include:

- Keeping private `.env` files outside version control.
- Using `.env.example` as a public configuration template.
- Never committing passwords, password hashes or session cookies.
- Avoiding disclosure of CSRF tokens.
- Removing temporary analyst provisioning credentials.
- Using fictional development and testing data.

PostgreSQL provides persistent relational storage.

The current development configuration uses Hibernate automatic schema management.

Dedicated least-privilege database accounts, migration management and secure backup procedures are recommended before any production deployment.

GitHub Actions uses disposable database configuration for backend CI.

Local database-backed tests should use a dedicated test database where possible.

## 12. Security Testing

### Recorded Automated Testing Results

| Test Area | Tests |
|---|---:|
| Backend request validation | 12 |
| Backend service rules | 4 |
| Backend API security | 8 |
| Backend application context | 1 |
| Frontend automated tests | 81 |
| **Combined total** | **106** |

All tests in the recorded development verification passed.

### Security Verification Evidence

| Scenario | Evidence |
|---|---|
| Public CSRF token retrieval | Automated and manual verification |
| Unauthenticated account access | Automated verification |
| Login without CSRF | Automated verification |
| Login with invalid CSRF | Automated verification |
| Invalid registration data | Automated verification |
| Reporter access to analyst endpoints | Automated verification |
| Reporter attempts analyst review | Automated verification |
| Analyst attempts reporter-only submission | Automated verification |
| Cross-user report access | Manual verification |
| Cross-user report deletion | Service and manual verification |
| Deletion of resolved report | Service verification |
| Invalid URL structures | DTO and manual verification |
| Inconsistent impact and financial information | DTO verification |
| Protected React routes | Automated component verification |
| CSRF-aware frontend API service | Automated utility verification |
| Valid full-stack reporting workflow | Manual development verification |
| Logout invalidation | Implemented; dedicated automated coverage remains limited |
| Complete dashboard interaction testing | Not fully automated |

Backend service tests use simulated repositories, and HTTP security tests include simulated authenticated roles.

These results do not establish comprehensive security assurance.

### Dependency Security

Frontend dependencies are audited using npm audit.

The last recorded clean dependency installation and audit on 16 December 2026 reported:

```text
found 0 vulnerabilities
```

This reflects the known vulnerabilities reported by the tool at that time.

It does not prove that the application or its dependencies are vulnerability-free.

A comprehensive backend dependency vulnerability audit has not been completed.

### Run Frontend Checks

From `client/`:

```powershell
npm run lint

npm test

npm run build

npm audit
```

### Run Backend Checks

From `server/`:

```powershell
mvn clean verify
```

PostgreSQL must be available, and analyst provisioning must remain disabled during testing.

## 13. Known Limitations

Ngao is not intended to process real incident data in its current academic implementation.

The following controls remain outside the present scope or require further verification:

| Area | Future Improvement |
|---|---|
| Authentication | Rate limiting and login throttling |
| Account management | Email verification and password recovery |
| Privileged access | Multi-factor authentication |
| Incident privacy | Comprehensive server-side credential detection |
| Accountability | Persistent security audit trails |
| Database management | Versioned migrations and least-privilege configuration |
| Session management | Resilient production session storage |
| Deployment | HTTPS, production headers and monitoring |
| Application assurance | Expanded automated security and end-to-end tests |
| Evidence handling | Secure uploads, validation and malware scanning |

Public deployment is not required for the academic submission.

These limitations should be addressed before operating Ngao as a real incident reporting service.

## 14. Responsible Testing

Security testing should be performed only against systems that the tester owns or has explicit permission to assess.

Use fictional accounts, reports, URLs and incident information.

Do not publish:

- Real credentials.
- Password hashes.
- Session cookies.
- CSRF tokens.
- Personal financial information.
- Real victim reports.
- Sensitive database records.

Swagger-generated requests and screenshots may expose authentication information and must be reviewed before sharing.

## 15. Vulnerability Reporting

Suspected vulnerabilities should be reported privately to the repository maintainer.

A useful report should contain:

- The affected application component.
- A concise description of the issue.
- Reproduction steps using fictional information.
- The observed security impact.
- Relevant non-sensitive error information.

Do not include actual credentials, private session information or victim records.

A formal vulnerability disclosure programme has not been established for this academic project.

## 16. Disclaimer

Ngao demonstrates secure software engineering concepts in an educational environment.

Its implemented controls and automated tests do not establish production readiness, regulatory compliance or independent security certification.

Ngao does not replace official cybercrime reporting services, law enforcement, financial institutions or professional digital forensic investigations.

All assessments recorded through Ngao are preliminary educational classifications.