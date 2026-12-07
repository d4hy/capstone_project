# Capstone Project: Team work plan

Follow the capstone requirements in the [README](../README.md). Extend the inherited Spring Boot banking app with a React or Angular frontend, S3 frontend hosting, a Docker backend on EC2, and Jenkins deployment for both applications.

David, Juan, and Stephen each own a banking feature through the frontend, controller, service, repository/database, tests, and deployed application. Everyone also implements and reviews part of the cloud deployment.

Unchecked items are planned capstone work. Check an item after its implementation or review has been verified. The existing backend and historical Project 1 verification results are described in the [API guide](API.md). Each feature owner should review and extend that implementation as needed for browser integration.

## David

Own registration, browser sign-in, authenticated user identity, and shared access handling. Coordinate user/authentication changes with Stephen's staff features.

### Frontend

- [ ] Build the customer registration form with username, password, first name, last name, and email matching `CreateUserRequest`.
- [ ] Show validation errors, duplicate-username messages, failed-request feedback, and loading/submission state.
- [ ] Build sign-in/sign-out behavior for CUSTOMER, EMPLOYEE, and ADMIN. Clear authenticated frontend state on sign-out.
- [ ] Implement shared authentication state and role-aware navigation to each dashboard.
- [ ] Implement the shared authenticated API helper with Juan and Stephen, attaching the existing Basic authorization header to protected requests.
- [ ] Keep credentials out of URLs, logs, and persistent browser storage. Use HTTPS for deployed authenticated requests.
- [ ] Add route guards and unauthorized-access feedback and verify permissions through direct API requests as well as navigation.
- [ ] Verify that public registration always creates a CUSTOMER, including when a request supplies an extra role field.

### Backend and database

- [ ] Review and integrate `POST /api/v1/customers`, including validation, username normalization, password hashing, duplicate handling, and safe user DTOs.
- [ ] Add an authenticated current-user endpoint, proposed as `GET /api/v1/me`, returning the caller's safe user DTO and role. Agree on the contract before the other dashboards integrate it.
- [ ] Use that endpoint to validate browser sign-in for all three roles. The inherited API verifies HTTP Basic credentials on each request and currently has no login endpoint or session.
- [ ] Verify authentication failures and ensure successful responses exclude passwords, hashes, and entity relationships.
- [ ] Review `UserController`, `UserService`, `AuthService`, `BasicAuthentication`, `UserRepository`, user mappings, role constraints, and unique usernames.
- [ ] Verify registration and authenticated identity against the isolated capstone PostgreSQL database/schema, including persistence after restart.
- [ ] Configure agreed frontend origins and preflight handling and verify allowed/rejected origins and deployed authenticated requests.
- [ ] Document registration, current-user identity, authentication, and error contracts in the API guide.

### Tests and integration

- [ ] Add frontend checks for registration, invalid input, duplicate usernames, invalid sign-in, role routing, and sign-out.
- [ ] Test the current-user endpoint with CUSTOMER, EMPLOYEE, ADMIN, missing credentials, and incorrect credentials.
- [ ] Verify safe responses and prevention of public EMPLOYEE/ADMIN assignment.
- [ ] Run the browser registration/sign-in flow against the actual backend and capstone database.
- [ ] Review Juan's use of authenticated ownership and Stephen's staff permission checks.

### Docker and EC2 contribution

- [ ] Drive Docker implementation with Juan using the actual Maven artifact name, `project_1`, and a compatible Java runtime.
- [ ] Configure container binding through `SERVER_ADDRESS`, supply private database settings at runtime, and verify startup/JPA schema validation.
- [ ] Prepare EC2 container startup, restart behavior, logs, HTTPS/API reachability, and RDS connectivity with Juan.
- [ ] Give Stephen tested backend build, deployment, verification, and recovery commands for Jenkins.
- [ ] Review and run Stephen's Jenkins pipeline from a clean checkout, including failure reporting.

## Juan

Own customer account applications and transactions across the browser, banking API, persistence, and tests. Coordinate shared account-controller/service/repository changes with Stephen.

### Frontend

