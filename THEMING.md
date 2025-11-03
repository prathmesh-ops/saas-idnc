# Theming System Documentation

## Overview

This project uses a comprehensive theming system built on **CSS variables** and **Tailwind CSS**. All colors are managed globally through design tokens, making it easy to customize themes and maintain consistency across the entire application.

## Key Features

- ✅ **Global Color Tokens**: All colors defined as CSS variables
- ✅ **Dark Mode Support**: Built-in dark mode with class-based switching
- ✅ **Type-Safe**: Full TypeScript support
- ✅ **Responsive**: Mobile-first design with Tailwind breakpoints
- ✅ **Accessible**: WCAG AA compliant color contrasts
- ✅ **Motion Safe**: Respects `prefers-reduced-motion`

## Architecture

### CSS Variables (`app/globals.css`)

All theme colors are defined as HSL values in CSS variables:

```css
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 221.2 83.2% 53.3%;
  /* ... more tokens */
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  /* ... dark mode overrides */
}
```

### Tailwind Configuration (`tailwind.config.ts`)

CSS variables are mapped to Tailwind utilities:

```typescript
colors: {
  background: "hsl(var(--background))",
  foreground: "hsl(var(--foreground))",
  primary: {
    DEFAULT: "hsl(var(--primary))",
    foreground: "hsl(var(--primary-foreground))",
  },
  // ... more mappings
}
```

## Available Design Tokens

### Color Tokens

| Token | Usage | Light Mode | Dark Mode |
|-------|-------|------------|-----------|
| `--background` | Page background | White | Dark gray |
| `--foreground` | Primary text | Dark gray | Light gray |
| `--primary` | Primary actions | Blue | Lighter blue |
| `--secondary` | Secondary elements | Light gray | Dark gray |
| `--muted` | Muted backgrounds | Light gray | Dark gray |
| `--accent` | Accent elements | Light gray | Dark gray |
| `--destructive` | Errors/danger | Red | Dark red |
| `--success` | Success states | Green | Light green |
| `--warning` | Warning states | Orange | Orange |
| `--border` | Borders | Light gray | Dark gray |
| `--input` | Input borders | Light gray | Dark gray |
| `--ring` | Focus rings | Blue | Blue |
| `--card` | Card backgrounds | White | Dark gray |
| `--popover` | Popover backgrounds | White | Dark gray |

### Spacing & Layout

- Uses Tailwind's default spacing scale
- Container queries supported
- Responsive breakpoints: `sm`, `md`, `lg`, `xl`, `2xl`

### Typography

- Font family: Inter (via Google Fonts)
- Font scale: Tailwind's default type scale
- Line heights optimized for readability

### Border Radius

```typescript
borderRadius: {
  lg: "var(--radius)",      // 0.5rem
  md: "calc(var(--radius) - 2px)",
  sm: "calc(var(--radius) - 4px)",
}
```

## Using the Theme System

### In Components

Always use Tailwind classes that reference theme tokens:

```tsx
// ✅ CORRECT - Uses theme tokens
<div className="bg-background text-foreground border-border">
  <Button className="bg-primary text-primary-foreground">
    Click me
  </Button>
</div>

// ❌ WRONG - Hardcoded colors
<div className="bg-white text-black border-gray-200">
  <Button className="bg-blue-500 text-white">
    Click me
  </Button>
</div>
```

### Component Variants

Use `class-variance-authority` for variant-based styling:

```tsx
const buttonVariants = cva(
  "base-classes",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        destructive: "bg-destructive text-destructive-foreground",
      },
    },
  }
);
```

### Conditional Classes

Use the `cn()` utility for merging classes:

```tsx
import { cn } from "@/lib/utils";

<div className={cn(
  "base-classes",
  isActive && "bg-accent",
  className
)} />
```

## Dark Mode

### Implementation

Dark mode uses the `class` strategy:

```tsx
// tailwind.config.ts
darkMode: "class"
```

The `ThemeProvider` component manages theme state and applies the `.dark` class to the root element.

### Theme Toggle

```tsx
import { ThemeToggle } from "@/components/theme-toggle";

<ThemeToggle />
```

Supports three modes:
- **Light**: Force light theme
- **Dark**: Force dark theme
- **System**: Follow OS preference

### Persistence

Theme preference is saved to `localStorage` and restored on page load.

