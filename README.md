# Capstone Project: Fullstack Banking App

Extend the Project 1 Spring Boot banking backend with a React frontend and automated AWS deployment.

## Source and starting point

- Requirements: [Capstone Project: Fullstack Banking App](https://github.com/brianAray/2491-Java-Fullstack/blob/main/projects/capstone_project/README.md).
- Foundation requirements: [Project 0: Console Banking Application](https://github.com/brianAray/2491-Java-Fullstack/blob/main/projects/project_0/README.md), reproduced below with the original stretch goals identified.
- Project 1 requirements: summarized separately below from the [original Project 1 README](docs/PROJECT_1_README.md).
- Backend source: [Project 1, David branch](https://github.com/d4hy/project_1/tree/bebca483001ddb031e46861c15d83d4f7231f60b), base commit `bebca483001ddb031e46861c15d83d4f7231f60b`.
- This branch contains the integrated Spring Boot backend; Project 1's main branch still contains starter code. Git history is preserved.
- See the [original Project 1 README](docs/PROJECT_1_README.md), [API guide](docs/API.md), tests, SQL scripts, and Postman collections for the inherited implementation.

## Capstone requirements

The training repository specifies:

- Create a frontend for the Spring Boot Banking App using either React or Angular.
- Deploy the frontend to an S3 bucket.
- Dockerize the backend and deploy it to an EC2 instance.
- Create a CI/CD Jenkins pipeline to automate deployment of the frontend and backend to the cloud.

## Project 1 backend requirements

Project 1 is the Spring Boot REST banking application developed in pairs. These inherited backend requirements are separate from the capstone's frontend and deployment requirements above.

- Build the application using Spring Boot with Controller, Service, and Repository layers.
- Handle all user interaction through controller HTTP requests following REST constraints.
- Allow customers to register with a username and password and apply for personal or joint accounts.
- Allow customers with open accounts to withdraw, deposit, and transfer funds between accounts.
  - Validate inputs, including rejecting negative amounts and overdrafts.
- Allow employees to view customer account information, balances, and personal information.
- Allow employees to approve or deny account applications.
- Allow bank admins to view and edit all accounts, approve or deny applications, withdraw, deposit, transfer funds from all accounts, and cancel accounts.
- Provide reasonable JUnit coverage for the service layer, aiming for 80%; TDD is encouraged.
- Test the API through Postman.
- Supply SQL scripts creating the tables needed to persist users and accounts.
  - Sample data is encouraged for manual testing and presentations.
  - Original stretch goal: invoke at least one stored procedure from the application.
- Connect to PostgreSQL on AWS RDS using Spring Data JPA.
- Use entities and DTOs in the repository/persistence design to prevent circular dependencies with Spring JPA.

Project 1's presentation requires 10 minutes of demonstrating the running application and 5 minutes of questions, with no code walkthrough required. See the [original Project 1 README](docs/PROJECT_1_README.md) for the full assignment and historical implementation notes. These requirements describe scope, not a new verification of the implementation.

## Project 0 foundation requirements

The original assignment uses Java 8 (or higher) to simulate simple banking transactions. Preserve these banking behaviors as the application develops into the full-stack capstone:

- Maintain a three-tier structure: Controller, Service, and Repository.
- Allow customers to register with a username and password and apply to open an account.
  - Original stretch goal: support joint accounts shared with other users.
- Allow customers with open accounts to withdraw, deposit, and transfer funds between accounts.
  - Validate inputs, including rejecting negative amounts and overdrafts.
- Allow employees to view customer account information, balances, and personal information.
- Allow employees to approve or deny account applications.
- Provide reasonable JUnit coverage for the service layer, aiming for 80%; TDD is encouraged.
- Supply SQL scripts creating the tables needed to persist users and accounts.
  - Sample data is encouraged for manual testing and presentations.
  - Original stretch goal: invoke at least one stored procedure from the application.
- Persist banking data in PostgreSQL on AWS RDS.

### Original implementation constraints and progression

Project 0 specifically required console interaction using `Scanner` in the Controller layer, JDBC for PostgreSQL/RDS access, and the DAO design pattern in the Repository layer. These are the original console assignment's constraints. Project 1 migrated the application to Spring Boot REST controllers and Spring Data JPA; the capstone adds the browser frontend and cloud deployment. Keep the banking behavior and layered architecture while using the later assignments' technology requirements. The inherited backend requires Java 17+, which satisfies Project 0's Java 8-or-higher requirement.

Project 0's original presentation was 5 minutes of demonstration plus 5 minutes of questions, with no code walkthrough required. The capstone's presentation requirement below is 10 minutes of demonstration plus 5 minutes of questions.

These requirements describe the expected scope; they are not a claim that every requirement has been independently reverified in this repository.

## Current status

This repository inherits Project 1's backend and includes a React frontend with customer registration. The remaining banking screens, Docker configuration, Jenkins pipelines, and AWS deployments are still to be implemented.

| Area | Starting state / remaining work |
| --- | --- |
| Backend | Spring Boot REST API with controllers, services, Spring Data JPA repositories, DTOs, Spring Security sessions, Argon2id password hashing, and role checks |
| Banking features | Inherited customer registration, staff/admin operations, account applications, joint ownership, deposits, withdrawals, transfers, and account closure |
| Tests and API examples | Inherited JUnit tests and Postman collections; see the API guide |
| Frontend | React Router, the banking home page, customer registration, session sign-in and sign-out, and shared light and dark modes are implemented. Dashboard integration remains. |
| S3 | Build and deploy frontend assets |
| Docker and EC2 | Containerize and deploy the backend |
| Jenkins | Automate build, test, and deployment for both applications |

Historical verification results in the inherited docs describe Project 1, not a completed Project 2 deployment.

## Repository layout

- `code/backend/`: Spring Boot source, tests, Maven build, and environment configuration template.
- `code/frontend/`: React frontend with TypeScript and Vite.
- `docs/`: shared API documentation, team work plan, and Postman collections.

## Run the frontend locally

With Node.js and npm installed, run these commands from the repository root:

```powershell
cd code/frontend
npm ci
npm run dev
```

Open the local URL printed by Vite. The home page links to customer registration at `/register`. Start the backend locally to submit the form. Use `npm run lint` and `npm run build` to check frontend changes.

See the [frontend README](code/frontend/README.md) for Tailwind, shadcn/ui, and shared theme usage.

## Run the inherited backend locally

Requires JDK 17+, Maven, and PostgreSQL (local or RDS). The inherited Maven artifact remains named `project_1`; the repository is named `capstone_project`.

1. Copy `code/backend/.env.example` to `code/backend/.env` and fill in private database settings.
2. Use an isolated Project 2 schema or database to keep Project 1 data separate. Run [create-project-2-schema.sql](code/backend/src/main/resources/db/create-project-2-schema.sql) and set `currentSchema=project_2` in `DB_URL`, or use the team's chosen schema.
3. Follow [database setup in the API guide](docs/API.md). Install the schema and account procedure before startup, then bootstrap a new ADMIN for a fresh schema. Existing PBKDF2 credentials require an approved reset or account recreation in disposable development data before sign-in with Argon2id.
4. Build and run:

```powershell
cd code/backend
mvn verify
java -jar target/project_1-1.0-SNAPSHOT.jar
```

Run the backend with `code/backend/` as the working directory so it can load `code/backend/.env`. In IntelliJ, import `code/backend/pom.xml` as a Maven project and set the run configuration working directory to `code/backend/`.

The API defaults to `http://localhost:8080`. Use the endpoint paths from the API guide and Postman collections. The React frontend runs separately through Vite. Process environment variables override `.env`. Master ADMIN bootstrap is disabled by default; enable it only for provisioning and turn it off afterward.

Optional [sample-data.sql](code/backend/src/main/resources/db/sample-data.sql) inserts practice customers with Argon2id hashes in the selected test schema. See the [API guide](docs/API.md#authentication) for password compatibility and session behavior.

The server binds to `127.0.0.1` by default. Container deployment needs an explicit bind address and appropriate network configuration. Frontend origin/CORS and HTTPS configuration remain deployment work.

## Credentials and deployment configuration

- Keep `.env`, AWS credentials, database passwords, and private keys out of Git, frontend source/build output, Docker images, and logs.
- `.env.example` contains placeholders. Application YAML references private configuration; do not replace references with real credentials.
- Use EC2 IAM roles and managed Jenkins credentials for deployment access. Do not embed AWS access keys in a Jenkinsfile or browser application.
- The browser calls the backend API and must not receive RDS credentials or AWS deployment credentials.
- Demo banking logins in inherited presentation materials are test fixtures, not AWS/database credentials; do not reuse them for infrastructure.

## Suggested implementation order

1. Verify the backend baseline and inherited API examples.
2. Finish the React setup and build customer, employee, and admin workflows.
3. Add frontend tests and API integration configuration.
4. Add and test a backend Dockerfile locally.
5. Configure S3 frontend hosting, EC2 backend deployment, and RDS connectivity.
6. Add Jenkins pipelines and demonstrate the deployed application.

## Presentation

Present the running application for **10 minutes**, followed by **5 minutes of questions** (15 minutes total). Demonstrate implemented features and narrate the experience; showing source code is not required.
