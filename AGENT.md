# Agent Rules

1. **Responsiveness**: Every design change or new component must be fully responsive across all screen sizes — mobile (320px+), tablet (768px+), and desktop (1024px+). Use fluid layouts and relative units.

2. **Maximum Width**: The maximum width for the main content area must be constrained to **1400px** and centered on the screen.

3. **Flat Design (No Shadows)**: **NEVER** use `box-shadow`, `text-shadow`, or `filter: drop-shadow()`. Use clean borders (`1px solid var(--border)`) and white space for separation. The design must be flat and minimalist.

4. **CSS Over Inline Styles**: All styling must be written in CSS — never use inline `style` attributes or props. Use CSS variables, nesting, and mixins to keep styles organized and maintainable.