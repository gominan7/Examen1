---
name: Aeronautical Precision
colors:
  surface: '#f9f9fc'
  surface-dim: '#dadadc'
  surface-bright: '#f9f9fc'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f6'
  surface-container: '#eeeef0'
  surface-container-high: '#e8e8ea'
  surface-container-highest: '#e2e2e5'
  on-surface: '#1a1c1e'
  on-surface-variant: '#43474e'
  inverse-surface: '#2f3133'
  inverse-on-surface: '#f0f0f3'
  outline: '#74777f'
  outline-variant: '#c4c6cf'
  surface-tint: '#476083'
  primary: '#000613'
  on-primary: '#ffffff'
  primary-container: '#001f3f'
  on-primary-container: '#6f88ad'
  inverse-primary: '#afc8f0'
  secondary: '#5b5f62'
  on-secondary: '#ffffff'
  secondary-container: '#dde0e4'
  on-secondary-container: '#5f6367'
  tertiary: '#000512'
  on-tertiary: '#ffffff'
  tertiary-container: '#001e41'
  on-tertiary-container: '#6487bf'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d4e3ff'
  primary-fixed-dim: '#afc8f0'
  on-primary-fixed: '#001c3a'
  on-primary-fixed-variant: '#2f486a'
  secondary-fixed: '#e0e3e7'
  secondary-fixed-dim: '#c3c7cb'
  on-secondary-fixed: '#181c1f'
  on-secondary-fixed-variant: '#43474b'
  tertiary-fixed: '#d5e3ff'
  tertiary-fixed-dim: '#a7c8ff'
  on-tertiary-fixed: '#001b3c'
  on-tertiary-fixed-variant: '#1f477b'
  background: '#f9f9fc'
  on-background: '#1a1c1e'
  surface-variant: '#e2e2e5'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-xl-mobile:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1280px
  gutter: 24px
  margin-desktop: 64px
  margin-mobile: 20px
---

## Brand & Style

The design system is anchored in the concept of "Effortless Exploration." It targets a sophisticated traveler who values precision, reliability, and clarity over decorative flair. The aesthetic is a refined hybrid of **Minimalism** and **Modern Corporate** design, drawing heavily from contemporary Material Design principles to ensure functional clarity.

The emotional response should be one of immediate trust and calm. By utilizing expansive white space and a restricted, high-contrast color palette, the UI directs focus entirely toward the travel imagery and destination data. Every element is intentional, removing visual noise to facilitate a seamless booking and discovery experience.

## Colors

The palette is strictly curated to evoke professional authority and cleanliness.

*   **Primary (Corporate Navy):** Used for core branding, primary actions, and critical navigation elements. It provides the "anchor" for the visual hierarchy.
*   **Secondary (Cool Gray):** A soft, blue-tinted neutral used for subtle backgrounds and structural dividers to prevent the interface from feeling "stark."
*   **Neutral (Deep Charcoal):** Reserved for body text and iconography to ensure WCAG AA accessibility against white backgrounds.
*   **Surface:** The primary background is a pure, clean white (#FFFFFF) to maximize the "breathability" of the layout.

Interactive states (hover/active) should utilize subtle opacity shifts of the primary navy rather than introducing new hues.

## Typography

This design system utilizes **Inter** exclusively to maintain a systematic, utilitarian aesthetic. The type scale is designed for high legibility at a glance, essential for travel itineraries and pricing tables.

Headlines use a tighter letter-spacing and heavier weights to create a sense of stature. Body text maintains a generous line height (1.5x or greater) to facilitate long-form reading of destination descriptions. Small labels and "breadcrumbs" utilize uppercase styling with increased letter-spacing to provide a modern, navigational feel.

## Layout & Spacing

The layout follows a **Fixed Grid** model for desktop to maintain a premium, editorial feel, transitioning to a fluid model for mobile devices.

*   **Grid:** A 12-column system is used for desktop (1280px max-width). Elements should generally span 3, 4, 6, or 12 columns.
*   **Rhythm:** An 8px linear scale governs all padding and margins. Generous vertical "breathing room" (64px - 128px) is required between major sections to prevent information density from overwhelming the user.
*   **Mobile Adaption:** On mobile, margins shrink to 20px, and gutters reduce to 16px. All multi-column cards reflow into a single-column vertical stack to ensure touch-target sizing remains generous.

## Elevation & Depth

Visual hierarchy is established through **Ambient Shadows** and **Tonal Layers**, avoiding harsh borders.

1.  **Level 0 (Base):** Pure white background for the primary canvas.
2.  **Level 1 (Subtle Inset):** Used for input fields and search bars, utilizing a soft inner shadow or 1px stroke in #E6E9ED to create a "contained" feel.
3.  **Level 2 (Cards):** Destination and itinerary cards use a very soft, diffused shadow (Blur: 20px, Y: 4px, Color: #001F3F at 4% opacity). This creates a lift that feels "airy" rather than heavy.
4.  **Level 3 (Modals/Navigation):** Floating elements use a more pronounced shadow (Blur: 40px, Y: 12px, Color: #001F3F at 8% opacity) to clearly separate interactive overlays from the content below.

## Shapes

The shape language is consistently **Rounded**, striking a balance between the rigidity of corporate design and the approachability of a travel brand. 

A base radius of `0.5rem (8px)` is applied to buttons, input fields, and small UI components. Larger containers, such as destination cards and hero image containers, utilize `rounded-lg (1rem / 16px)` to soften the overall visual impact of the photography. Full-pill shapes are reserved exclusively for "Tags" or "Status Chips" (e.g., "Available," "Last Minute").

## Components

### Buttons
*   **Primary:** Solid Corporate Navy background with White text. 8px border radius. Subtle lift on hover.
*   **Secondary:** White background with a 1.5px Corporate Navy border. For low-priority actions.
*   **Ghost:** Transparent background with Navy text; used for secondary navigation in headers.

### Input Fields & Search
*   Search bars are large (min-height: 56px) with a Level 1 elevation. 
*   Placeholders use a soft gray (#A0A0A0) while active text is Navy.
*   Focus states are indicated by a 2px solid Navy border.

### Destination Cards
*   Image-led with a 16px radius.
*   The content area below the image uses `body-md` for descriptions and `label-sm` for pricing.
*   Subtle hover effect: The card should lift (Level 3 shadow) and the image should scale slightly (1.05x).

### Chips & Badges
*   Used for "Duration," "Category," or "Rating."
*   Pill-shaped with a light tint of the primary color (opacity 10%) and Navy text.

### Progress Indicators (Booking Flow)
*   Linear, minimalist steps using Navy for completed states and Cool Gray for upcoming steps. No icons; numbers and labels only.