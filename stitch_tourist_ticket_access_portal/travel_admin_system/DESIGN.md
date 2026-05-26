---
name: Travel Admin System
colors:
  surface: '#f7f9ff'
  surface-dim: '#d7dae0'
  surface-bright: '#f7f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f4fa'
  surface-container: '#ebeef4'
  surface-container-high: '#e5e8ee'
  surface-container-highest: '#dfe3e8'
  on-surface: '#181c20'
  on-surface-variant: '#414754'
  inverse-surface: '#2d3135'
  inverse-on-surface: '#eef1f7'
  outline: '#727785'
  outline-variant: '#c1c6d6'
  surface-tint: '#005bc0'
  primary: '#005bbf'
  on-primary: '#ffffff'
  primary-container: '#1a73e8'
  on-primary-container: '#ffffff'
  inverse-primary: '#adc7ff'
  secondary: '#405f8f'
  on-secondary: '#ffffff'
  secondary-container: '#a9c8fe'
  on-secondary-container: '#345382'
  tertiary: '#006d2c'
  on-tertiary: '#ffffff'
  tertiary-container: '#008939'
  on-tertiary-container: '#ffffff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc7ff'
  on-primary-fixed: '#001a41'
  on-primary-fixed-variant: '#004493'
  secondary-fixed: '#d6e3ff'
  secondary-fixed-dim: '#a9c8fe'
  on-secondary-fixed: '#001b3c'
  on-secondary-fixed-variant: '#274775'
  tertiary-fixed: '#89fa9b'
  tertiary-fixed-dim: '#6ddd81'
  on-tertiary-fixed: '#002108'
  on-tertiary-fixed-variant: '#005320'
  background: '#f7f9ff'
  on-background: '#181c20'
  surface-variant: '#dfe3e8'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  container-max: 1440px
  gutter: 24px
---

## Brand & Style
The design system is engineered for high-efficiency administrative environments where precision, security, and clarity are paramount. The brand personality is authoritative yet accessible, focusing on reducing the cognitive load of travel agents and administrators managing complex booking data.

The style is **Corporate / Modern**, characterized by a rigorous adherence to a 4px grid, ample whitespace to prevent information density fatigue, and a systematic approach to visual hierarchy. The UI evokes a sense of "calm control," ensuring that critical data points are immediately identifiable without overwhelming the user.

## Colors
The color palette is rooted in "Trustworthy Blue" to reinforce the secure nature of financial transactions and ticket processing. 

- **Primary Blue (#1a73e8):** Reserved for primary actions, active states, and critical navigation links.
- **Secondary Navy (#062e5b):** Used for sidebars and headers to provide a strong structural anchor and professional contrast.
- **Success Green (#34a853):** Used specifically for "Confirmed" or "Paid" ticket statuses.
- **Neutral Grays:** A tiered gray scale is used for borders (#dadce0), secondary text (#5f6368), and subtle background surfaces (#f8f9fa).

## Typography
This design system utilizes **Inter** for all roles to leverage its exceptional legibility at small sizes—crucial for data-heavy ticket tables. 

The hierarchy is strictly defined:
- **Headlines:** Use tighter letter spacing and semi-bold weights to create a strong visual anchor for page titles.
- **Labels:** Utilize uppercase and increased letter spacing for table headers and metadata to distinguish them from editable user data.
- **Body:** Set at 14px for standard administration tasks to maximize information density while maintaining readability.

## Layout & Spacing
The layout follows a **Fixed Grid** model for desktop to ensure data columns remain predictable and scannable. 

- **Desktop (1280px+):** 12-column grid with 24px gutters. A fixed sidebar (256px) is used for primary navigation.
- **Tablet (768px - 1279px):** 8-column grid with 16px gutters. Sidebar collapses into an icon-only rail or a hamburger menu.
- **Mobile (<767px):** Single column fluid layout with 16px side margins. 

A consistent 8px/4px "soft grid" is used for internal component spacing to maintain mathematical harmony across the UI.

## Elevation & Depth
Elevation is used sparingly to maintain a minimalist, flat aesthetic that feels modern and lightweight.

1.  **Level 0 (Base):** Background color (#f8f9fa). Used for the main application canvas.
2.  **Level 1 (Card/Surface):** White background with a 1px solid border (#dadce0). This is the primary container for data tables and forms.
3.  **Level 2 (Overlay/Dropdown):** White background with a subtle ambient shadow (0px 4px 12px rgba(0, 0, 0, 0.08)). Used for tooltips, date pickers, and user menus.
4.  **Level 3 (Modals):** High-diffusion shadow (0px 12px 32px rgba(0, 0, 0, 0.12)) to focus the user's attention during critical ticket editing or deletion.

## Shapes
The design system employs a **Rounded** shape language to soften the industrial nature of administrative software.

- **Components (Buttons, Inputs):** 8px (0.5rem) corner radius.
- **Containers (Cards, Modals):** 12px (0.75rem) to 16px (1rem) corner radius for a distinct container separation.
- **Status Badges:** Fully rounded (pill-shaped) to distinguish them from interactive buttons.

## Components

### Buttons
- **Primary:** Solid #1a73e8 with white text. 8px border radius. Focused state includes a 2px offset ring.
- **Secondary:** White background with a 1px #dadce0 border. Used for "Cancel" or "Export" actions.
- **Ghost:** No border or background. Used for low-priority actions in table rows.

### Input Fields
- Fields must include a 16px left-aligned icon (e.g., magnifying glass for search, calendar for date) to assist in quick visual scanning.
- Border color shifts from #dadce0 (Default) to #1a73e8 (Active).
- Error states use #d93025 (Red) for both border and helper text.

### Data Tables
- Header row uses a light gray background (#f1f3f4) and `label-md` typography.
- Row hover state: #f8f9fa.
- Horizontal dividers only; remove vertical borders to enhance readability across the row.

### Status Chips
- Small, pill-shaped indicators. 
- Colors: `Paid` (Green), `Pending` (Yellow/Orange), `Cancelled` (Gray). Text weight should be 600 for contrast against the light background tint.

### Cards
- White surface, 1px border.
- Header section of cards should use a 16px padding and a subtle bottom divider to separate titles from the main content.