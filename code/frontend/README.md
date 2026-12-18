# Banking app frontend

The capstone frontend uses React, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, and React Router.

**[components.json](components.json) is the project’s shadcn CLI configuration file.** When you run `npx shadcn add input`, the CLI reads it to choose the component style (`radix-nova`), generate TypeScript, and resolve the `@/components/ui` alias to `src/components/ui/`. The generated component is a source file you can edit. Its shared Tailwind theme values come from [`src/index.css`](src/index.css).

## Run locally

Use Node.js 24 and npm. From the repository root, run:

```powershell
cd code/frontend
npm ci
npm run dev
```

Open the URL printed by Vite to see the banking home page. Choose **Create a customer account**, or open `/register` directly. Vite forwards `/api` requests to Spring Boot at `http://localhost:8080` in dev and preview. Start the backend to submit registration.

Routes live in [src/App.tsx](src/App.tsx) and screens live in `src/pages/`. Production hosting needs to serve `index.html` for direct visits to frontend routes and forward `/api` requests to the backend.

## Work with styles and components

- Use shared Tailwind color utilities such as `bg-background`, `bg-card`, and `text-primary`. The green palette for both modes lives in [src/index.css](src/index.css).
- Use `container` to align wide content with the navbar. Banking features uses it on an inner wrapper so the section background spans the viewport. The hero and navbar set the same width and side padding directly.
- For a narrow standalone form, use `mx-auto max-w-lg px-6` to center the content in a smaller column, as on the [customer registration page](src/pages/CustomerRegistrationPage.tsx).
- Open `/theme-preview` to see the palette and components. The navbar toggle applies the mode across the app and remembers your choice in this browser.
- Import shared UI components such as `Button`, `Input`, and `Label` from `@/components/ui`. Match each label's `htmlFor` to its input's `id`. The `@/` alias points to `src/`.
- Run the component generator from `code/frontend/` when you need another component:

```powershell
npx shadcn add separator
```

Review and commit generated component files along with any dependency updates.

### Choose a theme token

The tokens in [`src/index.css`](src/index.css) describe what a color is used for. Use the Tailwind classes below so your component picks up the correct colors in both modes.

Use `bg-background` for the default page surface and `text-foreground` for the text and icons on it. The same pairing applies to other surfaces, such as `bg-card` with `text-card-foreground`. These names describe the colors' intended roles. Tailwind's `bg-` and `text-` prefixes determine which CSS property gets the color.

In `@theme inline`, `--color-border: var(--border)` registers a Tailwind color named `border`. In `border-border`, the first `border-` sets the CSS property `border-color`, and the second `border` selects the color. Use `border border-border` to set both the border width and its theme color.

| Use case | Tailwind classes |
| --- | --- |
| Regular page background and default text | `bg-background text-foreground` |
| A contained panel, such as registration or an account summary | `bg-card text-card-foreground` |
| A floating surface, such as a dropdown or popover | `bg-popover text-popover-foreground` |
| A highlighted content panel, such as the home page's sample account overview | `bg-featured text-featured-foreground` |
| The main action on a screen, such as creating a customer account | `bg-primary text-primary-foreground`. The shared `Button` uses these by default. |
| A supporting action or secondary surface | `bg-secondary text-secondary-foreground` |
| A subdued surface or supporting text, such as a field hint or caption | `bg-muted text-muted-foreground`. Use `text-muted-foreground` on its own for supporting text on a page or card. |
| A subtle highlight for selected items, hover states, or icon backgrounds | `bg-accent text-accent-foreground` |
| Validation errors or destructive actions, such as closing an account | `text-destructive` for error text or `<Button variant="destructive">` for actions. |
| A card outline or separator | `border border-border` for an outline, or `border-t border-border` for a separator. |
| A form input outline | `border border-input` |
| A visible keyboard focus indicator | `focus-visible:ring-2 focus-visible:ring-ring` |
| Distinct data series in a chart | `fill-chart-1` through `fill-chart-5` for SVG fills, or `var(--chart-1)` through `var(--chart-5)` for a chart library that accepts CSS colors. |
| Consistent corner rounding | `rounded-lg` uses the base `--radius`. Use `rounded-md` for tighter corners and `rounded-xl` for larger ones. |

```tsx
<section className="rounded-lg border border-border bg-card p-4 text-card-foreground">
  <h2 className="font-semibold">Account details</h2>
  <p className="text-sm text-muted-foreground">View your balance and recent activity.</p>
</section>
```

### Read or change the theme

[`ThemeProvider`](src/context/ThemeProvider.tsx) wraps the app in `src/main.tsx`. Theme-aware Tailwind classes update automatically. For components that need the current mode in React or need to change it, use `useTheme()`:

```tsx
import { useTheme } from '@/context/theme'

function ThemeButton() {
  const { theme, toggleTheme } = useTheme()

  return (
    <button type="button" onClick={toggleTheme}>
      Switch to {theme === 'dark' ? 'light' : 'dark'} mode
    </button>
  )
}
```

### Reuse the registration form

[`RegistrationForm`](src/components/RegistrationForm.tsx) provides the five `CreateUserRequest` fields, validation, focus styles, and submission feedback. The page supplies a `submitRegistration` callback that receives the validated request and returns the API's `Response`. The page also provides the success message.

See [`CustomerRegistrationPage`](src/pages/CustomerRegistrationPage.tsx) for an example that posts to `/api/v1/customers`. Open `/register` on desktop to see the name fields side by side, or on mobile to see them stacked.

Sign in at `/login`. The frontend restores the session with `GET /api/v1/me` after a page refresh and routes each user by role. The shared [API client](src/lib/api.ts) uses same-origin requests and adds a CSRF header for writes. Sign out from the navigation bar to end the server session. See the [API guide](../../docs/API.md#authentication) for the session and deployment contracts.

The admin dashboard links to `/admin/employees/register`. The ADMIN route guard protects [`EmployeeRegistrationPage`](src/pages/EmployeeRegistrationPage.tsx), which obtains `authenticatedFetch` from the shared auth context. The form submits the five registration fields to `POST /api/v1/employees`, and the backend assigns the EMPLOYEE role.

## Verify changes

```powershell
npm run lint
npm run build
```

Vite writes the production build to `dist/`. Run `npm run preview` after building to serve it locally.

For backend setup and API contracts, see the [project README](../../README.md) and [API guide](../../docs/API.md).
