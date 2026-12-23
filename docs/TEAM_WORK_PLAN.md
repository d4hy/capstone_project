# Capstone Project: Team work plan

David, Juan, Stephen, Cong, and Lukas each own a banking workflow from the React UI through API integration and verification. The capstone also requires an S3 frontend, a Dockerized Spring Boot backend on EC2, and Jenkins deployment. See the [README](../README.md) for the assignment requirements and the [API guide](API.md) for inherited endpoints, database scripts, and historical test results.

## Code layout

- Put Spring Boot controllers, services, repositories, DTOs, resources, and tests in `code/backend/`. Run Maven from that folder and copy `code/backend/.env.example` to `code/backend/.env` for private local settings.
- Put the React application in `code/frontend/`. David owns the initial setup and shared Tailwind styles. Each member applies those styles to their own screens.
- Keep shared documentation and Postman collections in `docs/`.

## David

Own frontend setup, registration, and the shared Tailwind styling. Lead the browser checks after deployment.

- [x] Set up the React, TypeScript, and Vite starter in `code/frontend/`.
- [x] Configure Tailwind and shadcn/ui, install shared frontend dependencies, and document the local setup.
- [x] Set up React Router in `App.tsx`, with a public `/register` route and a fallback for unknown URLs.
- [x] Add the banking home page and shared light and dark palettes, with a navbar toggle and a component preview at `/theme-preview`.
- [x] Extract shared registration fields, validation, and feedback. Document the Tailwind layout, button, field, error, and focus patterns using customer registration as the desktop and mobile example.
- [x] Build the customer registration form to match `CreateUserRequest` and connect it to `POST /api/v1/customers` with success, validation, and duplicate-username feedback.
- [x] Build employee registration with the shared form and an authenticated callback for `POST /api/v1/employees`.
- [x] Configure Spring Security's Argon2id password encoder and verify registration and sign-in against disposable PostgreSQL.
- [ ] Coordinate the shared capstone database bootstrap or approved resets of existing PBKDF2 credentials before deploying Argon2id-only authentication.
- [x] Mount `/admin/employees/register` behind the ADMIN route guard, supply the session-aware API client, and link it from the admin dashboard route.
- [x] Replace the admin dashboard's hardcoded Basic Auth credentials with the session-aware API client during session-based authentication integration.
- [ ] Verify that a signed-in admin can load and refresh accounts and that customers are denied access.
- [ ] Verify both forms against the capstone database, including successful registration, persistence after restart, duplicate usernames, safe responses, and fixed CUSTOMER/EMPLOYEE roles. Verify rejection of unauthorized employee creation.
  - Both APIs passed these checks against disposable PostgreSQL. The employee screen passed browser checks with mocked responses. Verification through the guarded route against the team's capstone database is pending.
- [ ] Coordinate a deployed browser smoke test with one check per feature owner. Verify both registration forms through the deployed frontend and review Cong's sign-in screens for consistency with the shared styles.

## Juan

Own the customer dashboard, account applications, and money movement. Prepare and verify the capstone database with Lukas.

- [x] Build the customer dashboard for owned accounts, owners, balances, and PENDING, APPROVED, DENIED, and CLOSED statuses. Use the owner lookup endpoint for joint owners.
  - Operations WITHDRAW and DEPOSIT, require the current logged in user information as well as their account information.
  - My Accounts now displays Personal or Joint and all account holders from `GET /api/v1/accounts/{accountId}`, identifying the signed-in customer with `(you)`. A failed owner lookup leaves the account visible with its ownership details marked unavailable.


- [x] Build personal and joint account application forms and verify that both owners can see the joint account in the capstone database.
- [x] Build reusable deposit, withdrawal, and transfer components. Connect them to the existing API and agree with Lukas on how the admin dashboard passes account choices and refreshes balances. Use the documented query parameters and handle transfers with an empty response body.
  - Added Transfer to the customer dashboard and connected the form at `/transfer` to `PATCH /api/v1/accounts/{accountId}/transfer` using the session-aware API client. Customers select an approved source account, enter the destination ID and amount, and receive validation, submission feedback, and refreshed balances.
- [x] Validate amount and precision, prevent duplicate submissions, and show pending and error states. Refresh balances after success or before retrying an operation whose outcome is uncertain.
- [x] Verify ownership, invalid amounts, overdrafts, blocked operations on non-approved accounts, and failed-transfer rollback. Preserve transaction boundaries and row-lock order if banking code changes. Run the relevant PostgreSQL tests.
- [ ] Verify the completed customer transfer and joint-owner display through the deployed frontend using demo accounts. The production build, lint for the changed files, and mocked browser checks passed, and both sample joint owners retrieved the same account through the local API.
- [ ] Prepare the isolated capstone PostgreSQL schema and customer/joint-account demo fixtures. Coordinate migrations, stored procedure installation, and RDS verification with Lukas. Review Stephen's application decisions from the customer dashboard.

