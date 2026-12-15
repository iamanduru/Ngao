# Security Policy — Ngao

## Scope and security objectives

Ngao is an educational digital scam reporting and investigation platform. This policy describes the current Spring Boot backend milestone, not the security posture of the earlier Node.js prototype or a production service.

The system aims to protect account credentials, separate reporter and analyst privileges, prevent cross-user access, validate untrusted inputs, preserve report-state rules and avoid accidental exposure of sensitive incident information. Only fictional data should be used for development, testing and demonstrations.

## Security architecture and trust boundaries

The frontend is responsible for navigation, usability and client-side validation. The Spring Security filter chain, REST controllers, service layer and persistence constraints form the backend security boundary. Hiding privileged buttons or protecting React routes does not establish authorization.

```mermaid
flowchart TD
    A[Untrusted browser request] --> B[Spring Security: session, CSRF, roles]
    B --> C[Controller: request validation]
    C --> D[Service: identity, ownership, state rules]
    D --> E[(PostgreSQL)]
```

The existing React prototype still needs migration to the new API. Its validation, role-aware navigation and safe rendering controls must be verified again before integrated security claims are made.

## Authentication and account management

- Public registration creates Reporter accounts. Privileged Safety Analyst accounts are provisioned through explicit server configuration; the initializer is disabled by default.
- BCrypt with work factor 12 hashes passwords before storage. Registration requires 15–72 characters and a maximum of 72 UTF-8 bytes. API account responses do not expose passwords or password hashes.
- Login uses form-encoded email and password fields and returns a generic invalid-credentials message on authentication failure. This reduces information disclosed by login errors; it is not a complete account-enumeration defence.
- Analyst provisioning does not overwrite existing accounts. Remove temporary provisioning credentials after initial setup. There is no public password recovery or analyst management interface yet.

## Session management and CSRF

Ngao uses Spring Security and server-managed HTTP sessions. The session cookie is named `NGAO_SESSION` and configured with HttpOnly, SameSite=Lax, path `/` and a 30-minute inactivity timeout. The Secure attribute is configurable and disabled for local HTTP. Enable it with HTTPS in deployment. Authentication changes the session identifier to reduce session fixation risk, and logout invalidates the current session.

State-changing requests require CSRF protection, including login, registration, logout and report writes. Clients obtain a token through `GET /api/auth/csrf` and send it in the `X-CSRF-TOKEN` header. Obtain a fresh token after login or logout because Spring Security clears the previous token. The CSRF token is not a login credential and cannot replace the session cookie.

Swagger uses manual CSRF authorization and the same-origin browser session. Clearing Swagger's Authorize dialog does not itself invalidate the server session. Do not disable CSRF to simplify testing.

The current development session store is not intended for resilient multi-instance production deployment. Session revocation and account management beyond the current logout mechanism remain future work.

## Authorization and object-level access

| Operation | Reporter | Safety Analyst |
|---|---|---|
| Create report | Allowed | Denied |
| Retrieve own reports | Allowed | Reporter endpoint denied |
| Retrieve individual report | Own only | Allowed |
| Retrieve all reports | Denied | Allowed |
| Edit/delete submitted report | Own only | Denied |
| Edit/delete report once review begins | Denied | Denied |
| Review and resolve report | Denied | Allowed |

Role restrictions are enforced at the HTTP filter and service layers. Report ownership comes from the authenticated account retrieved by the backend, not from a reporter ID in a request body. Cross-user report access is rejected as not found (`404`), limiting unnecessary disclosure of record existence. Review transitions are constrained, and reports cannot be modified or removed by their reporter after review starts. A state conflict returns `409`.

The public registration DTO does not accept an analyst role, and account creation assigns `REPORTER` server-side. Explicit malicious-role injection and identity-field injection regression tests should be added in a future hardening pass.

## Input validation and handling suspicious content

Jakarta Bean Validation enforces field constraints independently of frontend checks. Report validation includes required fields, title and description lengths, incident date constraints, allowed classifications, coherent impact selection and financial details. A valid suspicious URL must use HTTP or HTTPS, have a host and contain no embedded user information. Unsafe protocols such as `javascript:` are rejected. URL validation does not establish that the destination is safe, and the backend does not fetch or scan submitted URLs.

Users must not submit real passwords, PINs, OTPs, security codes, payment credentials or personal financial data. The earlier Express prototype had credential-pattern detection; equivalent backend detection has not yet been implemented in Spring Boot. The current system must not be represented as a data-loss-prevention solution.

The frontend redesign should keep suspicious URLs as inert text rather than automatically linking them. Treat all incident text as untrusted, avoid unsafe HTML rendering and retest the behaviour on the integrated interface. Evidence uploads are not supported in the current API.

## Network, response and configuration security

CORS is configured for the specified frontend origin (`CLIENT_ORIGIN`), permits session credentials and includes the CSRF request header. Use an explicit trusted origin. CORS is not a substitute for authentication, authorization or CSRF checks.

Observed Spring Security response headers include `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY` and cache-control restrictions. The previous Helmet-specific header configuration is not a claim about the current application. A production content security policy, HTTPS/HSTS and other deployment-specific headers require separate verification.

