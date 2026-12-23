# Capstone presentation script

Demonstrate the running React app in the browser. The presentation is 10 minutes, followed by 5 minutes of Q&A. The [team work plan](TEAM_WORK_PLAN.md) lists each person's implementation and verification tasks.

## Before the demo

- Use the deployed HTTPS URL if the team has verified it. Otherwise, rehearse locally with Spring Boot and the Vite frontend. Confirm the backend uses the designated capstone schema and that the tables and account procedure are installed. [API setup](API.md#setup)
- Prepare a working admin, employee, and customer session in separate browser profiles so a role switch preserves the other sessions. Use fictional demo data. Keep credential values off screen.
- Prepare one approved transfer destination, a second registered customer for the joint application, and a separate zero-balance account for the closure demo. Use a fresh username for the live registration on each run.
- Rehearse the full browser flow once. For any optional action that fails rehearsal, use the verified flow listed in that section. Verify current deployment status before choosing the closing remarks.

## Running order

| Time | Presenter | Browser action |
| --- | --- | --- |
| 0:00–1:45 | David | Home page, theme preview, customer and employee registration |
| 1:45–3:30 | Cong | Sign-in, role routing, and sign-out in a separate demo session |
| 3:30–5:15 | Juan | Submit an account application and show the customer account list |
| 5:15–7:00 | Stephen | Find the customer and approve the pending application |
| 7:00–8:45 | Lukas | Show admin account search, transactions, and closure |
| 8:45–10:00 | Team | Return to the customer, confirm approval, and give the deployment overview |

## David · Frontend foundation and registration

*Open the home page (`/`), toggle dark mode in the navbar, and briefly show `/theme-preview`.*

> In Project 1, we demonstrated the Spring Boot banking API in Postman. For the capstone, I set up the browser app with React, TypeScript, Vite, and React Router. I built this home page, the navbar theme toggle, the component preview, and the fallback page for unknown URLs. I configured Tailwind and shadcn/ui and documented the shared styles for buttons, fields, and validation messages.

*Open `/register` and submit a prepared customer with a fresh demo username.*

> I built the public customer registration page and connected it to the existing Spring Boot endpoint. The shared form validates entries, prevents duplicate submissions, and shows a confirmation or an error. The server assigns the customer role.

*Switch to the signed-in admin profile and open `/admin/employees/register` from the dashboard.*

> I also built this employee registration screen. I reused the shared form, integrated it into the admin dashboard, and connected it to the existing employee endpoint using the admin's session. The backend checks the admin's role before creating the employee. I also switched the admin dashboard to the shared session-aware API client, configured Argon2id password hashing, and tested registration and sign-in against a test PostgreSQL database.

> Cong will show how users sign in and reach their dashboards.

## Cong · Sign-in and role routing

*Sign in as the new customer and point out the dashboard. In a separate profile, sign out and attempt to return to a protected page. Keep the main customer session open for Juan.*

> I built sign-in, sign-out, shared authentication state, and navigation for customers, employees, and admins. Spring Security creates a server-side session when a user signs in. The React app calls our current-user endpoint to get the user's identity and role, then sends them to the right dashboard. Signing out ends the session, so returning to a protected page requires signing in again. Our shared API client uses the same origin for browser requests and sends the CSRF token with requests that change data.

> Juan will use the customer dashboard to apply for a bank account.

## Juan · Customer accounts and transactions

*Submit a personal application and point out its pending status. If the joint flow passed rehearsal, show a prepared joint account and its listed owners. Save the live pending application for Stephen.*

> I built the customer dashboard, account list, and personal and joint application forms. The dashboard shows balances, owners, and statuses. A joint account has one balance shared by both owners. This new personal application shows as pending until staff review it. I also worked on deposit, withdrawal, and transfer controls, including amount validation, feedback while a request is running, and balance refresh after a successful transaction.

> Stephen will review the application we just submitted. We'll come back to this account after approval.

## Stephen · Employee dashboard and application review

*Open the employee dashboard, search for the demo customer, and approve the exact pending application. Show account details and balances if verified in rehearsal.*

> I built the employee dashboard and connected customer search and application review to the API. Employees can find the customer and review pending applications. I'm approving the application Juan just submitted. The queue refreshes after the decision. The same review controls support approval and denial and are shared with the admin dashboard. I also own the Jenkins pipeline work, which covers verification and deployment for both apps.

> Lukas will show the additional actions available to admins.

## Lukas · Admin dashboard and account closure

*Search for a demo account and open its details. Show one rehearsed admin transaction if time permits. Close the separate zero-balance account and refresh to confirm its status.*

> I built the admin dashboard for searching and reviewing accounts across customers. It brings together employee registration, application review, and transaction controls. Admins can perform authorized deposits, withdrawals, and transfers across customer accounts. I'm closing this separate account because its balance is zero. After I confirm, it shows as closed, and the account and ownership records are still available. I also own the backend image and EC2 deployment work, including checking that the container can connect to PostgreSQL on RDS.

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
| How does the browser know which dashboard to show? | Cong | The current-user endpoint returns the role from the signed-in session. React uses it for navigation, and the backend checks permissions for protected operations. |
| How does a joint account work? | Juan | Both customers are linked to one account and share its balance. Transfers update both balances in a single database transaction. |
| When can a customer use a new account? | Stephen | It starts pending. After a staff member approves it, the customer can refresh and use the approved account. |
| What happens when an account is closed? | Lukas | An admin can close a zero-balance account. The database retains the account and ownership records and sets the status to CLOSED. |
| What does Jenkins do? | Stephen | Describe the stages verified by the team, including backend tests, frontend lint and build, and deployment. |
