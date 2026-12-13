/**
 * Shared shadcn/ui button. Use it for actions such as submitting a form.
 *
 * - React supplies the standard button props, including type, disabled,
 *   onClick, and children. The component forwards them through ...props.
 * - cva (Class Variance Authority) combines the shared Tailwind classes with
 *   the selected variant and size. VariantProps derives their TypeScript types.
 * - cn merges the resulting classes, allowing a caller's className to override
 *   conflicting Tailwind utilities.
 * - Radix Slot lets asChild apply the button styling and props to a single
 *   child element, such as an anchor, without wrapping it in a native button.
 *
 * The shared classes center the content and handle keyboard focus, pressed,
 * disabled, and invalid states. They also set a default size for SVG icons.
 *
 * Appearance (variant):
 * - default: Filled style for the main action.
 * - outline: Bordered style for an alternative action.
 * - secondary: Muted fill for a lower-priority action.
 * - ghost: Transparent at rest, with a background on hover.
 * - destructive: Warning colors for actions such as closing an account.
 * - link: Text styling with an underline on hover.
 *
 * Dimensions (size): xs, sm, default, and lg adjust height and spacing.
 * icon, icon-xs, icon-sm, and icon-lg are square sizes for icon-only buttons.
 * Add an aria-label when an icon button has no visible label.
 *
 * The data-slot, data-variant, and data-size attributes let CSS and related
 * components target the button and its selected options. 
 *
 * Example: <Button type="submit" disabled={isSaving}>Save</Button>
 */
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-accent-foreground underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant = "default",
  size = "default",
  // Use a native button by default. Set asChild to style a child link or other element.
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    // <Comp> is a dynamic JSX tag. React uses the value of Comp to render
    // either a native <button> or the Radix Slot.Root component.
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

// shadcn components can reuse these variants for elements rendered as links.
// eslint-disable-next-line react-refresh/only-export-components
export { Button, buttonVariants };
