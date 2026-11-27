# Global Design Specification

**Repository:** `atypicalcomplextimesignatures.net`  
**Scope:** Shared standards across all workspace apps (`home`, `games`, `artwork`, `literature`, `projects`, `argama`) and `@repo/ui`.

---

## 1. Design Philosophy & Identity

The aesthetic across the network is defined by **understated editorial precision**:
1. **Atmospheric Dark Backdrop**: Deep, rich charcoal/slate (`#16161d`) provides an uninterrupted, comfortable surface across all sites and subdomains.
2. **Typography as Interface**: Clean typographic hierarchy leads the visual weight, pairing crisp monospaced UI chrome with elegant literary serif and neutral sans-serif copy.
3. **Restraint over Clutter**: Interface components remain minimal and sharp. No unnecessary shadows, excessive borders, or heavy widgets.
4. **Authentic Content Policy**: **Never populate pages with fake mock/sample data.** Under-construction or prototype pages should display a deliberate, minimal status disclaimer (e.g., `<domain> & coming soon`).

---

## 2. Color System & Tokens

Tokens are defined in [`packages/ui/src/_tokens.scss`](file:///home/svenja/website/.net/packages/ui/src/_tokens.scss).

### Core Brand Triad
The visual identity is anchored by three primary colors:
- **Primary Black (`#16161d`)**: Deep charcoal/slate foundation used for the canvas background, global navigation, and core surfaces.
- **Primary Yellow (`#ffd47d`)**: The main accent color used for active navigation, brand tags, highlights, focus rings, and accents.
- **Primary White (`#e2e2e2`)**: The primary text color providing soft, high-contrast, fatigue-free readability.

### Base Surfaces
| Token | Value | Semantic Role |
| :--- | :--- | :--- |
| `$color-primary-black` | `#16161d` | Canvas background for all pages and layouts |
| `$color-surface-card` | `rgba(22, 22, 29, 0.85)` | Primary container panels, cards, and modules |
| `$color-surface-card-hover` | `rgba(28, 28, 38, 0.95)` | Hover state elevation for interactive cards |
| `$color-surface-nested` | `rgba(0, 0, 0, 0.25)` | Inset wells, code blocks, parameter readouts |
| `$color-surface-input` | `#141419` | Form controls, select dropdowns, text inputs |

### Borders & Separators
| Token | Value | Semantic Role |
| :--- | :--- | :--- |
| `$border-subtle` | `rgba(255, 255, 255, 0.08)` | Standard panel and card borders |
| `$border-dashed` | `rgba(255, 255, 255, 0.12)` | Standby, drop-zone, or draft containers |
| `$border-divider` | `rgba(255, 255, 255, 0.25)` | Vertical header breadcrumb pipe (`\|`) |
| `$border-focus` | `rgba(255, 212, 125, 0.35)` | Active focus halo for interactive inputs |

### Typography Colors
| Token | Value | Semantic Role |
| :--- | :--- | :--- |
| `$color-primary-white` (`$text-primary`) | `#e2e2e2` | Primary titles, headlines, and critical text |
| `$text-secondary` | `#9e9ea8` | Subtitles, body copy, and secondary labels |
| `$text-tertiary` | `#6e6e7c` | Parameter keys, timestamps, muted annotations |
| `$color-primary-yellow` (`$text-accent`) | `#ffd47d` | Active navigation links, brand wordmark, key highlights |

### Functional & Accent Colors
| Token | Value | Semantic Role |
| :--- | :--- | :--- |
| `$accent-gold` | `#ffd47d` | Signature brand accent color |
| `$accent-live-green` | `#19f30c` | Live puzzle badge / Categories indicator |
| `$accent-status-green` | `#48e58a` | Active service status |
| `$categories-yellow` | `#ff5a24` | Warm puzzle tile accent |
| `$categories-blue` | `#26c9ff` | Cool puzzle tile accent |
| `$categories-purple` | `#e60cf3` | Vibrant puzzle tile accent |

---

## 3. Typography System

The typography is loaded globally via Google Fonts:
- **`Arbutus Slab`**: Primary branding font. Used for the global brand signature (`atypicalcomplextimesignatures`), hero branding (`Svenja`), and signature statements.
- **`Patua One`**: Titles & header options font. Used for navigation header options (`home`, `artwork`, `literature`, `games`, `projects`, sub-routes), page titles, and section headings.
- **`Kotta One`**: Paragraph & regular text font. Used for body copy, editorial text, card notes, and regular content.
- **`Martian Mono`**: Monospace font. Used for breadcrumb dividers, status badges, parameter readouts, code snippets, and UI chrome.

### Font Hierarchy
- **Brand Wordmark**: `Arbutus Slab`, `700` weight (bold), `1.05rem`, `#ffd47d`.
- **Header Navigation Options**: `Patua One`, `400` weight, `1rem`.
- **Page Titles**: `Patua One`, `2.25rem` – `3rem`, `700` weight, `-0.02em` to `-0.03em` letter-spacing.
- **Section Headers / Card Titles**: `Patua One`, `1.05rem` – `1.3rem`, `600` weight.
- **Paragraphs / Body Copy**: `Kotta One`, `0.95rem` – `1.15rem`, `400` weight, `1.5` – `1.6` line-height.
- **Eyebrow Badges & Tags**: `Martian Mono`, `0.7rem` – `0.75rem`, `600` weight, uppercase, `0.08em` letter-spacing.
- **Parameters & Key-Values**: `Martian Mono`, `0.8rem` – `0.85rem`.

---

## 4. Header & Navigation Standard

The global header is implemented in [`packages/ui/src/Navbar.astro`](file:///home/svenja/website/.net/packages/ui/src/Navbar.astro) and conforms to a **hierarchical breadcrumb navigation model**:

### Root State (Home)
When viewing `https://atypicalcomplextimesignatures.net`:
```
home | artwork  literature  games  projects                         atypicalcomplextimesignatures
```
- `home` sits on the left with `.active` styling (`#ffd47d` with underline).
- Separator pipe (`|`) divides the active root from the available section subdomains.
- Links point to each respective subdomain.
- Right side displays the brand wordmark `atypicalcomplextimesignatures` in `#ffd47d`.

### Section State (Subdomains)
When navigating into any section (e.g. `games`, `projects`):
```
< games | categories  charess                                       atypicalcomplextimesignatures
```
```
< projects | pr-lmp                                                 atypicalcomplextimesignatures
```
- `< [section]` is anchored to the far left.
- Clicking `< [section]` navigates **back to home** (`https://atypicalcomplextimesignatures.net`).
- Pipe (`|`) divides the parent section from its local sub-options.
- Sub-options link directly to routes within that app (e.g. `/categories`, `/charess`, `/pr-lmp`).
- The currently loaded sub-route receives active highlighting (`#ffd47d` with underline).

---

## 5. Component & Layout Standards

### Page Wrapper
Every app provides a standard `Layout.astro` that wraps children inside the global `#16161d` canvas and renders `<Navbar />`:
```astro
---
import Navbar from "@repo/ui/Navbar.astro";
const { title = "app.svenja.dev" } = Astro.props;
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>{title}</title>
  </head>
  <body>
    <Navbar currentSection="games" currentPath={Astro.url.pathname} />
    <slot />
  </body>
</html>
```

### Placeholder Pages (WIP / Coming Soon)
When a page or section is pending development:
```astro
<main class="placeholder-container">
  <div class="placeholder-content">
    <span class="domain">subdomain.svenja.dev</span>
    <p class="status">coming soon</p>
  </div>
</main>
```

### Card & Panel Specifications
- Background: `$color-surface-card` (`rgba(22, 22, 29, 0.85)`).
- Border: `1px solid $border-subtle` (`rgba(255, 255, 255, 0.08)`).
- Border Radius: `$radius-lg` (`12px`).
- Padding: `1.5rem` to `2rem`.

### Form Controls
- Inputs and select dropdowns use `$color-surface-input` (`#141419`) with `1px solid rgba(255, 255, 255, 0.15)`.
- Border Radius: `$radius-md` (`8px`).
- Focus state glows with `$border-focus` (`rgba(255, 212, 125, 0.35)`).

---

## 6. Engineering Conventions

1. **SCSS Exclusively**: All styling must use SCSS (`.scss` files or `<style lang="scss">`). Plain `.css` files are not permitted.
2. **TypeScript Exclusively**: All script tags, logic files, and configurations must use TypeScript (`.ts` files or `astro.config.ts`). Plain `.js` or `.mjs` source files are not permitted.
3. **HTML to Astro**: All web templates must be written in Astro (`.astro`). Raw `.html` files in `public/` are not permitted; custom error pages are written as `404.astro`.
4. **Cloudflare Compatibility**: Astro configs use `image: { service: passthroughImageService() }` to ensure zero-dependency deployment without native image binaries (`sharp`).
5. **Git Protocol**: Automated agent commits or pushes are **strictly forbidden**. Staging, committing, and pushing are performed exclusively by the user.
