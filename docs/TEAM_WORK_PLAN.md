# Capstone Project: Team work plan

Follow the capstone requirements in the [README](../README.md). Extend the inherited Spring Boot banking app with a React frontend, S3 frontend hosting, a Docker backend on EC2, and Jenkins deployment for both applications.

David, Juan, and Stephen each own a banking feature through the frontend, controller, service, repository/database, tests, and deployed application. Everyone also implements and reviews part of the cloud deployment.

Checked items identify inherited backend functionality or completed capstone tasks. Unchecked items describe capstone implementation, team learning, browser integration, or deployment verification still to do. Historical test results are described in the [API guide](API.md). Source inspection for this plan does not establish a fresh test run or a working capstone deployment.

## Code layout

- Put Spring Boot controllers, services, repositories, DTOs, resources, and tests in `code/backend/`, which contains `pom.xml` and `src/`.
- Put the React application in `code/frontend/`.
- Keep shared documentation and Postman collections in `docs/`.
- Run Maven and the backend from `code/backend/`; copy `code/backend/.env.example` to `code/backend/.env` for local settings.

## David

Own customer and employee registration, browser sign-in, authenticated user identity, and shared access handling. Coordinate the employee-registration entry point with Stephen's admin dashboard.

### Already implemented in the inherited backend

- [x] Public `POST /api/v1/customers` registration with input validation, username normalization, password hashing, and duplicate handling.
- [x] Safe user DTOs excluding passwords, hashes, and entity relationships.
- [x] Public registration assigns CUSTOMER and protected requests authenticate through the existing HTTP Basic implementation.
- [x] ADMIN-only `POST /api/v1/employees` registration with fixed EMPLOYEE assignment and safe user responses.
- [x] User JPA persistence, unique usernames, role constraints, and opt-in ADMIN bootstrap support.

### Frontend

- [x] Set up the React project in `code/frontend/` and install shadcn/ui and the other frontend dependencies.
- [x] Set up React Router in `App.tsx`, with a public `/register` route and a fallback for unknown URLs.
- [x] Build the customer registration form with username, password, first name, last name, and email matching `CreateUserRequest`.
- [ ] Build the admin-only employee registration screen using shared registration fields and validation. Give Stephen its route/component so the admin dashboard can link to it.
- [ ] Show validation errors, duplicate-username messages, failed-request feedback, and loading/submission state.
- [ ] Build sign-in/sign-out behavior for CUSTOMER, EMPLOYEE, and ADMIN. Clear authenticated frontend state on sign-out.
- [ ] Implement shared authentication state and role-aware navigation to each dashboard.
- [ ] Implement the shared authenticated API helper with Juan and Stephen, attaching the existing Basic authorization header to protected requests.
- [ ] Keep credentials out of URLs, logs, and persistent browser storage. Use HTTPS for deployed authenticated requests.
- [ ] Add route guards and unauthorized-access feedback and verify permissions through direct API requests as well as navigation.
- [ ] Verify that public registration always creates a CUSTOMER, including when a request supplies an extra role field.

### Backend and database

- [x] Connect the registration screen to `POST /api/v1/customers` and show success, validation, and duplicate-username feedback.
- [ ] Verify browser registration against the running backend and capstone schema.
- [ ] Connect employee registration to the existing `POST /api/v1/employees` endpoint. Verify fixed EMPLOYEE assignment, duplicate/validation errors, safe responses, and rejection of CUSTOMER/EMPLOYEE callers.
- [ ] Provision capstone EMPLOYEE/ADMIN demo users through protected registration/bootstrap paths and verify bootstrap is disabled for normal deployed startup. Share the demo roles and setup procedure with Stephen.
- [ ] Add an authenticated current-user endpoint, proposed as `GET /api/v1/me`, returning the caller's safe user DTO and role. Agree on the contract before the other dashboards integrate it.
- [ ] Use that endpoint to validate browser sign-in for all three roles. The inherited API verifies HTTP Basic credentials on each request and currently has no login endpoint or session.
- [ ] Make the new current-user endpoint follow the existing safe DTO and authentication/error patterns and verify those responses through the browser.
- [ ] Trace a registration request through `UserController`, `UserService`, `AuthService`, and `UserRepository` with the team so everyone understands the inherited implementation before integrating it.
- [ ] Verify registration and authenticated identity against the isolated capstone PostgreSQL database/schema, including persistence after restart.
- [ ] Configure agreed frontend origins and preflight handling and verify allowed/rejected origins and deployed authenticated requests.
- [ ] Extend the existing API guide with the new current-user endpoint, browser authentication behavior, and capstone configuration.

