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
- Use `container` on full-width content sections to match the navbar's centered width and responsive side padding.
- Open `/theme-preview` to see the palette and components. The navbar toggle applies the mode across the app and remembers your choice in this browser.
- Import shared UI components from `@/components/ui`. The `@/` alias points to `src/`.
- Run the component generator from `code/frontend/`. For example, add a text input when a form needs it:

```powershell
npx shadcn add input
```

Review and commit generated component files along with any dependency updates.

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

## Verify changes

```powershell
npm run lint
npm run build
```

Vite writes the production build to `dist/`. Run `npm run preview` after building to serve it locally.

For backend setup and API contracts, see the [project README](../../README.md) and [API guide](../../docs/API.md).
