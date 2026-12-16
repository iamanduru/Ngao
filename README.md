# Ngao — Digital Scam Reporting & Investigation Platform

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-Backend-6DB33F?logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Java-17-orange)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/Automated_Tests-106_passed-success)
![Status](https://img.shields.io/badge/Status-Academic_Project-blue)

Ngao is a full-stack digital scam reporting and investigation platform designed to help individuals document suspected digital scams, phishing attempts and other suspicious online interactions, track their reports and receive preliminary assessments from authorised Safety Analysts.

The application demonstrates practical software engineering, relational database design, REST API development, secure authentication, role-based authorization, responsive interface design and automated testing.

Ngao was developed as an academic Software Engineering project at the Adventist University of Central Africa (AUCA).

> Ngao is an academic prototype, not an official cybercrime reporting service. Only fictional incident information should be used during testing and demonstrations.

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Project Objectives](#project-objectives)
- [Features](#features)
- [User Roles](#user-roles)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Database Design](#database-design)
- [Investigation Workflow](#investigation-workflow)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Security](#security)
- [Testing and Quality Assurance](#testing-and-quality-assurance)
- [Performance Optimization](#performance-optimization)
- [Development Workflow and CI](#development-workflow-and-ci)
- [Limitations and Future Improvements](#limitations-and-future-improvements)
- [Author](#author)

---

## Problem Statement

Digital scams and phishing attempts increasingly reach individuals through email, messaging applications, social media, websites and telephone calls.

Individuals who encounter suspicious digital activity may recognise warning signs but lack a structured mechanism for documenting incidents, recording their impacts and tracking subsequent assessments.

Reporting suspicious activity may also expose individuals to additional risks when they interact with malicious links, disclose sensitive credentials or provide unnecessary personal information.

Ngao explores how a structured digital reporting and investigation platform can support safer incident documentation, controlled access to reported information and consistent preliminary assessment workflows.

## Project Objectives

The objectives of Ngao are to:

- Provide a structured mechanism for reporting suspected digital scams.
- Support incident documentation even when no financial loss or confirmed harm has occurred.
- Enable users to manage and track their own reports.
- Establish a controlled investigation lifecycle for authorised analysts.
- Enforce authentication, authorization and report ownership on the backend.
- Implement persistent relational data storage using PostgreSQL.
- Demonstrate full-stack CRUD functionality.
- Apply software engineering principles through testing, documentation, version control and continuous integration.

## Features

### Public Website

- Responsive homepage.
- About Ngao page.
- Searchable Help and Safety Centre.
- Digital safety guidance.
- Frequently asked questions.
- Custom 404 page.
- Consistent navigation and visual identity.

### Authentication

- Reporter account registration.
- Reporter login.
- Separate Safety Analyst login.
- Password visibility controls.
- Client-side and server-side input validation.
- Session-based authentication.
- Role-aware navigation.
- Protected application routes.
- Secure session logout.

### Guided Incident Reporting

The reporting process is organised into four stages:

1. Incident information.
2. Incident details.
3. Incident impact.
4. Review and submission.

The reporting wizard supports:

- Step-level validation.
- Preservation of entered information between steps.
- Communication platform selection.
- Incident classification.
- Optional incident dates and suspicious URLs.
- Warning-sign identification.
- Conditional financial loss information.
- Final review before submission.
- Submission confirmation with a unique report reference.

### Reporter Workspace

- Personal reporting statistics.
- Searchable incident history.
- Status-based filtering.
- Expandable incident details.
- Report reference tracking.
- Editing through the reporting wizard.
- Deletion of eligible reports.
- Investigation status monitoring.
- Assessment outcome visibility.

### Analyst Investigation Workspace

- Investigation statistics.
- Searchable investigation queue.
- Status, category and assessment filters.
- Dedicated investigation detail views.
- Reported impact and warning-sign examination.
- Controlled investigation status transitions.
- Preliminary assessment recording.
- Reviewer and completion information.
- Conflict handling and refresh controls.
- Duplicate request prevention during investigation updates.

## User Roles

Ngao implements two distinct account roles.

| Capability | Reporter | Safety Analyst |
|---|---|---|
| Public registration | Yes | No |
| Login and logout | Yes | Yes |
| Submit an incident | Yes | No |
| View own reports | Yes | Not applicable |
| View an individual report | Own reports only | Yes |
| View all reports | No | Yes |
| Edit a submitted report | Own reports only | No |
| Delete a submitted report | Own reports only | No |
| Start an investigation | No | Yes |
| Resolve an investigation | No | Yes |
| View assessment outcomes | Own reports only | Yes |

Analyst accounts are provisioned through restricted backend configuration rather than public registration.

All access restrictions are enforced by the backend. Frontend role-aware navigation provides usability but is not the application's security boundary.

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | User interface development |
| JavaScript | Application logic |
| Vite 8 | Development server and production build |
| React Router | Client-side navigation |
| Tailwind CSS 4 | Responsive styling |
| React Hook Form | Form state management |
| Zod | Schema-based validation |
| Lucide React | Interface icons |
| Exo 2 | Primary application typography |
| Satisfy | Brand wordmark |
| Vitest | Automated frontend testing |
| React Testing Library | Component interaction testing |

### Backend

| Technology | Purpose |
|---|---|
| Java 17 | Backend programming language |
| Spring Boot 4.2.0 | Application framework |
| Spring MVC | REST API implementation |
| Spring Security | Authentication and authorization |
| BCrypt | Password hashing |
| Jakarta Bean Validation | Server-side input validation |
| Spring Data JPA | Persistence abstraction |
| Hibernate ORM | Object-relational mapping |
| PostgreSQL 18 | Relational database |
| Springdoc OpenAPI | API documentation |
| Swagger UI | Interactive API exploration |
| JUnit | Automated backend testing |
| Mockito | Service-layer testing |
| MockMvc | HTTP and security testing |
| Maven | Dependency management and packaging |

### Engineering Tools

- Git
- GitHub
- GitHub Actions
- ESLint
- npm
- PowerShell
- pgAdmin

## System Architecture

Ngao uses a layered client-server architecture.

```mermaid
flowchart TD
    U[Reporter or Safety Analyst] --> R[React Frontend]

    R --> A[API Service Layer]
    A -->|REST API / JSON / Sessions / CSRF| S[Spring Security]

    S --> C[REST Controllers]
    C --> D[Request DTOs and Validation]
    D --> V[Service Layer and Business Rules]

    V --> P[Spring Data JPA Repositories]
    P --> H[Hibernate ORM]
    H --> DB[(PostgreSQL)]

    V --> M[Response DTOs and Mappers]
    M --> R
```

### Frontend Architecture

The React application separates responsibilities into:

- Public pages.
- Authentication components.
- Shared layouts.
- Protected workspace pages.
- Reusable reporting components.
- Authentication context.
- API communication services.
- Validation schemas.
- Shared design tokens.
- Automated test suites.

The frontend uses React Hook Form and Zod to improve input validation and form usability.

Its API service handles communication with Spring Boot, including session cookies, CSRF tokens and structured error responses.

### Backend Architecture

The Spring Boot application uses a layered architecture.

| Layer | Responsibility |
|---|---|
| Controller | HTTP request and response handling |
| DTO | Public request and response contracts |
| Service | Business logic and authorization rules |
| Repository | Database access |
| Entity | Persistent data representation |
| Mapper | Conversion between entities and response DTOs |
| Security | Authentication and endpoint authorization |
| Exception | Consistent application error handling |
| Configuration | Application and framework configuration |

The backend remains responsible for validating requests, identifying authenticated users, enforcing ownership and controlling investigation transitions.

## Database Design

Ngao uses PostgreSQL to persist account information, incident reports and investigation outcomes.

### Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ SCAM_REPORTS : submits
    USERS o|--o{ SCAM_REPORTS : reviews
    SCAM_REPORTS ||--|{ SCAM_REPORT_IMPACTS : contains
    SCAM_REPORTS ||--o{ SCAM_REPORT_WARNING_SIGNS : contains
```

### Database Tables

| Table | Purpose |
|---|---|
| `users` | Reporter and analyst accounts |
| `scam_reports` | Incident records and investigation information |
| `scam_report_impacts` | Impact classifications associated with reports |
| `scam_report_warning_signs` | Warning signs associated with reports |

### User Accounts

User accounts contain:

- Unique account identifier.
- Account name.
- Email address.
- BCrypt password hash.
- Assigned role.
- Active account status.
- Account creation information.

Password hashes are excluded from public API responses.

### Incident Reports

Incident records contain:

- Unique report identifier.
- Reporter relationship.
- Incident title and description.
- Scam category.
- Communication platform.
- Optional sender or source.
- Optional suspicious URL.
- Optional incident date.
- Impact classifications.
- Financial loss information where applicable.
- Warning signs.
- Investigation status.
- Assessment outcome.
- Reviewer information.
- Creation, modification and review timestamps.

Report ownership is assigned using the authenticated account.

Impact classifications and warning signs are persisted in separate collection tables.

### Persistence

Accounts, reports and investigation outcomes remain available across application restarts.

The current academic implementation uses Hibernate automatic schema management. Versioned database migrations are outside the scope of this submission.

## Investigation Workflow

Ngao separates investigation status from assessment outcome.

### Investigation Status

```mermaid
stateDiagram-v2
    [*] --> SUBMITTED: Reporter submits report

    SUBMITTED --> SUBMITTED: Reporter edits report
    SUBMITTED --> [*]: Reporter deletes report

    SUBMITTED --> UNDER_REVIEW: Analyst starts review

    UNDER_REVIEW --> RESOLVED: Analyst records assessment

    RESOLVED --> [*]
```

| Status | Description |
|---|---|
| `SUBMITTED` | Report has been recorded and awaits review |
| `UNDER_REVIEW` | A Safety Analyst has started reviewing the incident |
| `RESOLVED` | A preliminary assessment has been recorded |
| `WITHDRAWN` | Reserved status defined in the model; withdrawal workflow is not implemented |

A reporter may edit or delete their own report only while its status is `SUBMITTED`.

Once the analyst starts reviewing the report, reporter modification and deletion are restricted.

### Assessment Outcomes

| Outcome | Description |
|---|---|
| `NOT_ASSESSED` | No completed assessment has been recorded |
| `SUSPICIOUS` | Available reported information indicates suspicious activity |
| `NOT_SUSPICIOUS` | Available reported information does not indicate suspicious activity |
| `INCONCLUSIVE` | Available information is insufficient for a reliable assessment |

An assessment is preliminary and does not constitute proof of fraud or criminal activity.

### Incident Classifications

Ngao supports multiple incident categories, communication platforms, impacts and warning signs.

Examples include:

- Phishing.
- Fake job offers.
- Impersonation.
- Payment scams.
- Investment scams.
- Fake online stores.
- Account takeover attempts.
- Credential exposure.
- Financial loss.
- Identity data exposure.
- Suspicious links.
- Requests for credentials or payments.
- Pressure to act.

Financial loss is not required to submit an incident.

## Project Structure

```text
Ngao/
├── .github/
│   └── workflows/
│       ├── backend-ci.yml
│       └── frontend-ci.yml
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   ├── layout/
│   │   │   ├── reports/
│   │   │   └── ui/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── styles/
│   │   │   ├── globals.css
│   │   │   ├── tailwind.css
│   │   │   └── variables.css
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tests/
│   │   ├── components/
│   │   ├── integration/
│   │   └── unit/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── vitest.config.js
│
├── server/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/ngao/
│   │   │   │   ├── bootstrap/
│   │   │   │   ├── config/
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   ├── entity/
│   │   │   │   ├── enums/
│   │   │   │   ├── exception/
│   │   │   │   ├── mapper/
│   │   │   │   ├── repository/
│   │   │   │   ├── security/
│   │   │   │   ├── service/
│   │   │   │   └── NgaoApiApplication.java
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   │       └── java/com/ngao/
│   ├── .env.example
│   └── pom.xml
│
├── .gitignore
├── README.md
└── SECURITY.md
```

The earlier Node.js prototype is preserved in the Git repository history under the tag `v0.1-node-prototype`.

## Getting Started

### Prerequisites

Install the following:

- Git.
- Java Development Kit 17.
- Apache Maven.
- Node.js 24.
- npm.
- PostgreSQL 18.
- A modern web browser.

pgAdmin is optional but useful for database administration.

### 1. Clone the Repository

```powershell
git clone https://github.com/iamanduru/Ngao.git

cd Ngao

git switch main
```

### 2. Create the PostgreSQL Database

Ensure PostgreSQL is running.

Using pgAdmin Query Tool or psql, create the database:

```sql
CREATE DATABASE ngao_db;
```

Run this statement only if the database does not already exist.

The application creates the required tables through Hibernate when it starts.

### 3. Configure the Backend

From the repository root:

```powershell
cd server

if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
}
```

Open the private `.env` file and configure the local database credentials.

Example:

```dotenv
DB_URL=jdbc:postgresql://localhost:5432/ngao_db
DB_USERNAME=postgres
DB_PASSWORD=YOUR_LOCAL_DATABASE_PASSWORD

CLIENT_ORIGIN=http://localhost:5173

SESSION_COOKIE_SECURE=false

ngao.docs.enabled=false
```

Use the environment variable names provided in the repository's current `.env.example`.

Do not commit actual credentials.

Spring Boot reads this file as Java properties. Quotation marks should not be added merely as value delimiters.

### 4. Provision a Safety Analyst

Public registration creates Reporter accounts only.

An analyst account must be provisioned through the backend initializer.

Add the analyst provisioning settings to the private server `.env` file:

```dotenv
ANALYST_BOOTSTRAP_ENABLED=true
ANALYST_NAME=Ngao Safety Analyst
ANALYST_EMAIL=analyst@example.com
ANALYST_PASSWORD=YOUR_UNIQUE_ANALYST_PASSWORD
```

Use a unique password containing at least 15 characters and no more than 72 UTF-8 bytes.

Start the application:

```powershell
mvn spring-boot:run
```

Confirm that the analyst account has been provisioned successfully.

Stop the application and disable provisioning:

```dotenv
ANALYST_BOOTSTRAP_ENABLED=false
```

Remove the temporary analyst password from the environment file after provisioning.

The initializer does not overwrite existing accounts or provide password recovery.

### 5. Start the Backend

From the `server` directory:

```powershell
mvn spring-boot:run
```

The API is available at:

```text
http://localhost:8080/api
```

Keep this terminal running.

### 6. Configure the Frontend

Open a separate terminal from the repository root:

```powershell
cd client

if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
}
```

Configure the frontend API URL:

```dotenv
VITE_API_URL=http://localhost:8080/api
```

### 7. Install Frontend Dependencies

```powershell
npm ci
```

The committed package lockfile is used to reproduce the dependency installation.

### 8. Start the Frontend

```powershell
npm run dev
```

Open:

http://localhost:5173

The frontend and backend must both be running for full-stack functionality.

Use `localhost` consistently rather than mixing `localhost` and `127.0.0.1`, because browser origin and session cookie rules apply.

### Application Routes

| Route | Purpose |
|---|---|
| `/` | Homepage |
| `/about` | About Ngao |
| `/contact` | Help and Safety Centre |
| `/login` | Reporter login |
| `/register` | Reporter registration |
| `/report` | Protected incident reporting wizard |
| `/dashboard` | Protected Reporter workspace |
| `/analyst/login` | Safety Analyst login |
| `/analyst/dashboard` | Protected Analyst workspace |

### Build the Frontend

```powershell
npm run build
```

The production build is generated in `client/dist/`.

To preview it locally, stop the development server and run:

```powershell
npm run preview -- --host localhost --port 5173 --strictPort
```

Using port 5173 preserves compatibility with the default backend CORS configuration.

### Package the Backend

From `server/`:

```powershell
mvn clean package
```

The executable JAR is generated at:

```text
server/target/ngao-api-0.0.1-SNAPSHOT.jar
```

It can be started from the server directory:

```powershell
java -jar target/ngao-api-0.0.1-SNAPSHOT.jar
```

Running from the server directory ensures that the local environment configuration can be resolved.

Public hosting is not required to run or demonstrate Ngao.

## API Reference

The application communicates through a REST API using the `/api` prefix.

### Authentication Endpoints

| Method | Endpoint | Access | Success |
|---|---|---|---|
| GET | `/api/auth/csrf` | Public | 200 |
| POST | `/api/auth/register` | Public with CSRF | 201 |
| POST | `/api/auth/login` | Public with CSRF | 200 |
| GET | `/api/auth/me` | Authenticated | 200 |
| POST | `/api/auth/logout` | Session logout with CSRF | 200 |

Login uses form-encoded credentials. Registration uses JSON.

State-changing requests require a valid CSRF token.

### Report Endpoints

| Method | Endpoint | Access | Success |
|---|---|---|---|
| POST | `/api/reports` | Reporter | 201 |
| GET | `/api/reports/mine` | Reporter | 200 |
| GET | `/api/reports` | Analyst | 200 |
| GET | `/api/reports/{id}` | Owner or Analyst | 200 |
| PUT | `/api/reports/{id}` | Owner of submitted report | 200 |
| DELETE | `/api/reports/{id}` | Owner of submitted report | 204 |
| PATCH | `/api/reports/{id}/review` | Analyst | 200 |

Write operations require CSRF protection in addition to the relevant authentication and authorization rules.

### Example Report Request

```json
{
    "title": "Suspicious account verification email",
    "description": "I received an unexpected email requesting account verification through an unfamiliar website.",
    "category": "PHISHING",
    "platform": "EMAIL",
    "incidentDate": null,
    "senderOrSource": "Unknown sender",
    "suspiciousUrl": "https://verification.example/login",
    "impactTypes": [
        "NO_CONFIRMED_HARM"
    ],
    "amountLost": null,
    "currency": null,
    "paymentMethod": null,
    "warningSigns": [
        "SUSPICIOUS_LINK",
        "REQUESTED_CREDENTIALS"
    ]
}
```

Submit this fictional example through `POST /api/reports` using an authenticated Reporter session.

The backend returns a unique report identifier.

### Start an Investigation

```http
PATCH /api/reports/{id}/review
```

```json
{
    "status": "UNDER_REVIEW",
    "assessmentOutcome": "NOT_ASSESSED"
}
```

### Resolve an Investigation

```http
PATCH /api/reports/{id}/review
```

```json
{
    "status": "RESOLVED",
    "assessmentOutcome": "SUSPICIOUS"
}
```

The backend rejects unauthorized or invalid investigation transitions.

### API Error Handling

| HTTP Status | Meaning |
|---|---|
| 400 | Invalid input or malformed request |
| 401 | Authentication required or invalid credentials |
| 403 | Access denied or invalid CSRF token |
| 404 | Resource unavailable or ownership restriction |
| 409 | Duplicate account or business-rule conflict |
| 500 | Unexpected server error |

### Swagger Documentation

Swagger is disabled by default.

To enable it for local API exploration:

```powershell
mvn spring-boot:run "-Dspring-boot.run.arguments=--ngao.docs.enabled=true"
```

Swagger UI:

http://localhost:8080/swagger-ui.html

OpenAPI specification:

http://localhost:8080/v3/api-docs

To test authenticated endpoints:

1. Retrieve a CSRF token through `/api/auth/csrf`.
2. Configure the token in Swagger's authorization dialog.
3. Register or sign in using an appropriate account.
4. Obtain a fresh CSRF token after authentication.
5. Confirm the session using `/api/auth/me`.
6. Execute the relevant report operations.
7. Use the actual logout endpoint before switching accounts.

The CSRF token is not a replacement for authentication.

## Security

Ngao implements security controls appropriate to its academic scope.

### Implemented Controls

- BCrypt password hashing with work factor 12.
- Server-managed session authentication.
- HttpOnly session cookies.
- Session identifier rotation during authentication.
- Session invalidation during logout.
- Cross-Site Request Forgery protection.
- Restricted Cross-Origin Resource Sharing.
- Role-based endpoint authorization.
- Server-side report ownership enforcement.
- Server-side input validation.
- Restricted analyst account provisioning.
- Investigation lifecycle restrictions.
- Database concurrency controls for report modification.
- Generic authentication error responses.
- Environment-based configuration.
- Non-clickable display of suspicious URLs.
- Frontend warnings against sharing sensitive credentials.

The frontend is not relied upon as the primary authorization boundary.

See [SECURITY.md](SECURITY.md) for detailed security controls, limitations and responsible testing guidance.

## Testing and Quality Assurance

Ngao combines automated frontend tests, backend tests and manual full-stack verification during development.

### Frontend Testing

| Test Suite | Tests |
|---|---:|
| ReportForm component | 12 |
| ProtectedRoute component | 7 |
| StatusBadge component | 5 |
| API integration utilities | 8 |
| Authentication schemas | 19 |
| Report schemas | 25 |
| Date formatting utilities | 5 |
| **Total** | **81** |

The frontend tests cover:

- Form validation.
- Guided navigation.
- Preservation of entered information.
- Conditional financial fields.
- Report payload generation.
- Report editing.
- Protected routes.
- API and CSRF handling.
- Status presentation.

Run from `client/`:

```powershell
npm test
```

Run additional quality checks:

```powershell
npm run lint

npm run build

npm audit
```

### Backend Testing

| Test Class | Tests |
|---|---:|
| CreateScamReportRequestTest | 6 |
| RegisterRequestTest | 6 |
| ScamReportServiceTest | 4 |
| ApiSecurityTest | 8 |
| NgaoApiApplicationTests | 1 |
| **Total** | **25** |

The backend tests cover:

- Request validation.
- Registration constraints.
- Business rules.
- Report ownership.
- Spring Security authorization.
- CSRF enforcement.
- Application initialization.
- Database connectivity.

Run from `server/`:

```powershell
mvn clean verify
```

PostgreSQL must be available for application-context and HTTP security tests.

Keep analyst provisioning disabled during testing.

Use a dedicated test database where possible rather than pointing tests at important application data.

### Verified Development Results

| Quality Indicator | Recorded Result |
|---|---|
| Frontend automated tests | 81 passed |
| Backend automated tests | 25 passed |
| Combined automated tests | 106 passed |
| Frontend production build | Successful |
| Maven packaging | Successful |
| ESLint | Passed |
| Clean npm installation | Successful |
| npm dependency audit | 0 reported vulnerabilities |

These results were recorded during development on 16 December 2026.

The automated suites do not constitute comprehensive end-to-end testing, penetration testing or an independent security audit.

## Performance Optimization

Ngao implements route-based code splitting using React.lazy and Suspense.

Public pages, authentication interfaces and protected workspaces are loaded on demand.

The homepage remains part of the eagerly loaded application.

### Recorded Bundle Improvements

| Metric | Before | After | Reduction |
|---|---:|---:|---:|
| Main JavaScript bundle | 580.49 kB | 312.52 kB | 46.2% |
| Gzipped main JavaScript bundle | 169.23 kB | 97.83 kB | 42.2% |
| CSS bundle | 62.70 kB | 44.81 kB | 28.5% |

These figures compare recorded build outputs at different development milestones. They describe bundle sizes, not measured page-loading times or total network transfers.

Additional improvements include:

- Centralized design tokens.
- Tailwind-based styling.
- Removal of individual legacy page stylesheets.
- Removal of unused components.
- Consolidated accessibility and reduced-motion rules.
- Reusable layout and reporting components.

## Development Workflow and CI

Ngao follows GitHub Flow.

```mermaid
flowchart LR
    A[Main Branch] --> B[Feature Branch]
    B --> C[Development]
    C --> D[Local Testing]
    D --> E[Commit and Push]
    E --> F[Pull Request]
    F --> G[Continuous Integration]
    G --> H[Review and Merge]
    H --> A
```

### Continuous Integration

GitHub Actions workflows are configured for frontend and backend verification.

Frontend CI includes:

- Node.js environment setup.
- Reproducible dependency installation.
- ESLint.
- Automated frontend tests.
- Dependency vulnerability auditing.
- Production build verification.

Backend CI includes:

- Java 17 and Maven setup.
- Isolated PostgreSQL test service.
- Automated backend testing.
- Maven build verification.

The application is developed and demonstrated locally. Continuous deployment and public hosting are outside the current academic scope.

### Development Milestones

- [x] Static web prototype.
- [x] Node.js prototype.
- [x] Spring Boot backend implementation.
- [x] PostgreSQL persistence.
- [x] REST API and full-stack CRUD.
- [x] Authentication and authorization.
- [x] React and Spring Boot integration.
- [x] Tailwind CSS redesign.
- [x] Guided incident reporting.
- [x] Reporter workspace.
- [x] Analyst investigation workspace.
- [x] Automated frontend and backend testing.
- [x] Route-based performance optimization.
- [x] GitHub Actions CI configuration.
- [x] Frontend dependency remediation.

## Limitations and Future Improvements

Ngao is intentionally scoped as an academic software engineering project.

The application currently does not provide:

- Official cybercrime reporting integration.
- Automated forensic analysis.
- Automated threat intelligence or URL reputation checks.
- Evidence attachment uploads.
- Multi-factor authentication.
- Automated password recovery.
- Email verification.
- Comprehensive server-side credential detection.
- Authentication rate limiting.
- Persistent security audit trails.
- Public production hosting.

Potential future improvements include:

- Secure evidence handling.
- Enhanced investigation accountability.
- Privacy and data retention policies.
- Versioned database migrations.
- Expanded automated dashboard and end-to-end testing.
- Production infrastructure and deployment security.

These improvements are not prerequisites for the current academic demonstration.

## Disclaimer

Ngao is an educational software engineering and cybersecurity project.

The platform does not replace law enforcement, financial institutions, telecommunications providers, incident-response teams or professional digital forensic investigations.

Assessments recorded by Safety Analysts are preliminary and do not constitute official findings of fraud or criminal activity.

Only fictional information should be used during development, testing and academic demonstrations.

## Author

**Mitchelle Anduru**

Software Engineering  
Adventist University of Central Africa (AUCA)

Interests: Software Engineering, Cybersecurity, Digital Forensics and Technology Governance.

GitHub: https://github.com/iamanduru

## License

Ngao is developed for academic and educational purposes.

No additional license rights are granted by this README. Refer to any license terms provided in the repository.