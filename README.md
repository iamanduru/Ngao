# Ngao — Digital Scam Reporting & Investigation Platform

Ngao is an educational software engineering and cybersecurity project designed to help people document suspected digital scams and phishing incidents, track their reports and receive preliminary assessments from authorised Safety Analysts.

> **Current milestone:** Spring Boot backend implemented and locally verified. The existing React interface was developed against the earlier Node.js prototype and has not yet been migrated to the new API. GitHub Actions backend CI is configured; its first remote execution and the feature-branch merge are pending.

Ngao is not an official cybercrime reporting service and should not be used with real victim data at this development stage.

## Contents

- [Problem statement and objectives](#problem-statement-and-objectives)
- [User roles and features](#user-roles-and-features)
- [Report model and investigation workflow](#report-model-and-investigation-workflow)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [Project structure](#project-structure)
- [Local setup](#local-setup)
- [API reference](#api-reference)
- [Security design](#security-design)
- [Testing](#testing)
- [Development workflow and CI](#development-workflow-and-ci)
- [Roadmap and limitations](#roadmap-and-limitations)

## Problem statement and objectives

Scams and phishing attempts reach users through email, messaging applications, websites and other everyday communication channels. A person may recognise that a message looks suspicious but lack a structured way to record the incident, identify warning signs or track a subsequent assessment. Reporting may also inadvertently expose sensitive credentials or lead someone to open a malicious link.

Ngao explores a structured approach to these problems through secure web application engineering. Its objectives are to:

- Provide a consistent way to document suspected digital scams, including incidents without confirmed harm.
- Help reporters identify relevant warning signs and distinguish financial from non-financial impact.
- Allow users to manage their own reports before an investigation begins.
- Separate reporter and analyst privileges and enforce access restrictions on the server.
- Provide a controlled review lifecycle and communicate preliminary assessment outcomes.
- Demonstrate REST API design, relational persistence, validation, secure authentication and reproducible testing.

## User roles and features

| Capability | Reporter | Safety Analyst |
|---|---|---|
| Public account registration | Yes | No |
| Login and logout | Yes | Yes |
| Submit reports | Yes | No |
| View own reports | Yes | Not applicable |
| Retrieve individual reports | Own only | All |
| Retrieve all reports | No | Yes |
| Edit or delete reports | Own, while submitted | No |
| Review and assess reports | No | Yes |

These permissions are implemented in the backend. Analyst accounts are provisioned through server configuration, not the public registration endpoint.

The existing React prototype contains public Home, About and Contact/Help pages, separate login interfaces, registration, a reporting form and two dashboards. These screens must be adapted and retested against the Spring Boot API. The previous support-request endpoint has not been migrated; it is not part of the current API contract.

## Report model and investigation workflow

A report contains a title, description, category, communication platform, optional source and suspicious URL, optional incident date, impact classifications, optional financial details, and warning signs. Ownership is assigned by the server using the authenticated account.

### Incident classifications

| Dimension | Examples |
|---|---|
| Scam category | Phishing, impersonation, fake job offer, payment scam, investment scam, fake online store, account takeover attempt |
| Platform | WhatsApp, email, SMS, Facebook, Instagram, Telegram, website, phone call |
| Impact | No confirmed harm, financial loss, credential exposure, account compromise, identity data exposure, device compromise, business disruption, reputational harm, unknown |
| Warning signs | Requested credentials, requested payment, urgent language, suspicious link, impersonation, off-platform payment, pressure to act |

The API uses uppercase enum values. Consult Swagger for the complete set. Financial loss is not a prerequisite for submitting a report. Financial fields are accepted only when the financial-loss impact is selected; unknown amounts can remain unspecified.

### Workflow

```mermaid
flowchart TD
    A[Reporter submits incident] --> B[SUBMITTED]
    B --> C[UNDER_REVIEW]
    C --> D[RESOLVED]
    B --> E[Reporter edits own report]
    E --> B
    B --> F[Reporter deletes own report]
    D --> G[Reporter views outcome]
```

The implemented review transitions are `SUBMITTED → UNDER_REVIEW → RESOLVED`. The reporter can edit or delete an owned report only while it remains submitted. Once the analyst resolves a report, reviewer information and review timestamps are recorded.

Assessment outcomes are distinct from workflow status: `NOT_ASSESSED`, `SUSPICIOUS`, `NOT_SUSPICIOUS` and `INCONCLUSIVE`. Resolution requires a substantive outcome. The model also defines `WITHDRAWN`, but a withdrawal workflow is not implemented in this milestone.

An assessment of suspicious activity is a preliminary educational classification, not proof of fraud or an official forensic finding.

## Technology stack

| Layer | Technology |
|---|---|
| Existing frontend | React, Vite, JavaScript, React Router, React Hook Form, Zod, CSS, Exo 2 |
| Backend | Java 17, Spring Boot 4.2.0, Spring MVC |
| Authentication and authorization | Spring Security, BCrypt, server-managed sessions |
| Validation | Jakarta Bean Validation, Hibernate Validator |
| Persistence | Spring Data JPA, Hibernate ORM |
| Database | PostgreSQL 18 (local development) |
| API documentation | Springdoc OpenAPI, Swagger UI |
| Automated tests | JUnit, Mockito, MockMvc, Spring Security Test |
| Build and version control | Maven, Git, GitHub |
| Continuous integration | GitHub Actions (backend workflow configured) |

Tailwind CSS is planned for the frontend redesign. Continuous deployment is planned once a hosting environment is selected.

## System architecture

```mermaid
flowchart TD
    R[React frontend - migration pending] -. REST integration .-> S[Spring Security filter chain]
    W[Swagger UI / API testing] --> S
    S --> C[REST controllers and request DTOs]
    C --> V[Service layer and business rules]
    V --> M[Mapper and Spring Data JPA repositories]
    M --> P[(PostgreSQL)]
```

Controllers handle HTTP requests and responses. DTOs define the public API contract and validation constraints. The service layer enforces role, ownership and report-state rules. Repositories provide persistence through JPA, and mappers separate database entities from public response objects. The browser is not a security boundary.

### Persistent data model

```mermaid
erDiagram
    USERS ||--o{ SCAM_REPORTS : submits
    USERS o|--o{ SCAM_REPORTS : reviews
    SCAM_REPORTS ||--|{ SCAM_REPORT_IMPACTS : has
    SCAM_REPORTS ||--o{ SCAM_REPORT_WARNING_SIGNS : has
```

The `users` and `scam_reports` tables store UUID-based accounts and reports. Impact types and warning signs are stored in separate collection tables. Report ownership and optional reviewer relationships reference user accounts. Password hashes are stored in the account table but excluded from API responses.

Accounts and reports persist across server restarts. Authentication sessions are not guaranteed to survive a restart. Hibernate currently manages schema creation and updates for development; versioned database migrations are future work.

## Project structure

```text
Ngao/
├── .github/
│   └── workflows/backend-ci.yml
├── client/                         # Existing React interface
├── server/
│   ├── src/main/java/com/ngao/
│   │   ├── bootstrap/              # Restricted analyst provisioning
│   │   ├── config/                 # Security and OpenAPI configuration
│   │   ├── controller/             # REST endpoints
│   │   ├── dto/                    # Request and response contracts
│   │   ├── entity/                 # JPA entities
│   │   ├── enums/                  # Domain classifications
│   │   ├── exception/              # API error handling
│   │   ├── mapper/                 # Entity/DTO mapping
│   │   ├── repository/             # Spring Data JPA
│   │   ├── security/               # UserDetailsService
│   │   ├── service/                # Business logic
│   │   └── NgaoApiApplication.java
│   ├── src/main/resources/application.properties
│   ├── src/test/java/com/ngao/      # Five test classes
│   ├── .env.example                # Public configuration template
│   └── pom.xml
├── README.md
└── SECURITY.md
```

The earlier Node.js prototype is retained in the repository history under `v0.1-node-prototype`.

## Local setup

### Prerequisites

Install Java 17, Maven, PostgreSQL (tested with 18.6), Git and a modern browser. Node.js and npm are also needed for frontend development.

### 1. Clone and configure

```powershell
git clone https://github.com/iamanduru/Ngao.git
cd Ngao
```

Until the backend PR is merged, switch to the feature branch if evaluating that implementation:

```powershell
git switch feat/report-crud-api
```

Create a local PostgreSQL database using pgAdmin or a suitable SQL client:

```sql
CREATE DATABASE ngao_db;
```

From the repository root:

```powershell
cd server
Copy-Item .env.example .env
```

Only copy the template if `.env` does not already exist. Update the local database credentials and retain the remaining configuration as appropriate.

| Configuration | Purpose |
|---|---|
| `DB_URL` | JDBC connection URL, e.g. `jdbc:postgresql://localhost:5432/ngao_db` |
| `DB_USERNAME` / `DB_PASSWORD` | Local database credentials |
| `CLIENT_ORIGIN` | Allowed development frontend origin, normally `http://localhost:5173` |
| `SESSION_COOKIE_SECURE` | `false` for local HTTP; enable for HTTPS deployment |
| `ngao.docs.enabled` | Enables OpenAPI and Swagger locally |
| `ngao.bootstrap.analyst.enabled` | Enables one-time analyst provisioning |
| `ngao.bootstrap.analyst.name`, `.email`, `.password` | Analyst provisioning details (full prefix required) |

Spring Boot imports the server `.env` file as Java properties. Do not put quotation marks around values merely as delimiters; properties escaping rules apply. Never commit the real `.env` or copy secrets into screenshots.

### 2. Provision an analyst (first run only)

If an analyst is required for the demonstration, set `ngao.bootstrap.analyst.name`, `ngao.bootstrap.analyst.email` and `ngao.bootstrap.analyst.password` in the private server `.env`. Choose a unique password of at least 15 characters and at most 72 UTF-8 bytes. Keep it in a password manager.

From `server/`:

```powershell
mvn spring-boot:run "-Dspring-boot.run.arguments=--ngao.bootstrap.analyst.enabled=true"
```

Check for the provisioning success message. Stop the application, remove the temporary analyst credentials from `.env` and keep provisioning disabled. Existing analyst accounts are not overwritten by the initializer. Password recovery is not implemented; re-enabling provisioning is not a password reset.

### 3. Start the backend

```powershell
mvn spring-boot:run
```

The backend listens on `http://localhost:8080` by default. To start with Swagger enabled, stop the normal instance and run:

```powershell
mvn spring-boot:run "-Dspring-boot.run.arguments=--ngao.docs.enabled=true"
```

- Swagger UI: <http://localhost:8080/swagger-ui.html>
- OpenAPI JSON: <http://localhost:8080/v3/api-docs>

### 4. Start the existing frontend (separate terminal)

From the repository root:

```powershell
cd client
npm install
npm run dev
```

The Vite development server normally runs at `http://localhost:5173`. This starts the existing interface only; its API configuration, authentication, request schemas and dashboards still require migration before full-stack operation can be claimed.

## API reference

All paths use the `/api` prefix. Login is form-encoded; registration and report write operations use JSON. The report collection endpoints return arrays.

| Method | Endpoint | Access | Success |
|---|---|---|---|
| GET | `/api/auth/csrf` | Public | 200 |
| POST | `/api/auth/register` | Public, CSRF | 201 |
| POST | `/api/auth/login` | Public, CSRF | 200 |
| GET | `/api/auth/me` | Authenticated | 200 |
| POST | `/api/auth/logout` | Session logout, CSRF | 200 |
| POST | `/api/reports` | Reporter, CSRF | 201 |
| GET | `/api/reports/mine` | Reporter | 200 |
| GET | `/api/reports` | Analyst | 200 |
| GET | `/api/reports/{reportId}` | Owner or analyst | 200 |
| PUT | `/api/reports/{reportId}` | Owner, submitted, CSRF | 200 |
| DELETE | `/api/reports/{reportId}` | Owner, submitted, CSRF | 204 |
| PATCH | `/api/reports/{reportId}/review` | Analyst, CSRF | 200 |

### Testing with Swagger

1. Execute `GET /api/auth/csrf` and copy the returned token into the Swagger **Authorize** dialog.
2. Register a reporter if necessary; log in using the form-encoded email and password fields.
3. Execute `GET /api/auth/me` to confirm the session and role.
4. Generate a fresh CSRF token after login and replace the old authorization value. The browser manages the session cookie.
5. Execute the desired report operations. Logout and obtain a fresh token when switching accounts.

The CSRF token does not authenticate the user. Swagger's authorization-dialog Logout clears its stored token only; the actual logout endpoint ends the server session.

### Example: submit a fictional report

```json
{
  "title": "Suspicious account verification email",
  "description": "I received an unexpected email asking me to verify my account through an unfamiliar website.",
  "category": "PHISHING",
  "platform": "EMAIL",
  "suspiciousUrl": "https://verification.example/login",
  "impactTypes": ["NO_CONFIRMED_HARM"],
  "warningSigns": ["SUSPICIOUS_LINK", "REQUESTED_CREDENTIALS"]
}
```

Submit through `POST /api/reports` with an authenticated reporter session and a valid CSRF header. Use the returned UUID for retrieval and updates. `PUT` accepts a complete report request body.

### Example: analyst assessment

Start a review using `PATCH /api/reports/{reportId}/review`:

```json
{"status":"UNDER_REVIEW","assessmentOutcome":"NOT_ASSESSED"}
```

Then resolve the same report:

```json
{"status":"RESOLVED","assessmentOutcome":"SUSPICIOUS"}
```

### Error handling

| Status | Meaning |
|---|---|
| 400 | Invalid input or malformed request |
| 401 | Authentication required or invalid login |
| 403 | Insufficient privileges or missing/invalid CSRF token |
| 404 | Record not found or ownership restriction |
| 409 | Duplicate account or report-state conflict |
| 500 | Unexpected server error |

## Security design

The backend uses BCrypt (cost 12), server-managed sessions, HttpOnly cookies, session-ID rotation at login, CSRF protection, restricted CORS, role checks and object-level ownership checks. Server-side validation rejects invalid report fields, unsafe URL schemes and contradictory impact details. The server derives identity from the authenticated account, not from a client-supplied owner ID.

The existing frontend's accessibility, responsive layout, form validation and plain-text suspicious URL display will be revisited during migration. Frontend controls are not substitutes for backend enforcement. Sensitive credential detection, rate limiting and other controls from the previous Express version must not be assumed to exist in the Spring Boot version. See [SECURITY.md](SECURITY.md) for current controls, test evidence and limitations.

## Testing

The backend passed `mvn clean verify` locally on 15 December 2026: **25 tests, zero failures, zero errors, zero skipped**. The executable JAR was built successfully.

| Test class | Tests | Scope |
|---|---:|---|
| `CreateScamReportRequestTest` | 6 | Valid and invalid incident input |
| `RegisterRequestTest` | 6 | Registration and password constraints |
| `ScamReportServiceTest` | 4 | Mocked business rules and ownership |
| `ApiSecurityTest` | 8 | MockMvc requests and security filters |
| `NgaoApiApplicationTests` | 1 | Application context and database connectivity |
| **Total** | **25** | |

Manual tests through PowerShell, Swagger and pgAdmin also exercised registration, login, report CRUD, financial and non-financial classification, analyst review, ownership isolation, input validation and database persistence.

Run the complete suite from `server/`:

```powershell
mvn clean verify
```

PostgreSQL must be running for the context and MockMvc tests. Local context tests currently use the configured database; use a dedicated test database rather than important application data. Keep analyst provisioning disabled during tests. Automated service tests use mocks and the security tests simulate roles; the current suite is not a complete end-to-end or penetration test suite.

For coursework evidence, capture the successful test summary, Swagger responses, and database queries without passwords, hashes, cookies, CSRF tokens or private data. Final submission also needs React-based CRUD and validation demonstrations, which remain outstanding.

## Development workflow and CI

Ngao follows GitHub Flow: feature branch → local verification → meaningful commits → push → pull request → CI checks → review → merge into `main`.

The backend workflow in `.github/workflows/backend-ci.yml` is configured to run on pushes to `main` and feature branches, and pull requests to `main`. It sets up Java 17 and Maven, starts an isolated PostgreSQL 18 service database, and runs `mvn clean verify` in `server/`. Its database credentials are disposable test fixtures, not production secrets.

Remote CI execution is not yet confirmed. The first run must pass before the current PR is merged. Frontend CI, required status checks/branch protection (subject to repository settings), dependency automation and CD remain planned.

## Roadmap and limitations

- [x] Static and Node.js prototype
- [x] Spring Boot foundation and PostgreSQL persistence
- [x] Authentication, authorization and report CRUD API
- [x] Analyst investigation workflow
- [x] Swagger UI and manual backend tests
- [x] 25 passing local automated tests
- [x] Backend CI configuration and environment template
- [ ] Confirm updated Swagger response documentation and remote CI
- [ ] Merge backend feature branch
- [ ] React integration, forms, dashboard updates and session/CSRF handling
- [ ] Tailwind CSS redesign, responsive and accessibility verification
- [ ] Frontend CI, end-to-end testing and final demonstration evidence
- [ ] Deployment, CD and project release

Future security and product improvements include rate limiting, credential detection, password recovery, email verification, analyst MFA, audit logging, versioned migrations, secure evidence attachments, notifications and threat intelligence. No AI-based or automated maliciousness determination is implemented. The application does not yet have a production-ready security or privacy posture.

## Disclaimer

Ngao is an educational project. It does not replace law enforcement, banks, telecommunications providers, incident-response teams or professional forensic investigations. People experiencing active compromise or financial loss should contact the relevant official authorities and service providers.

## Author

**Mitchelle Anduru** — Software Engineering, AUCA | Cybersecurity | Digital Inclusion

The project was developed incrementally to practise full-stack engineering, relational data modelling, secure software design, testing and collaborative development workflows.

## License and acknowledgement

Ngao is currently intended for academic and educational use. No new license is granted by this README; consult the repository's license terms, if any. The project emphasises understanding each component and documenting the decisions made throughout development.
