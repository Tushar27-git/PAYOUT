# Quick CSS Reference - Solid Matte Theme

## 🎨 Color Classes (Tailwind)

### Backgrounds
```css
bg-primary-red        /* #E50914 - Bright Red */
bg-secondary-blue     /* #0047FF - Bright Blue */
bg-accent-purple      /* #B794F4 - Pale Purple */

bg-dark-900          /* #0A0A0B - Body background */
bg-dark-800          /* #161618 - Cards */
bg-dark-700          /* #1C1C1E - Charts */
bg-dark-600          /* #2D2D30 - Dividers */
bg-dark-500          /* #3D3D40 - Hover states */
```

### Text Colors
```css
text-text-primary    /* #FFFFFF - White headers */
text-text-secondary  /* #8E8E93 - Grey subtext */

text-primary-red     /* #E50914 */
text-secondary-blue  /* #0047FF */
text-accent-purple   /* #B794F4 */
```

### Borders
```css
border-dark-600      /* #2D2D30 - Standard border */
border-dark-500      /* #3D3D40 - Hover border */
```

---

## 🔘 Button Classes

### Primary Button (Bright Red)
```html
<button class="btn-primary">
  Action Button
</button>
```
**Output:** Solid red (#E50914) → Hover: darker red (#B8070F)

### Secondary Button (Bright Blue)
```html
<button class="btn-secondary">
  Info Button
</button>
```
**Output:** Solid blue (#0047FF) → Hover: darker blue (#0038CC)

### Tertiary Button (Pale Purple)
```html
<button class="btn-tertiary">
  Decorative Button
</button>
```
**Output:** Solid purple (#B794F4) → Hover: darker purple (#9E7BE8)

---

## 📦 Card Component

```html
<div class="card">
  <!-- Content here -->
</div>
```

**Renders:**
- Background: #161618
- Border: 1px solid #2D2D30
- Padding: 1.5rem (24px)
- Border radius: 0.5rem (8px)
- Hover: border color changes to #3D3D40

---

## 📊 Progress Bars

### Solid Red Progress
```html
<div class="progress-bar">
  <div class="progress-fill-red" style="width: 75%"></div>
</div>
```

### Solid Blue Progress
```html
<div class="progress-bar">
  <div class="progress-fill-blue" style="width: 60%"></div>
</div>
```

### Solid Purple Progress
```html
<div class="progress-bar">
  <div class="progress-fill-purple" style="width: 45%"></div>
</div>
```

---

## 📈 Chart Container

```html
<div class="chart-container">
  <!-- Chart/graph here -->
</div>
```

**Renders:**
- Background: #1C1C1E (solid dark)
- Border: 1px solid #2D2D30
- Padding: 1rem (16px)
- Border radius: 0.5rem (8px)

---

## 🧭 Navigation Active State

```html
<Link 
  href="/dashboard" 
  class="nav-active"
>
  Dashboard
</Link>
```

**Renders:**
- Background: #E50914 (solid bright red)
- Text: #FFFFFF (white)
- No gradient, no glow

---

## 📝 Input Fields

```html
<input 
  type="text" 
  class="input-field" 
  placeholder="Enter value..."
/>
```

**Renders:**
- Background: #1C1C1E
- Border: 1px solid #2D2D30
- Focus: 2px solid #E50914 ring (NO glow)
- Placeholder: #8E8E93

---

## 🏷️ Badge Examples

### Boosted Badge
```html
<span class="px-3 py-1 bg-primary-red text-white text-xs font-semibold rounded-full">
  BOOSTED
</span>
```

### Tag Badge
```html
<span class="px-3 py-1 bg-dark-600 text-gray-300 text-xs rounded-full">
  FinTech
</span>
```

---

## 🎯 Common Patterns

### Hero Heading (Solid Red Text)
```html
<h1 class="text-4xl font-bold text-primary-red">
  PayOut
</h1>
```

### Subheading (Cool Grey)
```html
<p class="text-text-secondary">
  Connect startups with investors
</p>
```

### Action Link (Solid Red Button Style)
```html
<a 
  href="/dashboard" 
  class="px-6 py-3 bg-primary-red text-white rounded-lg hover:bg-primary-red-dark transition-colors"
>
  Get Started
</a>
```

### Info Box
```html
<div class="bg-dark-700 border border-dark-600 rounded-lg p-4">
  <h3 class="text-white font-semibold mb-2">Information</h3>
  <p class="text-text-secondary text-sm">Details here...</p>
</div>
```

---

## ⚠️ What NOT to Use

### ❌ AVOID These Classes:
```css
/* NEVER use these - they will be overridden */
bg-gradient-to-r
bg-gradient-to-br
shadow-lg
hover:shadow-lg
blur
backdrop-blur
```

### ✅ Use Instead:
```css
/* Use solid colors */
bg-primary-red       /* Instead of bg-gradient-to-r from-red... */
bg-secondary-blue    /* Instead of bg-gradient-to-r from-blue... */
```

---

## 🔧 Custom Overrides

If you need to create a new component with the solid theme:

### Custom Button Example
```html
<button class="
  px-6 py-3 
  bg-primary-red 
  text-white 
  font-semibold 
  rounded-lg 
  hover:bg-primary-red-dark 
  transition-colors 
  duration-200
">
  Custom Button
</button>
```

### Custom Card Example
```html
<div class="
  bg-dark-800 
  rounded-lg 
  p-6 
  border 
  border-dark-600 
  hover:border-dark-500 
  transition-colors
">
  <h3 class="text-white font-bold mb-2">Card Title</h3>
  <p class="text-text-secondary">Card content...</p>
</div>
```

---

## 📐 Layout Utilities

### Spacing Scale (Use Tailwind defaults)
```css
p-4   /* padding: 1rem (16px) */
p-6   /* padding: 1.5rem (24px) */
m-4   /* margin: 1rem (16px) */
gap-4 /* grid/flex gap: 1rem (16px) */
```

### Common Layouts
```html
<!-- Centered content -->
<div class="max-w-7xl mx-auto px-4">
  <!-- Content -->
</div>

<!-- Two-column grid -->
<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
  <!-- Items -->
</div>

<!-- Flex row with gap -->
<div class="flex items-center gap-4">
  <!-- Items -->
</div>
```

---

## 🎨 Color Palette Quick Copy

```javascript
// Copy this for reference
const colors = {
  brightRed: '#E50914',      // Primary action
  brightBlue: '#0047FF',     // Secondary/info
  palePurple: '#B794F4',     // Decorative
  deepCharcoal: '#0A0A0B',   // Body background
  cardSurface: '#161618',    // Cards
  chartBg: '#1C1C1E',        // Charts
  divider: '#2D2D30',        // Borders
  hover: '#3D3D40',          // Hover states
  white: '#FFFFFF',          // Headers
  coolGrey: '#8E8E93',       // Subtext
};
```

---

## 🚀 Usage Examples

### Full Card Component
```html
<div class="card">
  <!-- Header -->
  <div class="flex items-start justify-between mb-4">
    <h3 class="text-xl font-bold text-white">Startup Name</h3>
    <span class="px-3 py-1 bg-primary-red text-white text-xs font-semibold rounded-full">
      BOOSTED
    </span>
  </div>

  <!-- Description -->
  <p class="text-text-secondary text-sm mb-4">
    Brief description of the startup...
  </p>

  <!-- Progress -->
  <div class="mb-4">
    <div class="flex justify-between text-sm mb-2">
      <span class="text-text-secondary">Funding Progress</span>
      <span class="text-white font-semibold">$2.5M / $5.0M</span>
    </div>
    <div class="progress-bar">
      <div class="progress-fill-red" style="width: 50%"></div>
    </div>
  </div>

  <!-- Action Button -->
  <button class="btn-primary w-full">
    View Details
  </button>
</div>
```

### Navigation Item (Active State)
```html
<Link 
  href="/dashboard" 
  class="flex items-center gap-3 px-4 py-3 rounded-lg nav-active"
>
  <svg class="w-5 h-5" fill="none" stroke="currentColor">
    <!-- Icon SVG -->
  </svg>
  <span class="font-medium">Dashboard</span>
</Link>
```

---

## 📱 Responsive Design

Use Tailwind's responsive prefixes as normal:

```html
<div class="
  p-4 md:p-6 lg:p-8
  bg-dark-800 
  rounded-lg
">
  <!-- Responsive padding -->
</div>

<button class="
  w-full md:w-auto
  btn-primary
">
  <!-- Full width on mobile, auto on desktop -->
</button>
```

---

**Quick Reference Complete!** 🎉

Copy and paste these patterns to build new components with the solid matte theme.