- [ ] Build the customer dashboard showing owned accounts, balances, and PENDING, APPROVED, DENIED, and CLOSED statuses.
- [ ] Build personal-account and joint-account application forms, including the joint owner's username.
- [ ] Display owners through the owner lookup route. The account DTO's `userId` identifies the original applicant rather than every joint owner.
- [ ] Build deposit, withdrawal, and transfer forms with account selection, positive amounts, and two-decimal validation.
- [ ] Show transaction success/errors and refresh balances/statuses after successful operations.
- [ ] Handle transfer's empty response body without attempting to parse it as account JSON.
- [ ] Prevent duplicate submissions while requests are pending. For an uncertain money-operation response, refresh account details before offering a retry.
- [ ] Explain unavailable operations for pending, denied, and closed accounts.
- [ ] Add loading, empty-account, and API-failure states and verify the customer screens at desktop and mobile widths.

### Backend and database

- [ ] Review and integrate existing application, joint-application, account-list/details, owner lookup, deposit, withdrawal, and transfer routes.
- [ ] Preserve documented query parameters for `amount`, `toAccountId`, and `jointOwnerUsername` unless the team agrees on an API change.
- [ ] Review `BankingController`, `BankingService`, `AccountResponse`, `BankAccountEntity`, and `BankAccountRepository`.
- [ ] Verify joint ownership in `bank_accounts` and `bank_account_owners`, including both owners reading and transacting on approved shared accounts.
- [ ] Verify approved-account and ownership checks, positive amounts, precision, overdraft prevention, balance limits, and closed-account rejection.
- [ ] Preserve transaction boundaries, account refreshes, and consistent row-lock order. Verify a failed transfer leaves both balances consistent.
- [ ] Prepare customer/joint-account demo fixtures in the isolated capstone schema and document rehearsal/reset steps.
- [ ] Implement required customer integration fixes with Stephen reviewing overlapping account files and update the API guide.

### Tests and integration

- [ ] Test application forms, joint-owner validation, status display, deposits, withdrawals, and transfers through the frontend.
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

Own employee/admin workflows across the browser, staff APIs, account lifecycle rules, persistence, and tests. Coordinate shared account changes with Juan and user/authentication changes with David.

### Frontend

- [ ] Build the employee dashboard with pending applications, customer lookup, personal information, and customer accounts/balances.
- [ ] Build approval/denial controls with confirmation and updated status after completion.
- [ ] Build admin account-list/details screens, including owners and permitted deposit, withdrawal, and transfer operations.
- [ ] Build the admin-only employee registration form using `POST /api/v1/employees` and shared authentication/form patterns.
- [ ] Build zero-balance closure with confirmation, validation feedback, and retained CLOSED status/history in account views.
- [ ] Handle authentication failures, forbidden actions, empty application queues, missing records, stale results, and backend errors.
- [ ] Show actions according to the authenticated role and verify restrictions through direct API requests.
- [ ] Review the inherited account-editing requirement against the available API. Agree on editable fields and implement required controller/service/DTO support before exposing the edit form.

### Backend and database

- [ ] Review and integrate customer list/details, customer-account lookup, pending applications, approval/denial, admin transactions, and closure.
- [ ] Verify EMPLOYEE read/review permissions and ADMIN employee-registration, all-account transaction, and closure permissions.
- [ ] Verify admin transactions retain amount, approval-status, overdraft, and balance-limit checks.
- [ ] Review the CLOSED constraint, closure migration, and `close_bank_account` stored procedure in the isolated capstone schema.
- [ ] Verify closure retains user/account/ownership history, rejects nonzero balances, and prevents later transactions or reopening.
- [ ] Preserve procedure transaction participation, locking, and account refresh behavior.
- [ ] Provision capstone EMPLOYEE/ADMIN demo users with David through protected registration/bootstrap paths and verify bootstrap is disabled for normal deployed startup.
- [ ] Coordinate account-edit and staff-response changes with Juan and update their documented API contracts.

### Tests and integration

- [ ] Add frontend checks for customer lookup, application review, employee creation, account editing if required, and closure.
- [ ] Test CUSTOMER access to staff routes and EMPLOYEE attempts to create staff, transact, or close accounts.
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

- [ ] Choose React or Angular, agree on the frontend layout, and have everyone run the frontend and inherited backend locally.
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

1. Together, select the frontend framework, run the backend baseline, and confirm the capstone schema and shared API contract.
2. David implements registration/sign-in/current-user integration. Juan builds customer account application/listing. Stephen builds pending applications and approval/denial.
3. Integrate one complete flow early: register, sign in, apply, approve as an employee, then deposit and view the updated customer balance.
4. Complete joint ownership, transfers, staff/admin screens, required account editing, and closure in parallel, with feature-specific frontend/API/persistence checks.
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