### Tests and integration

- [ ] Add frontend checks for registration, invalid input, duplicate usernames, invalid sign-in, role routing, and sign-out.
- [ ] Test employee registration from the admin dashboard through persistence in the capstone schema, including denied access for customers and employees.
- [ ] Test the current-user endpoint with CUSTOMER, EMPLOYEE, ADMIN, missing credentials, and incorrect credentials.
- [ ] Run the existing safe-response and public-role-assignment regression checks alongside the new browser/current-user tests.
- [ ] Run the browser registration/sign-in flow against the actual backend and capstone database.
- [ ] Review Juan's use of authenticated ownership and Stephen's staff permission checks.

### Docker and EC2 contribution

- [ ] Drive Docker implementation with Juan using the actual Maven artifact name, `project_1`, and a compatible Java runtime.
- [ ] Configure container binding through `SERVER_ADDRESS`, supply private database settings at runtime, and verify startup/JPA schema validation.
- [ ] Prepare EC2 container startup, restart behavior, logs, HTTPS/API reachability, and RDS connectivity with Juan.
- [ ] Give Stephen tested backend build, deployment, verification, and recovery commands for Jenkins.
- [ ] Review and run Stephen's Jenkins pipeline from a clean checkout, including failure reporting.

## Juan

Own customer account applications and reusable customer/admin transaction components across the browser, banking API, persistence, and tests. Coordinate their placement in Stephen's admin dashboard and shared account-controller/service/repository changes.

### Already implemented in the inherited backend

- [x] Personal/joint applications, owned-account listing, details and owner lookup, deposits, withdrawals, and transfers.
- [x] Ownership, approved-account, amount/precision, overdraft, balance-limit, and closed-account checks.
- [x] Account and joint-owner JPA persistence with service transaction boundaries, refreshes, and ordered row locks.
- [x] Existing transaction, rollback, joint-ownership, and concurrency test implementations.

### Frontend

- [ ] Build the customer dashboard showing owned accounts, balances, and PENDING, APPROVED, DENIED, and CLOSED statuses.
- [ ] Build personal-account and joint-account application forms, including the joint owner's username.
- [ ] Display owners through the owner lookup route. The account DTO's `userId` identifies the original applicant rather than every joint owner.
- [ ] Build reusable deposit, withdrawal, and transfer components for customer and admin screens, with account selection, positive amounts, and two-decimal validation.
- [ ] Integrate the components into the customer dashboard and provide Stephen the component inputs/callbacks for the admin dashboard. Support customer-owned account selection and admin all-account selection using backend-authorized results.
- [ ] Show transaction success/errors and refresh balances/statuses after successful operations.
- [ ] Handle transfer's empty response body without attempting to parse it as account JSON.
- [ ] Prevent duplicate submissions while requests are pending. For an uncertain money-operation response, refresh account details before offering a retry.
- [ ] Explain unavailable operations for pending, denied, and closed accounts.
- [ ] Add loading, empty-account, and API-failure states and verify the customer screens at desktop and mobile widths.

### Backend and database

- [ ] Connect customer application/account screens and shared customer/admin transaction components to the existing API routes and verify their results in the capstone schema.
- [ ] Preserve documented query parameters for `amount`, `toAccountId`, and `jointOwnerUsername` unless the team agrees on an API change.
- [ ] Trace an application and transfer through `BankingController`, `BankingService`, `AccountResponse`, and account persistence with the team before connecting their screens.
- [ ] Run the new joint-account browser workflow with both owners against `bank_accounts` and `bank_account_owners` in the capstone schema.
- [ ] Exercise the existing account/amount/ownership restrictions through the new customer forms and display their backend errors correctly.
- [ ] Connect admin transaction components to the existing all-account API behavior. Verify ADMIN access independently of ownership while preserving status, amount, precision, overdraft, and balance-limit checks.
- [ ] Preserve transaction boundaries, account refreshes, and consistent row-lock order. Verify a failed transfer leaves both balances consistent.
- [ ] Prepare customer/joint-account demo fixtures in the isolated capstone schema and document rehearsal/reset steps.
- [ ] Fix any customer API gaps discovered during browser integration, with Stephen reviewing overlapping account files. Document each actual contract change in the API guide.

