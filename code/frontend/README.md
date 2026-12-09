# Banking app frontend

The capstone frontend uses React, TypeScript, Vite, Tailwind CSS v4, and shadcn/ui. The current page is a starter that runs without the Spring Boot API.

**[components.json](components.json) is the project’s shadcn CLI configuration file.** When you run `npx shadcn add input`, the CLI reads it to choose the component style (`radix-nova`), generate TypeScript, and resolve the `@/components/ui` alias to `src/components/ui/`. The generated component is a source file you can edit. Its shared Tailwind theme values come from [`src/index.css`](src/index.css).

## Run locally

Use Node.js 24 and npm. From the repository root, run:

```powershell
cd code/frontend
npm ci
npm run dev
```

Open the URL printed by Vite. The counter uses the shared shadcn/ui button.

## Work with styles and components

- Use Tailwind utility classes in React components. Shared theme tokens live in [src/index.css](src/index.css).
- Import shared UI components from `@/components/ui`. The `@/` alias points to `src/`.
- Run the component generator from `code/frontend/`. For example, add a text input when a form needs it:

```powershell
npx shadcn add input
```

Review and commit generated component files along with any dependency updates.

## Verify changes

```powershell
npm run lint
npm run build
```

Vite writes the production build to `dist/`. Run `npm run preview` after building to serve it locally.

For backend setup and API contracts, see the [project README](../../README.md) and [API guide](../../docs/API.md).
