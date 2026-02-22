# Calendar Theme Customization Guide

## ✅ Solution: Use `map-merge()` to Include Calendar Variables

The library exports `$calendar-theme-variables` map that you can merge into your custom theme using SCSS's `map-merge()` function. **No copying required!**

### Quick Start: Use Default Theme (No Config)

```typescript
// app.config.ts
@ApplicationConfig({
  providers: [
    importProvidersFrom(
      NbThemeModule.forRoot({ name: 'default' })  // ✅ Works - includes calendar colors
    )
  ]
})
```

### Custom Theme: Use `map-merge()` Pattern

**Problem:** If you create a custom theme without calendar variables, calendar colors won't work.

**Solution:** Use `map-merge()` to merge calendar variables with your custom colors:

```scss
// app/themes/my-theme.scss

@use '@nebular/theme/styles/theming' as *;
@use '@0z6sw/rezervacie-calendar/styles' as calendar;  // ← Import library

$nb-themes: nb-register-theme(
    map-merge(calendar.$calendar-theme-variables, (  // ← Merge maps
        // Your custom app colors
        color-primary-500: #my-primary,
        color-success-500: #my-success,
        color-danger-500: #my-danger,
        // ... other colors ...
    )),
    my-custom-theme,
    default  // Inherit other Nebular variables
);
```

Then use it:
```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    importProvidersFrom(
      NbThemeModule.forRoot({ name: 'my-theme' })  // ✅ Calendar colors work!
    )
  ]
};
```

## Why Use `map-merge()`?

Nebular themes **don't merge** - the second `nb-register-theme()` call with the same name overwrites the first. 

**The `map-merge()` pattern is the clean solution:**

❌ **This causes conflicts:**
```scss
// Library registers 'default' theme with calendar vars
$nb-themes: nb-register-theme((...calendar vars...), default, default);

// Your app overwrites 'default' theme
$nb-themes: nb-register-theme((...your vars...), default, default);
// Result: Calendar variables lost!
```

✅ **This works perfectly:**
```scss
// Your app creates a DIFFERENT named theme
$nb-themes: nb-register-theme(
    map-merge(calendar.$calendar-theme-variables, (  // ← Merge, don't copy!
        color-primary-500: #custom,
        // ... your colors ...
    )),
    my-custom-theme,  // ← Different name, no conflicts!
    default
);
// Result: Calendar variables + your custom colors!
```