## Stephen

Own the employee dashboard and application review. Lead the Jenkins pipeline.

- [x] Build the employee dashboard with customer search, personal and account information, balances, and the pending application queue.
- [x] Build approval and denial controls, refresh the queue on success, and handle empty queues and stale or repeated decisions. Give Lukas the shared review controls for the admin dashboard.
- [x] Connect staff screens to the existing API. Verify EMPLOYEE and ADMIN access and CUSTOMER rejection. Confirm with Juan that approval makes the account usable after a refresh.
- [ ] Build Jenkins stages for checkout, backend verification, frontend lint/build and tests as they are added, and deployments to EC2 and S3. Use tested commands from Cong and Lukas.
- [ ] Configure deployment credentials through Jenkins and AWS roles. Verify that failed checks prevent deployment, that post-deployment checks report failures, and that a previous release can be restored.
- [ ] Run the deployed employee workflow and review Lukas's admin screens against the shared application-review API.

## Cong

Own sign-in, sign-out, role-based access, and the frontend deployment to S3.

- [x] Implement session sign-in and sign-out, shared authentication state, route guards, and role-based navigation for CUSTOMER, EMPLOYEE, and ADMIN. The staff dashboard routes are ready for the team workflows.
- [x] Implement `GET /api/v1/me` backed by the Spring Security session and a safe user DTO. Test all roles, missing sessions, invalid credentials, CSRF, and logout.
- [x] Provide the shared same-origin API client for the Vite proxy and HTTPS deployment. Keep passwords out of URLs, logs, and persistent browser storage.
- [ ] Coordinate CloudFront `/api/*` routing with Lukas and verify deployed sessions over HTTPS using the [API guide](API.md#same-origin-https-deployment).
- [ ] Build and publish the frontend to S3 with HTTPS delivery and support for refreshing nested routes. Verify that built assets contain no private configuration and give Stephen the tested publish and rollback commands.
- [ ] Test sign-out, unauthorized navigation, and role routing on the deployed frontend. Review David's registration flow from account creation through first sign-in.

## Lukas

Own the admin dashboard and backend container deployment to EC2.

- [x] Build the admin dashboard for all-account searches and details. Integrate David's employee registration, Juan's transaction components, and Stephen's application-review controls. Refresh account data after changes.
- [x] Build the close-account flow with confirmation. Verify that only admins can close accounts, nonzero balances are rejected, and closed accounts retain history. Confirm which account-editing fields the assignment requires and implement any missing API support with the team.
- [x] Verify admin transactions across account owners and test employee/customer rejection. Run the relevant procedure and persistence tests and confirm closure works against the capstone schema with Juan.
- [ ] Build the Docker image using the Maven artifact `project_1`. Configure runtime binding and private database settings and verify startup, JPA schema validation, and logs.
- [ ] Deploy the container to EC2, verify RDS connectivity and restart behavior, and coordinate browser API reachability with Cong. Give Stephen tested build, deploy, and recovery commands.
- [ ] Verify the deployed admin workflow and review Juan's shared transaction components in both customer and admin screens.

## Shared integration

- [ ] Have everyone run the frontend and backend locally. Agree on route names, API contracts, reusable components, and frontend test tooling.
- [ ] Assign one editor at a time to shared account, authentication, and pipeline files. Each feature owner verifies UI behavior, API permissions, and database results and documents API contract changes.
- [ ] Integrate one flow early. Register, sign in, apply for an account, approve it as an employee, then deposit and confirm the updated balance.
- [ ] Run backend verification with PostgreSQL tests enabled and maintain the inherited 80% service coverage target. Run frontend checks, Postman collections, and deployed browser checks for all three roles.
- [ ] Verify balances, ownership, application status, and closure history after a backend restart. Document working local setup, production URLs, deployment and recovery commands, and test results.
- [ ] Rehearse the presentation with 5–10 minutes per person, aiming for seven minutes each, followed by a brief team wrap-up and Q&A. Follow the [presentation script](CAPSTONE_PRESENTATION_SCRIPT.md) for the running order.

## Deployment ownership

| Task | Lead | Coordinates with |
| --- | --- | --- |
| Production browser checks | David | All feature owners |
| Capstone schema, fixtures, and persistence checks | Juan | Lukas |
| Jenkins build, test, and deployment pipeline | Stephen | Cong and Lukas |
| S3 frontend delivery, HTTPS, and route refresh | Cong | Stephen and Lukas |
| Backend Docker image, EC2, and RDS connectivity | Lukas | Juan, Cong, and Stephen |
