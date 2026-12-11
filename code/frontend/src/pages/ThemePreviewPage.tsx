import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

const themeColors = [
  { name: 'Background', style: 'bg-background text-foreground' },
  { name: 'Card', style: 'bg-card text-card-foreground' },
  { name: 'Primary', style: 'bg-primary text-primary-foreground' },
  { name: 'Secondary', style: 'bg-secondary text-secondary-foreground' },
  { name: 'Muted', style: 'bg-muted text-muted-foreground' },
  { name: 'Accent', style: 'bg-accent text-accent-foreground' },
];

export function ThemePreviewPage() {
  return (
    <main className="bg-background px-5 py-10 font-sans text-foreground sm:px-8">
      <div className="mx-auto max-w-3xl space-y-8">
        <header>
          <Link to="/" className="text-sm underline underline-offset-4">Back to home</Link>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">shadcn theme preview</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Preview the shared colors from <code>src/index.css</code>. Use the navbar toggle to switch modes.
          </p>
        </header>

        <section aria-labelledby="theme-colors-heading">
          <h2 id="theme-colors-heading" className="mb-3 text-lg font-semibold">Theme colors</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {themeColors.map(({ name, style }) => (
              <li key={name} className={`rounded-lg border border-border p-4 text-sm font-medium ${style}`}>
                {name}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="theme-components-heading" className="space-y-4 rounded-xl border border-border bg-card p-5 text-card-foreground">
          <h2 id="theme-components-heading" className="text-lg font-semibold">Components</h2>
          <div className="flex flex-wrap gap-2">
            <Button type="button">Primary</Button>
            <Button type="button" variant="secondary">Secondary</Button>
            <Button type="button" variant="outline">Outline</Button>
            <Button type="button" variant="destructive">Destructive</Button>
            <Button type="button" disabled>Disabled</Button>
          </div>
          <div className="max-w-sm">
            <label htmlFor="preview-input" className="mb-1.5 block text-sm font-medium">Sample input</label>
            <input id="preview-input" placeholder="Type here" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
        </section>
      </div>
    </main>
  );
}