## Customizing the Theme

### Changing Colors

1. **Edit CSS variables** in `app/globals.css`:

```css
:root {
  --primary: 142.1 76.2% 36.3%; /* Change to your brand color */
}
```

2. **Colors are in HSL format**: `hue saturation% lightness%`
   - Hue: 0-360 (color wheel)
   - Saturation: 0-100% (color intensity)
   - Lightness: 0-100% (brightness)

3. **Use a color picker** to convert hex to HSL:
   - `#3b82f6` → `221.2 83.2% 53.3%`

### Adding New Color Tokens

1. Add CSS variable in `app/globals.css`:

```css
:root {
  --custom: 280 100% 70%;
  --custom-foreground: 0 0% 100%;
}

.dark {
  --custom: 280 100% 50%;
}
```

2. Map to Tailwind in `tailwind.config.ts`:

```typescript
colors: {
  custom: {
    DEFAULT: "hsl(var(--custom))",
    foreground: "hsl(var(--custom-foreground))",
  },
}
```

3. Use in components:

```tsx
<div className="bg-custom text-custom-foreground">
  Custom themed element
</div>
```

### Creating Theme Variants

Add additional theme classes:

```css
/* app/globals.css */
.theme-ocean {
  --primary: 199 89% 48%;
  --secondary: 187 85% 43%;
  /* ... more overrides */
}

.theme-forest {
  --primary: 142 71% 45%;
  --secondary: 84 81% 44%;
  /* ... more overrides */
}
```

Apply via JavaScript:

```tsx
document.documentElement.classList.add('theme-ocean');
```

## Best Practices

### ✅ DO

- Always use theme tokens for colors
- Use semantic color names (`primary`, `destructive`, not `blue`, `red`)
- Test both light and dark modes
- Ensure sufficient color contrast (WCAG AA minimum)
- Use `cn()` utility for conditional classes
- Leverage Tailwind's responsive utilities

### ❌ DON'T

- Hardcode color values (`bg-blue-500`, `text-red-600`)
- Use arbitrary values for colors (`bg-[#3b82f6]`)
- Mix theme tokens with hardcoded colors
- Override theme colors with inline styles
- Forget to test dark mode

## Responsive Design

All components use mobile-first responsive design:

```tsx
<div className="
  px-4              // Mobile: 1rem padding
  sm:px-6           // Small screens: 1.5rem
  lg:px-8           // Large screens: 2rem
  grid
  grid-cols-1       // Mobile: 1 column
  md:grid-cols-2    // Medium: 2 columns
  lg:grid-cols-3    // Large: 3 columns
">
```

### Breakpoints

- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

## Accessibility

### Focus States

All interactive elements have visible focus states:

```css
:focus-visible {
  @apply outline-none ring-2 ring-ring ring-offset-2;
}
```

### Motion Reduction

Animations respect user preferences:

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

### Color Contrast

All color combinations meet WCAG AA standards:
- Normal text: 4.5:1 minimum
- Large text: 3:1 minimum
- UI components: 3:1 minimum

## Utilities

### `cn()` - Class Name Merger

```tsx
import { cn } from "@/lib/utils";

cn("base", "classes", condition && "conditional")
// Handles conflicts, removes duplicates
```

### Component Patterns

```tsx
// Forwarding refs with theme classes
const Component = React.forwardRef<HTMLDivElement, Props>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("bg-background text-foreground", className)}
      {...props}
    />
  )
);
```

## Troubleshooting

### Colors not updating

1. Check CSS variable names match between `globals.css` and `tailwind.config.ts`
2. Ensure HSL format is correct (no `hsl()` wrapper in variables)
3. Restart dev server after config changes

### Dark mode not working

1. Verify `darkMode: "class"` in `tailwind.config.ts`
2. Check `.dark` class is applied to `<html>` element
3. Ensure dark mode variables are defined in `globals.css`

### TypeScript errors

1. Run `npm install` to ensure all dependencies are installed
2. Check `@/*` path alias is configured in `tsconfig.json`

## Examples

See `app/page.tsx` for comprehensive examples of:
- Responsive layouts
- Theme-aware components
- Button variants
- Card compositions
- Form inputs
- Navigation patterns

## Resources

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [CSS Variables Guide](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
- [WCAG Contrast Guidelines](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html)