### Tests and integration

- [ ] Test application forms, joint-owner validation, status display, deposits, withdrawals, and transfers through the frontend.
- [ ] Test the shared transaction components in both customer and admin contexts, including EMPLOYEE rejection and attempts to use the UI outside the caller's permissions.
- [ ] Verify invalid amounts, insufficient funds, unauthorized account access, pending-account transactions, and closed-account transfers through the API.
- [ ] Run existing transaction, rollback, joint-ownership, and concurrency tests when changing banking/persistence logic.
- [ ] Verify that employee approval through Stephen's screen makes the account usable after customer refresh.
- [ ] Verify the customer workflow against the deployed API and persistence after a container restart.
- [ ] Review David's registration and current-user integration from the customer dashboard.

### S3 and deployment contribution

- [ ] Drive the production frontend build and S3 deployment with Stephen. Agree on directory, package manager, build command, and output directory first.
- [ ] Configure local/production API base URLs and verify the correct URL in the deployed frontend.
- [ ] Configure HTTPS frontend delivery and SPA route handling as needed for the selected hosting setup. Verify nested-route links and browser refresh.
- [ ] Verify that frontend output contains no database credentials, AWS keys, private environment files, or bootstrap secrets.
- [ ] Give Stephen tested frontend build, upload, verification, and recovery commands for Jenkins.
- [ ] Partner with David on Docker/EC2, including building/running the image and verifying a customer transaction after deployment.

## Stephen

Own employee/admin account views, application decisions, account editing/closure, and Jenkins. Coordinate shared account changes and transaction components with Juan and the employee-registration entry point with David.

### Already implemented in the inherited backend

- [x] Staff customer list/details, customer-account lookup, pending applications, and approval/denial endpoints.
- [x] ADMIN all-account reads and zero-balance closure with role checks. David owns employee-registration integration and Juan owns shared admin transaction integration.
- [x] Retained CLOSED status and ownership history with transactional `close_bank_account` procedure integration and migration scripts.
- [x] Existing staff/admin, closure, migration, and PostgreSQL procedure test implementations.

### Frontend

- [ ] Build the employee dashboard with pending applications, customer lookup, personal information, and customer accounts/balances.
- [ ] Build approval/denial controls with confirmation and updated status after completion.
- [ ] Build admin account-list/details screens with owner information and integrate Juan's shared transaction components. Pass the selected account and refresh the dashboard through the agreed callbacks.
- [ ] Add the admin dashboard entry point for David's employee-registration screen and verify the handoff in the combined admin workflow.
- [ ] Build zero-balance closure with confirmation, validation feedback, and retained CLOSED status/history in account views.
- [ ] Handle authentication failures, forbidden actions, empty application queues, missing records, stale results, and backend errors.
- [ ] Show actions according to the authenticated role and verify restrictions through direct API requests.
- [ ] Review the inherited account-editing requirement against the available API. Agree on editable fields and implement required controller/service/DTO support before exposing the edit form.

### Backend and database

- [ ] Connect staff customer list/details, account lookup, application review, and closure screens to their existing endpoints. Use David's registration integration and Juan's transaction integration from the admin dashboard.
- [ ] Exercise existing EMPLOYEE/ADMIN permissions through the new staff screens and show their allowed/forbidden responses correctly.
- [ ] Install the existing CLOSED constraint/migration and `close_bank_account` procedure in the capstone schema and verify the deployed application can invoke it.
- [ ] Run the new browser closure flow against the capstone schema and verify retained history, nonzero-balance rejection, and later transaction/reopening rejection.
- [ ] Preserve procedure transaction participation, locking, and account refresh behavior.
- [ ] Implement any account-edit gap confirmed against the inherited requirement and any staff API gap discovered during frontend integration. Coordinate with Juan and document actual contract changes.

### Tests and integration

- [ ] Add frontend checks for customer lookup, application review, account editing if required, closure, and dashboard links to the shared registration/transaction features.
- [ ] Test CUSTOMER access to staff views/review routes and EMPLOYEE attempts to edit or close accounts. Review David's employee-registration and Juan's admin-transaction permission tests during integration.
- [ ] Verify stale application decisions, repeat decisions, nonzero-balance closure, and closed-account transaction failures through the API.
- [ ] Run existing staff/admin, closure, migration, and real PostgreSQL procedure tests when changing those areas.
- [ ] Complete the application-to-approval-to-transaction flow with Juan and verify each dashboard reflects the same persisted data.
- [ ] Review David's container/EC2 startup, runtime configuration, connectivity, and logs.

