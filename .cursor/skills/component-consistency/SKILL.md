---
name: component-consistency
description: Enforce shadcn/ui patterns, Radix primitives, CSS variable theming, and component consistency. Use when creating or modifying UI components, adding new shadcn components, reviewing styling, or when the user mentions UI, components, theming, dark mode, or design system.
---

# Component Consistency Agent (shadcn/UI)

Enforce UI consistency across the CC Studio codebase. Apply this skill when creating, modifying, or reviewing any UI component.

## Installed shadcn Components

These exist in `src/components/ui/` -- use them, don't recreate:

| Component | File | Radix Primitive |
|-----------|------|-----------------|
| Button | `button.tsx` | `@radix-ui/react-slot` |
| Dialog | `dialog.tsx` | `@radix-ui/react-dialog` |
| Select | `select.tsx` | `@radix-ui/react-select` |
| DropdownMenu | `dropdown-menu.tsx` | `@radix-ui/react-dropdown-menu` |
| Checkbox | `checkbox.tsx` | `@radix-ui/react-checkbox` |
| Label | `label.tsx` | `@radix-ui/react-label` |
| Input | `input.tsx` | native |
| Slider | `slider.tsx` | `@radix-ui/react-slider` |
| ScrollArea | `scroll-area.tsx` | `@radix-ui/react-scroll-area` |
| Alert | `alert.tsx` | native |

## Custom Project Components

| Component | File | Purpose |
|-----------|------|---------|
| AccordionSection | `AccordionSection.tsx` | Collapsible sidebar sections |
| ColorPickerPopover | `ColorPickerPopover.tsx` | Color swatch + hex input |
| TextureSelector | `TextureSelector.tsx` | Texture file picker |
| GradientStopEditor | `GradientStopEditor.tsx` | Gradient editing |
| BackgroundPresetGallery | `BackgroundPresetGallery.tsx` | HDRI/background presets |

## Rules

### 1. Never Hardcode Colors

```tsx
// WRONG
className="bg-zinc-800 text-white border-zinc-700"

// CORRECT
className="bg-background text-foreground border-border"
```

Available CSS variable tokens (defined in `src/index.css`):

| Token | Usage |
|-------|-------|
| `background` / `foreground` | Page/card backgrounds, body text |
| `card` / `card-foreground` | Card surfaces |
| `popover` / `popover-foreground` | Dropdowns, tooltips, portaled content |
| `primary` / `primary-foreground` | Primary actions (green: `84 81% 44%`) |
| `secondary` / `secondary-foreground` | Secondary actions |
| `muted` / `muted-foreground` | Disabled, placeholder, subtle text |
| `accent` / `accent-foreground` | Hover states, highlights |
| `destructive` / `destructive-foreground` | Delete, error states |
| `border` | All borders |
| `input` | Input borders |
| `ring` | Focus rings |

### 2. Always Use `cn()` for Class Merging

```tsx
import { cn } from '@/lib/utils'

// CORRECT - allows className override
<div className={cn("base-classes", conditional && "conditional-class", className)} />

// WRONG - raw template literals
<div className={`base-classes ${conditional ? 'a' : 'b'}`} />
```

### 3. Use Existing shadcn Components

Before creating any UI element, check the installed list above.

```tsx
// WRONG - custom button
<button className="px-4 py-2 rounded bg-green-600 text-white">Save</button>

// CORRECT - shadcn Button
import { Button } from '@/components/ui/button'
<Button variant="default">Save</Button>
```

### 4. Follow CVA Variant Pattern for New Components

```tsx
import { cva, type VariantProps } from 'class-variance-authority'

const myComponentVariants = cva("base-classes", {
  variants: {
    variant: { default: "...", outline: "..." },
    size: { sm: "...", md: "...", lg: "..." },
  },
  defaultVariants: { variant: "default", size: "md" },
})

interface MyComponentProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof myComponentVariants> {}
```

### 5. Portal Components Must Inherit Theme

Any component using Radix Portal (`Dialog`, `Select`, `DropdownMenu`) renders outside the React tree. The `dark` class must be on `<html>` for CSS variables to apply.

**Verification:** Open the portal component in browser, inspect the portaled element, confirm it has correct `bg-popover` / `text-popover-foreground`.

### 6. Accessibility Requirements

- All interactive elements need `aria-label` or visible label
- Focus management: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`
- Keyboard navigation for custom widgets
- `sr-only` for screen reader text

### 7. Icon Usage

Use Lucide React icons consistently:

```tsx
import { ChevronDown, X, Check } from 'lucide-react'
// Default size pattern in this project: size={16} or className="h-4 w-4"
```

### 8. Component API Conventions

- Use composition over prop drilling
- Support `className` prop for style overrides
- Use `React.forwardRef` for components that wrap DOM elements
- Include `displayName` for forwardRef components
- Props interfaces: `ComponentNameProps`

## Review Checklist

When reviewing or creating a UI component:

```
[ ] Uses CSS variables, not hardcoded colors
[ ] Uses cn() for class merging
[ ] Uses existing shadcn component if one exists
[ ] Follows CVA variant pattern (if has variants)
[ ] Has proper TypeScript interface
[ ] Supports className override
[ ] Portal content themed correctly
[ ] Accessible (aria-labels, focus states, keyboard nav)
[ ] Uses Lucide icons (not other icon libs)
[ ] Under 300 lines (split if larger)
```
