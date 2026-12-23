# Capstone presentation script

Demonstrate the running React app in the browser. Allow 5–10 minutes per presenter, with a target of seven minutes each, followed by a brief team wrap-up and Q&A. The [team work plan](TEAM_WORK_PLAN.md) lists each person's implementation and verification tasks.

## Before the demo

- Use the deployed HTTPS URL if the team has verified it. Otherwise, rehearse locally with Spring Boot and the Vite frontend. Confirm the backend uses the designated capstone schema and that the tables and account procedure are installed. [API setup](API.md#setup)
- Prepare a working admin, employee, and customer session in separate browser profiles so a role switch preserves the other sessions. Use fictional demo data. Keep credential values off screen.
- Prepare one approved transfer destination, a second registered customer for the joint application, and a separate zero-balance account for the closure demo. Use a fresh username for the live registration on each run.
- Rehearse the full browser flow once. For any optional action that fails rehearsal, use the verified flow listed in that section. Verify current deployment status before choosing the closing remarks.

## Running order

| Time | Presenter | Browser action |
| --- | --- | --- |
| 0:00–7:00 | David | Frontend foundation, registration, password security, and customer integration |
| 7:00–14:00 | Cong | Sign-in, session persistence, role routing, sign-out, and frontend deployment |
| 14:00–21:00 | Juan | Personal and joint applications, account list, deposits, withdrawals, and transfers |
| 21:00–28:00 | Stephen | Customer search, pending application review, and Jenkins pipeline |
| 28:00–35:00 | Lukas | Admin search, staff registration, transactions, account closure, and backend deployment |
| 35:00–37:00 | Team | Return to the customer, confirm approval, and give the deployment overview |

## David · Frontend foundation, registration, and security

### Frontend foundation (1–2 minutes)

*Open the home page (`/`) while signed out, toggle dark mode in the navbar, and briefly show `/theme-preview`. Resize the browser if useful to demonstrate the responsive layout.*

> In Project 1, we demonstrated the Spring Boot banking API in Postman. For the capstone, I set up the browser app with React, TypeScript, Vite, and React Router. I built this home page, the navbar theme toggle, the component preview, and the fallback page for unknown URLs. I configured Tailwind and shadcn/ui and documented the shared styles for buttons, fields, and validation messages.

> I wanted the different banking workflows to feel like one application. The shared styles give our pages consistent spacing, colors, accessible form controls, and light and dark themes. I also kept the home page and registration route accessible to visitors who have not signed in yet.

### Registration (2–3 minutes)

*Open `/register`. Point out the required fields, demonstrate a validation message, and submit a prepared customer with a fresh demo username. If time permits, show the duplicate-username response using the same username.*

> I built the public customer registration page and connected it to the existing Spring Boot endpoint. The shared form validates entries, prevents duplicate submissions, and shows a confirmation or an error. The server assigns the customer role.

*Switch to the signed-in admin profile and open `/admin/employees/register` from the dashboard. Show the same registration fields, submit a fresh employee, and use the return button to go back to the admin dashboard.*

> I also built this employee registration screen. Both registration pages use the same React form component, so we can maintain the validation and feedback in one place. The employee form calls a separate endpoint using the admin's authenticated session. Spring Boot verifies the admin role and assigns the new user the EMPLOYEE role. I also replaced the admin dashboard's hardcoded authentication credentials with our shared session-aware API client.

### Session authentication and password hashing (1–2 minutes)

*Stay in the browser and briefly explain the authentication changes. Use a signed-out profile if demonstrating access to the protected employee registration route.*

> I integrated Spring Security with our existing banking services. During sign-in, Spring Security verifies the password and establishes a server-side session. The browser receives a session cookie, and the React app can retrieve the current user and role through the current-user endpoint. Server-side permission checks protect customer, employee, and admin operations, including requests made directly to the API. State-changing requests also require a CSRF token.

> I replaced our previous password hashing implementation with Spring Security's Argon2id encoder. Registration hashes each password with a fresh random salt before saving it in PostgreSQL, and sign-in verifies the submitted password against the stored hash. Argon2id is designed to make password guessing costly by using both memory and computation. Our user responses exclude passwords and their hashes. I verified registration and sign-in using an isolated PostgreSQL test database.

### Customer integration and verification (1–2 minutes)

*Switch to a prepared customer session. Open the dashboard's Transfer card and show the source account selection. Then open My Accounts and point out a prepared joint account with both holders. Leave the live transaction demonstration for Juan.*

> During integration, I completed the customer's transfer form by connecting it to our existing transfer endpoint. Customers can choose one of their approved accounts, enter a destination account and amount, and receive feedback after submitting. I added safeguards against duplicate submissions and reload the account balances after the request.

> I also updated My Accounts to distinguish personal and joint accounts. The frontend retrieves the account holders from our existing owner endpoint so both customers can recognize a shared account. The same joint account is visible to each holder, and the page identifies the currently signed-in owner.

> I reviewed and merged team contributions, resolved authentication and routing conflicts, and ran the frontend build and lint checks and backend verification. I made the local Vite proxy configurable so developers can select a backend without changing source code. This helps when integrating and testing changes across our team.

> Cong will show how users sign in and reach their dashboards.

## Cong · Sign-in and role routing

*Sign in as the new customer and point out the dashboard. Demonstrate an unsuccessful sign-in with an incorrect password, then sign in successfully and refresh the page. In separate profiles, show the employee and admin destinations. Sign out in one profile and attempt to return to a protected page. Keep the main customer session open for Juan.*

> I built sign-in, sign-out, shared authentication state, and navigation for customers, employees, and admins. Spring Security creates a server-side session when a user signs in. The React app calls our current-user endpoint to get the user's identity and role, then sends them to the right dashboard. Signing out ends the session, so returning to a protected page requires signing in again. Our shared API client uses the same origin for browser requests and sends the CSRF token with requests that change data.

> The dashboard is selected based on the role returned by the backend. Refreshing the browser retains the signed-in session, and an unauthenticated visitor can still use the home page and customer registration. The frontend and backend work together to keep the navigation and authorization consistent.

*Show the deployed frontend and nested route refresh if verified in rehearsal. Explain how the frontend build is hosted on S3 and reaches the backend through the team's actual deployment configuration.*

> Juan will use the customer dashboard to apply for a bank account.

## Juan · Customer accounts and transactions

*Open the customer dashboard and submit a personal application. Point out its pending status. Demonstrate the joint application form with a second registered customer, or show a prepared joint account in each holder's account list. Save the live pending application for Stephen.*

> I built the customer dashboard, account list, and personal and joint application forms. The account list shows balances, owners, and statuses. A joint account has one balance shared by both owners. This new personal application shows as pending until staff review it. I built the deposit and withdrawal controls, and David helped complete the customer transfer and joint account owner display.

*Use a prepared approved demo account for a small deposit and withdrawal, and show the updated balance. Demonstrate the transfer form with an approved source account and a prepared destination. Check both balances after the transfer. If time permits, show an invalid amount or an attempted transfer that exceeds the source balance.*

> Approved accounts can be used for money movement. The forms validate amounts and display the result of a request. The backend checks account status and ownership and prevents overdrafts. A transfer updates the source and destination balances together within the same transaction.

> Stephen will review the application we just submitted. We'll come back to this account after approval.

## Stephen · Employee dashboard and application review

*Open the employee dashboard and search for the demo customer by name, username, email, or ID. Select the customer to show their personal information. Show account details and balances if verified in rehearsal. Find and approve the exact pending application Juan submitted, then refresh the pending queue. Demonstrate denial with a separate prepared application if time permits.*

> I built the employee dashboard and connected customer search and application review to the API. Employees can find the customer and review pending applications. I'm approving the application Juan just submitted. The queue refreshes after the decision. The same review controls support approval and denial and are shared with the admin dashboard. I also own the Jenkins pipeline work, which covers verification and deployment for both apps.

*Show the verified Jenkins pipeline screen or explain the stages that are currently implemented. Mention checkout, backend tests, frontend lint and build, and deployment to EC2 and S3 where verified.*

> The pipeline is intended to automate the steps we otherwise run manually. We verify changes before deployment so a failing check can prevent a broken release from reaching the application. I'll describe the stages we have actually tested.

> Lukas will show the additional actions available to admins.

## Lukas · Admin dashboard and account closure

*Search for a demo account by account ID or customer information. Show approved, pending, denied, and closed accounts. Point out the status-dependent controls, employee registration link, and application review controls. Demonstrate a rehearsed admin transaction across customers. Show how a nonzero balance prevents closure, then close the separate zero-balance account and refresh to confirm its status.*

> I built the admin dashboard for searching and reviewing accounts across customers. It brings together employee registration, application review, and transaction controls. Admins can perform authorized deposits, withdrawals, and transfers across customer accounts. I'm closing this separate account because its balance is zero. After I confirm, it shows as closed, and the account and ownership records are still available. I also own the backend image and EC2 deployment work, including checking that the container can connect to PostgreSQL on RDS.

> The dashboard displays denied and closed accounts for historical visibility. Those account states prevent further money movement. Closure keeps the historical record, and the database procedure checks the account's balance before changing its status.

*Explain the backend deployment using the verified EC2 and Docker configuration. If available, briefly show the running container and deployment status without displaying credentials or private environment settings.*

## Close · Confirm the handoff worked

*Return to the customer profile and refresh the account list. Confirm the new account is approved, then make one small deposit and show the updated balance. If rehearsed and time allows, transfer part of that deposit to the prepared destination.*

> We registered a customer, signed in, submitted an application, approved it as an employee, and used the approved account. You can see the updated balance in the customer dashboard.

*Use the deployment wording that matches the team's verified status.*

- **Verified live deployment** — “The frontend is hosted on S3, and the Spring Boot container runs on EC2 and connects to PostgreSQL on RDS. Jenkins automates the build, verification, and deployment of both apps.” Mention each part only if the team verified it.
- **Local demo** — “We ran this workflow locally today. The capstone deployment plan uses S3 for the frontend, EC2 for the Spring Boot container, RDS for PostgreSQL, and Jenkins to build, verify, and deploy both apps.”

> That concludes our demo. What questions do you have?

## Q&A notes

| Question | Presenter | Answer |
| --- | --- | --- |
| Who can create employee accounts? | David | The server requires an admin session and assigns the new user the EMPLOYEE role. Public registration creates a CUSTOMER. |
| How are passwords stored? | David | Spring Security hashes them with Argon2id. Registration responses exclude passwords and hashes. |
| Why did you choose Argon2id? | David | It requires memory and computation for each password guess. A random salt gives users with the same password different hashes. |
| How did you connect the transfer form to the backend? | David | The form sends an authenticated PATCH request containing the source account, destination account, and amount. The backend validates the operation, and the frontend refreshes balances after the request. |
| How can customers identify a joint account? | David | The frontend retrieves all owner usernames using the account owner endpoint. Accounts with multiple owners are labeled Joint, and the signed-in owner's name is marked with `(you)`. |
| How does the browser know which dashboard to show? | Cong | The current-user endpoint returns the role from the signed-in session. React uses it for navigation, and the backend checks permissions for protected operations. |
| How does a joint account work? | Juan | Both customers are linked to one account and share its balance. Transfers update both balances in a single database transaction. |
| When can a customer use a new account? | Stephen | It starts pending. After a staff member approves it, the customer can refresh and use the approved account. |
| What happens when an account is closed? | Lukas | An admin can close a zero-balance account. The database retains the account and ownership records and sets the status to CLOSED. |
| What does Jenkins do? | Stephen | Describe the stages verified by the team, including backend tests, frontend lint and build, and deployment. |