### Jenkins and deployment contribution

- [ ] Drive Jenkins implementation with David and Juan using their verified build and deployment commands.
- [ ] Add checkout, backend build/tests, frontend build/tests, and build-artifact stages. Stop deployment when required checks fail.
- [ ] Build/deploy the verified Docker backend to EC2 and the corresponding frontend build to S3.
- [ ] Configure AWS access through agreed EC2 roles and managed Jenkins credentials and keep secrets out of pipeline source/logs.
- [ ] Add post-deployment API/frontend checks, clear failure reporting, and version information to restore the previous working deployment.
- [ ] Demonstrate a successful pipeline deploying a change and a failing test preventing deployment.
- [ ] Partner with Juan on S3 delivery, production API configuration, HTTPS, and nested-route refresh.

## Together

- [ ] Review the React project layout and have everyone run the frontend and inherited backend locally.
- [ ] Walk through controllers, services, repositories, DTOs, authentication, SQL scripts, and tests together.
- [ ] Confirm minimum screens and shared API contracts, including current-user identity, query parameters, roles, ownership, and Problem Details errors.
- [ ] Agree on routing, reusable form/table components, loading/error feedback, API configuration, and frontend test tooling.
- [ ] Initialize an isolated capstone database/schema and install tables, constraints, required migrations, and the procedure before backend startup.
- [ ] Have each teammate trace a browser operation through controller/service/repository and verify its PostgreSQL result.
- [ ] Coordinate one editor at a time for overlapping shared files, including `BankingController`, `BankingService`, `BankAccountRepository`, frontend authentication/routing/API helpers, and Jenkins configuration.
- [ ] Review each feature with another teammate and integrate small working changes regularly.
- [ ] Run backend verification with real PostgreSQL tests enabled and maintain the inherited service coverage target of at least 80%.
- [ ] Run frontend tests, combined Postman checks, and browser workflows for all three roles against the deployed application.
- [ ] Verify money, ownership, application status, and CLOSED history after a backend restart.
- [ ] Have everyone build/run Docker, explain the S3/EC2/RDS request path, and run or inspect Jenkins deployment.
- [ ] Document working local setup, production URLs, configuration placeholders, deployment/recovery commands, and test evidence.
- [ ] Rehearse the required 10-minute running-application demonstration and 5-minute Q&A.

## Next steps

1. Together, run the backend baseline and confirm the capstone schema and shared API contract.
2. David implements registration/sign-in/current-user integration. Juan builds customer account application/listing. Stephen builds pending applications and approval/denial.
3. Integrate one complete flow early: register, sign in, apply, approve as an employee, then deposit and view the updated customer balance.
4. David completes employee registration and its permissions/persistence checks. Juan completes joint ownership and shared customer/admin transaction components. Stephen completes staff/admin account views, required account editing, and closure. Integrate the shared components and dashboard entry points with feature-specific code/frontend/API/persistence checks.
5. Rotate through Docker/EC2, S3, and Jenkins using the table below and verify each person's feature in the deployed application.
6. Run the combined regression flow and rehearse roughly three minutes per person with one minute of buffer. Each person demonstrates their feature and explains its frontend, backend, persistence, tests, and cloud integration.

## Full-stack structure

| Layer | Responsibility for each feature owner |
| --- | --- |
| Frontend | Screens, state, validation, API requests, and user-visible feedback. |
| Controller | HTTP routes, input validation, caller identity, and DTO/error responses. |
| Service | Banking rules, permissions, ownership, and transaction boundaries. |
| Repository/database | JPA mappings, queries, constraints, migrations, and persisted results. |
| Tests | Frontend behavior, API permissions, and actual PostgreSQL results. |
| Deployment | Local configuration, Docker behavior, and cloud pipeline verification. |

## Shared cloud work

| Task | Driver | Partner | Reviewer |
| --- | --- | --- | --- |
| Backend Docker image and EC2 deployment | David | Juan | Stephen |
| Frontend production build and S3 deployment | Juan | Stephen | David |
| Jenkins build, test, and deployment pipeline | Stephen | David | Juan |

The driver coordinates the task, the partner implements part of it, and the reviewer independently runs or verifies it. Every teammate verifies their own banking feature after deployment.