Errors distinguish invalid data (`400`), unauthenticated requests (`401`), denied access or invalid CSRF (`403`), unavailable records (`404`), state conflicts (`409`) and unexpected errors (`500`). API error handling is designed to avoid returning internal stack traces. General rate limiting, authentication throttling and a dedicated JSON request-size cap have not yet been established in this backend.

### Secrets and database configuration

- Keep real credentials in private, ignored environment configuration. `server/.env.example` contains placeholders only.
- Never commit database passwords, analyst passwords, password hashes, session cookies, API tokens or real incident evidence.
- Swagger's generated cURL output can reveal passwords and CSRF tokens even if form fields appear masked. Redact it before sharing screenshots or logs. Rotate any credentials that were exposed.
- The current CI database credentials are disposable test fixtures. Never reuse them for application or production databases.
- PostgreSQL is persistent, but current development configuration may use an administrative database account and Hibernate schema updates. Use least-privilege accounts, versioned migrations, backups and suitable access controls before production.
- CI is configured with an isolated PostgreSQL database. Local context tests currently use the configured database; a dedicated local test database is recommended. Never point tests at production data.
- Swagger is disabled by default and enabled explicitly for local demonstrations. Do not expose interactive documentation in a production environment without assessing its access requirements.

## Security testing and evidence

The complete local backend suite passed on 15 December 2026 (25 tests, no failures or errors). This includes 12 DTO validation tests, four mocked service tests, eight MockMvc API security tests and one application context test. The following table distinguishes automated results from manually exercised functionality and pending verification.

| Scenario | Expected | Evidence at this milestone |
|---|---|---|
| Public CSRF endpoint | 200 with token | Automated pass; manual pass |
| Unauthenticated current-account request | 401 | Automated pass |
| Login without CSRF | 403 | Automated pass |
| Login with invalid CSRF | 403 | Automated pass |
| Write using stale post-login token | 403 | Manual pass |
| Valid reporter and analyst login | 200 | Manual pass |
| Invalid registration | 400 | Automated pass; short-password manual test |
| Reporter requests all reports | 403 | Automated pass |
| Reporter attempts analyst review | 403 | Automated pass |
| Analyst attempts to submit report | 403 | Automated pass |
| Reporter retrieves own records | Allowed | Service and manual pass |
| Second reporter accesses another user's report | 404 | Manual pass |
| Second reporter deletes another user's report | 404 | Service and manual pass |
| Reporter deletes resolved report | Conflict | Service test pass |
| Unsafe URL and inconsistent financial details | 400 | DTO and manual pass |
| Missing fields / invalid field lengths | 400 | DTO and manual pass |
| Valid report CRUD | Successful | Manual pass |
| Analyst starts and resolves investigation | Successful | Manual pass |
| Logout invalidates session | Session rejected afterwards | Implemented; dedicated verification pending |
| Invalid investigation transitions | Conflict | Implemented; dedicated verification pending |
| Credential-pattern detection / rate limiting | Reject unsafe input / abuse | Not implemented in current backend |

Automated service tests use simulated repositories; HTTP security tests use simulated roles and do not prove complete real-account authentication or end-to-end frontend operation. Current results are not an independent audit, penetration test or assurance of vulnerability-free software.

Run tests from `server/` with PostgreSQL available and provisioning disabled:

```powershell
mvn clean verify
```

GitHub Actions backend CI is configured but remote execution is not yet verified. Continuous deployment, automated vulnerability scanning and frontend integration testing are pending.

## Known limitations and production hardening

Before processing real incident data, the following require implementation or review:

| Area | Required improvement |
|---|---|
| Account security | Rate limiting, email verification, secure password recovery, privileged-account MFA and management |
| Incident privacy | Credential detection, data minimisation, retention and deletion rules, access policies |
| Investigation accountability | Audit logging, traceable review changes, appropriate evidence handling |
| Database and sessions | Least privilege, migration management, secure backups, resilient session storage |
| Network and deployment | HTTPS, secure cookies, production secrets management, appropriate response headers, monitoring |
| Application assurance | Dependency scanning, automated integration and end-to-end tests, independent security review |
| Future uploads | File validation, malware scanning, isolated storage and controlled retrieval before enabling attachments |

No automatic threat intelligence, URL reputation verdicts or forensic determination is provided. An analyst's assessment is preliminary and should not be used as an official accusation or finding.

## Responsible testing and vulnerability reporting

Perform security tests only against systems you own or have explicit permission to test, using fictional accounts and incident data. Do not publish sensitive test artefacts or exploit details in public issues.

Report suspected vulnerabilities privately to the repository maintainer. Include the affected component, a concise description, reproducible steps using dummy data and the observed impact. A dedicated security contact or private reporting channel should be established before a public production release. Do not send passwords, tokens, session cookies, actual victim data or password hashes.

## Disclaimer

Ngao is a development-stage academic and portfolio project. Its security controls and tests demonstrate secure engineering concepts but do not establish production readiness. It is not a substitute for law enforcement, financial institutions, official cybercrime reporting or professional digital forensic investigation.