**Key benefits:**
- 🎯 No copying large variable lists
- 🔄 If library updates calendar variables, your theme auto-inherits them
- 🚫 Zero naming conflicts (your theme ≠ library's 'default' theme)
- ✅ Clean, maintainable code

## Custom Calendar Colors

To override calendar colors in your custom theme:

```scss
@use '@nebular/theme/styles/theming' as *;
@use '@0z6sw/rezervacie-calendar/styles' as calendar;

// Create a custom map with overridden calendar colors
$my-calendar-colors: (
    calendar-cell-selected-background-color-green: #2ecc71,
    calendar-cell-selected-background-color-red: #e74c3c,
    calendar-cell-selected-background-color-yellow: #f39c12,
    calendar-cell-selected-background-color-blue: #3498db,
    calendar-cell-selected-hover-background-color-green: #27ae60,
    calendar-cell-selected-hover-background-color-red: #c0392b,
    calendar-cell-selected-hover-background-color-yellow: #d68910,
    calendar-cell-selected-hover-background-color-blue: #2980b9,
    calendar-cell-selected-hover-border-color-green: #27ae60,
    calendar-cell-selected-hover-border-color-red: #c0392b,
    calendar-cell-selected-hover-border-color-yellow: #d68910,
    calendar-cell-selected-hover-border-color-blue: #2980b9,
);

$nb-themes: nb-register-theme(
    map-merge($my-calendar-colors, (
        color-primary-500: #my-primary,
        color-success-500: #my-success,
        // ... your app colors ...
    )),
    my-custom-theme,
    default
);
```

## Multiple Themes (Light/Dark)

Register different themes with different calendar colors using `map-merge()`:

```scss
@use '@nebular/theme/styles/theming' as *;
@use '@0z6sw/rezervacie-calendar/styles' as calendar;

// Light variant
$light-calendar-colors: (
    calendar-cell-selected-background-color-green: #4caf50,
    calendar-cell-selected-background-color-red: #f44336,
    // ... override other colors as needed ...
);

$light-theme: nb-register-theme(
    map-merge(
        map-merge(calendar.$calendar-theme-variables, $light-calendar-colors),
        (
            color-primary-500: #1976d2,
            // ... other app colors ...
        )
    ),
    light-theme,
    default
);

// Dark variant
$dark-calendar-colors: (
    calendar-cell-selected-background-color-green: #66bb6a,
    calendar-cell-selected-background-color-red: #ef5350,
    // ... override other colors as needed ...
);

$dark-theme: nb-register-theme(
    map-merge(
        map-merge(calendar.$calendar-theme-variables, $dark-calendar-colors),
        (
            color-primary-500: #90caf9,
            // ... other app colors ...
        )
    ),
    dark-theme,
    dark
);
```

Switch themes at runtime:
```typescript
private themeService = inject(NbThemeService);

switchToDarkTheme() {
  this.themeService.changeTheme('dark-theme');
}
```

## Available Calendar Variables (Exported from Library)

These are automatically included when you use `map-merge(calendar.$calendar-theme-variables, ...)`:

```scss
$calendar-theme-variables: (
    calendar-cell-selected-background-color-green: color-success-500,
    calendar-cell-selected-background-color-red: color-danger-500,
    calendar-cell-selected-background-color-yellow: color-warning-500,
    calendar-cell-selected-background-color-blue: color-primary-500,
    calendar-cell-selected-hover-background-color-green: color-success-400,
    calendar-cell-selected-hover-background-color-red: color-danger-400,
    calendar-cell-selected-hover-background-color-yellow: color-warning-400,
    calendar-cell-selected-hover-background-color-blue: color-primary-400,
    calendar-cell-selected-hover-border-color-green: color-success-400,
    calendar-cell-selected-hover-border-color-red: color-danger-400,
    calendar-cell-selected-hover-border-color-yellow: color-warning-400,
    calendar-cell-selected-hover-border-color-blue: color-primary-400,
    header-padding: 0.5rem,
    header-height: 2.5rem,
)
```

**You can:**
- ✅ Use as-is (all colors inherited from library)
- ✅ Override specific colors in your merged map
- ✅ Never worry about naming conflicts (your theme has a different name)

## Summary

| Scenario | How To Use |
|----------|-----------|
| **Use default theme** | `NbThemeModule.forRoot({ name: 'default' })` - works out of box |
| **Create custom theme** | `map-merge(calendar.$calendar-theme-variables, {...custom...})` |
| **Override calendar colors** | Add them to the merged map before the app colors |
| **Multiple theme variants** | Create separate maps, each merges calendar variables |
| **Update library later** | Your theme auto-inherits new calendar variables |

**The pattern: Just `map-merge()`!** No copying, no conflicts. 🎨


By default, the calendar maps to Nebular's standard colors:

- **Green**: `color-success-500` (0-49% booked)
- **Red**: `color-danger-500` (90-100% booked)
- **Yellow**: `color-warning-500` (70-89% booked)
- **Blue**: `color-primary-500` (50-69% booked)

## Customizing Calendar Colors

To customize calendar colors in your consuming application, register a custom theme **before** `@include nb-install()`:

### Method 1: Override Default Theme

```scss
// app/styles.scss or app/themes/custom-calendar-theme.scss

@use '@nebular/theme/styles/theming' as *;
@use '@nebular/theme/styles/globals' as *;
@use '@0z6sw/rezervacie-calendar/styles' as calendar;

// Register your custom calendar colors
$nb-themes: nb-register-theme(
    (
        // Custom calendar colors (completely independent of Nebular)
        calendar-cell-selected-background-color-green: #2ecc71,  // Your green
        calendar-cell-selected-background-color-red: #e74c3c,    // Your red
        calendar-cell-selected-background-color-yellow: #f39c12,  // Your yellow
        calendar-cell-selected-background-color-blue: #3498db,    // Your blue
        calendar-cell-selected-hover-background-color-green: #27ae60,
        calendar-cell-selected-hover-background-color-red: #c0392b,
        calendar-cell-selected-hover-background-color-yellow: #d68910,
        calendar-cell-selected-hover-background-color-blue: #2980b9,
        calendar-cell-selected-hover-border-color-green: #27ae60,
        calendar-cell-selected-hover-border-color-red: #c0392b,
        calendar-cell-selected-hover-border-color-yellow: #d68910,
        calendar-cell-selected-hover-border-color-blue: #2980b9,
    ),
    custom-calendar,
    default
);

// Now install your theme
@include nb-install() {
    @include nb-theme-global();
}
```

### Method 2: Extend Nebular Theme with Calendar Colors

```scss
// app/themes/extended-dark.scss

@use '@nebular/theme/styles/theming' as *;

// First extend the dark theme
$dark-theme: nb-register-theme(
    (
        // Nebular colors...
    ),
    dark-extended,
    dark
);

// Then override calendar colors
$final-theme: nb-register-theme(
    (
        calendar-cell-selected-background-color-green: #00d084,
        calendar-cell-selected-background-color-red: #ff3860,
        calendar-cell-selected-background-color-yellow: #ffdd57,
        calendar-cell-selected-background-color-blue: #0096ff,
        // ... hover colors ...
    ),
    dark-with-calendar,
    dark-extended
);
```

### Method 3: Per-Theme Customization

If you want different calendar colors per theme:

```scss
// app/styles.scss

@use '@nebular/theme/styles/theming' as *;
@use '@nebular/theme/styles/globals' as *;
@use '@0z6sw/rezervacie-calendar/styles' as calendar;

// Light theme with light calendar colors
$light-calendar: nb-register-theme(
    (
        calendar-cell-selected-background-color-green: #4caf50,
        calendar-cell-selected-background-color-red: #f44336,
        calendar-cell-selected-background-color-yellow: #ff9800,
        calendar-cell-selected-background-color-blue: #2196f3,
        // ...hover colors...
    ),
    light-calendar,
    default
);

// Dark theme with dark calendar colors
$dark-calendar: nb-register-theme(
    (
        calendar-cell-selected-background-color-green: #66bb6a,
        calendar-cell-selected-background-color-red: #ef5350,
        calendar-cell-selected-background-color-yellow: #ffca28,
        calendar-cell-selected-background-color-blue: #42a5f5,
        // ...hover colors...
    ),
    dark-calendar,
    dark
);

@include nb-install() {
    @include nb-theme-global();
}
```

## Available Calendar Theme Variables

```scss
// Background colors
calendar-cell-selected-background-color-green
calendar-cell-selected-background-color-red
calendar-cell-selected-background-color-yellow
calendar-cell-selected-background-color-blue

// Hover background colors (used on :hover)
calendar-cell-selected-hover-background-color-green
calendar-cell-selected-hover-background-color-red
calendar-cell-selected-hover-background-color-yellow
calendar-cell-selected-hover-background-color-blue

// Border colors
calendar-cell-selected-hover-border-color-green
calendar-cell-selected-hover-border-color-red
calendar-cell-selected-hover-border-color-yellow
calendar-cell-selected-hover-border-color-blue

// Other variables
header-padding    // Default: 0.5rem
header-height     // Default: 2.5rem
```

## Notes

✅ Calendar colors are **completely independent** of Nebular theme colors  
✅ You can customize them **without affecting** the rest of your app  
✅ The library uses `nb-theme()` internally, so overrides work automatically  
✅ All standard Nebular themes (default, dark, cosmic, corporate) work out of the box  

## Feature: Runtime Color Changes

To allow users to change calendar colors at runtime (future feature):

```typescript
// In a service or component
private themeService = inject(NbThemeService);

changeCalendarColors(colorScheme: string) {
    this.themeService.changeTheme(`${colorScheme}-calendar`);
}
```
