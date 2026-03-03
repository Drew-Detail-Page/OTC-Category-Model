# Style Guide & UX Design System

This document captures the style and UX elements of the ClientSuccess CRM application for use in creating applications with the same look and feel.

---

## Table of Contents
1. [Color System](#color-system)
2. [Typography](#typography)
3. [Layout & Spacing](#layout--spacing)
4. [Components](#components)
5. [Interactive Patterns](#interactive-patterns)
6. [Icons](#icons)
7. [Responsive Design](#responsive-design)

---

## Color System

### CSS Variables (Root)
```css
:root {
  --color-primary: #0BBBDF;      /* Teal - headers, CTAs, active nav, links */
  --color-accent: #FF9900;       /* Orange - highlights, metrics, attention */
  --color-accent-light: #FFAB40; /* Light orange - secondary accent */
  --color-bg-light: #F2F2F2;     /* Light gray - page backgrounds */
  --color-text: #333333;         /* Dark gray - primary text */
  --color-border: #DDDDDD;       /* Border gray - dividers, borders */
  --color-white: #FFFFFF;        /* White - cards, backgrounds */
  --color-zebra: #F9F9F9;        /* Very light gray - alternating rows */
}
```

### Status Badge Colors
Three-tier status badge system for semantic meaning:

```css
/* Success / Healthy / Active / Low Risk */
.badge-green {
  background-color: #D4EDDA;
  color: #155724;
}

/* Warning / At Risk / Pending / Medium Priority */
.badge-yellow {
  background-color: #FFF3CD;
  color: #856404;
}

/* Critical / Error / High Priority */
.badge-red {
  background-color: #F8D7DA;
  color: #721C24;
}
```

### Workflow Status Badge Colors (Solid)
For workflow states that need higher visibility:

| Status | Background | Text |
|--------|------------|------|
| Sent to Client (Complete) | `#27ae60` | white |
| Ready for Review | `#3498db` | white |
| Needs Finalizing | `#e67e22` | white |
| Pending Data | `#f1c40f` | `#333` |
| Not Started | `#95a5a6` | white |
| Default | `#ecf0f1` | `#333` |

```typescript
const getStatusBadgeStyle = (status: string) => {
  switch (status) {
    case 'Sent to Client': return { bg: '#27ae60', text: 'white' }
    case 'Ready for Review': return { bg: '#3498db', text: 'white' }
    case 'Needs Finalizing': return { bg: '#e67e22', text: 'white' }
    case 'Pending Data': return { bg: '#f1c40f', text: '#333' }
    case 'Not Started': return { bg: '#95a5a6', text: 'white' }
    default: return { bg: '#ecf0f1', text: '#333' }
  }
}
```

### Category Badge Colors
For distinguishing categories/types:

| Category | Background | Text |
|----------|------------|------|
| Type 1 (Week 3) | `#3498db` (Blue) | white |
| Type 2 (Week 6) | `#f39c12` (Orange) | white |
| Type 3 (Week 9) | `#27ae60` (Green) | white |

```typescript
const getWeekBadgeStyle = (type: 'week3' | 'week6' | 'week9') => {
  const colors = {
    week3: { bg: '#3498db', text: 'white' },
    week6: { bg: '#f39c12', text: 'white' },
    week9: { bg: '#27ae60', text: 'white' }
  }
  return colors[type]
}
```

### Urgency Colors
For time-sensitive items:

| Urgency | Background | Text | Border |
|---------|------------|------|--------|
| Overdue | `#ffebee` | `#c62828` | `#ef5350` |
| Today/Tomorrow | `#fff3e0` | `#e65100` | `#ff9800` |
| 2-3 days | `#fffde7` | `#f57f17` | `#fdd835` |
| Normal | transparent | inherit | transparent |

```typescript
const getUrgencyStyle = (daysUntilDue: number) => {
  if (daysUntilDue < 0) return { bg: '#ffebee', text: '#c62828', border: '#ef5350' }
  if (daysUntilDue <= 1) return { bg: '#fff3e0', text: '#e65100', border: '#ff9800' }
  if (daysUntilDue <= 3) return { bg: '#fffde7', text: '#f57f17', border: '#fdd835' }
  return { bg: 'transparent', text: 'inherit', border: 'transparent' }
}
```

---

## Typography

### Font Family
```css
font-family: "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
```

### Font Sizes
| Element | Size | Weight |
|---------|------|--------|
| Page Title | 2rem | 600 |
| Section Header (h4) | 1.25rem | 600 |
| Body Text | 16px (1rem) | 400 |
| Small Text | 0.9rem | 400 |
| Very Small / Labels | 0.85rem | 500 |
| Table Headers | 0.9rem | 600 |
| Buttons | 0.95rem | 400 |

### Text Styling
```css
/* Page Title */
.page-title {
  font-size: 2rem;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 0.5rem;
}

/* Table Headers - Uppercase */
th {
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Muted/Secondary Text */
.muted {
  color: var(--color-text);
  opacity: 0.7;
}
```

---

## Layout & Spacing

### Container
```css
.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}
```

### Page Header
```css
.page-header {
  margin-bottom: 2rem;
}
```

### Spacing Scale
| Size | Value |
|------|-------|
| xs | 0.25rem |
| sm | 0.5rem |
| md | 0.75rem |
| lg | 1rem |
| xl | 1.5rem |
| 2xl | 2rem |

### Grid Layouts
```css
/* Two-column form layout */
display: grid;
grid-template-columns: 1fr 1fr;
gap: 1rem;
```

---

## Components

### Cards
```css
.card {
  background: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: 4px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
```

### Buttons
```css
.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  font-size: 0.95rem;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn:hover {
  opacity: 0.9;
}

.btn-primary {
  background-color: var(--color-primary);
  color: var(--color-white);
}

.btn-secondary {
  background-color: #E0E0E0;
  color: var(--color-text);
}
```

### Badges
```css
.badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 500;
  white-space: nowrap;
  min-width: 80px;
  text-align: center;
}
```

### Tables
```css
.table-container {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  background: var(--color-white);
}

thead {
  background-color: var(--color-bg-light);
  border-bottom: 2px solid var(--color-border);
}

th {
  text-align: left;
  padding: 0.75rem;
  font-weight: 600;
  color: var(--color-text);
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

td {
  padding: 0.75rem;
  border-bottom: 1px solid var(--color-border);
}

/* Zebra striping */
tbody tr:nth-child(even) {
  background-color: var(--color-zebra);
}

/* Hover state */
tbody tr:hover {
  background-color: rgba(11, 187, 223, 0.05);
  cursor: pointer;
}

/* Sticky first column for horizontal scroll */
th:first-child,
td:first-child {
  position: sticky;
  left: 0;
  background: inherit;
  z-index: 1;
}
```

### Form Inputs
```css
input, select, textarea {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  font-size: 1rem;
  font-family: inherit;
}

textarea {
  resize: vertical;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

/* Form field wrapper */
.form-field {
  margin-bottom: 1rem;
}

/* Helper text */
small {
  color: var(--color-text);
  opacity: 0.7;
  margin-top: 0.25rem;
  display: block;
}
```

### Filter Section
```css
.filters {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.filter-label {
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--color-text);
}

.filter-select {
  padding: 0.5rem;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  font-size: 0.95rem;
  min-width: 150px;
}
```

### Chip/Tag Component
For editable multi-value fields:

```jsx
// Chip display
<span style={{
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.25rem',
  padding: '0.15rem 0.5rem',
  backgroundColor: '#e9ecef',
  borderRadius: '4px',
  fontSize: '0.85rem',
  marginRight: '0.25rem',
  marginBottom: '0.25rem'
}}>
  {value}
  <button style={{
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '0 0.15rem',
    color: '#666',
    fontSize: '0.9rem'
  }}>
    <i className="fas fa-times"></i>
  </button>
</span>

// Add button
<button style={{
  background: 'none',
  border: '1px dashed #ccc',
  borderRadius: '4px',
  padding: '0.15rem 0.5rem',
  cursor: 'pointer',
  fontSize: '0.85rem',
  color: '#666'
}}>
  <i className="fas fa-plus"></i> Add
</button>
```

### Header/Navigation
```css
.header {
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 2rem;
  max-width: 1600px;
  margin: 0 auto;
}

.navLink {
  color: #333;
  text-decoration: none;
  padding: 0.5rem 1rem;
  display: block;
  border-radius: 4px;
  transition: all 0.2s;
  font-size: 0.95rem;
}

.navLink:hover {
  color: #000;
  background-color: rgba(0, 0, 0, 0.05);
}

.navLink.active {
  color: #000;
  background-color: rgba(0, 0, 0, 0.08);
  font-weight: 500;
}
```

### Collapsible Sections
```jsx
// Header with toggle
<div style={{
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  marginBottom: '1rem',
  cursor: 'pointer'
}} onClick={() => setCollapsed(!collapsed)}>
  <i className={`fas fa-chevron-${collapsed ? 'right' : 'down'}`}
     style={{ fontSize: '0.85rem', color: '#666', width: '16px' }}
  />
  <h3 style={{ margin: 0 }}>Section Title</h3>
</div>

// Content
{!collapsed && (
  <div>{/* content */}</div>
)}
```

### Search Input with Clear Button
```jsx
<div style={{ position: 'relative' }}>
  <input
    type="text"
    placeholder="Search..."
    value={searchValue}
    onChange={(e) => setSearchValue(e.target.value)}
    style={{
      width: '100%',
      padding: '0.5rem 2rem 0.5rem 0.5rem',
      border: '1px solid var(--color-border)',
      borderRadius: '4px'
    }}
  />
  {searchValue && (
    <button
      onClick={() => setSearchValue('')}
      style={{
        position: 'absolute',
        right: '0.5rem',
        top: '50%',
        transform: 'translateY(-50%)',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        color: '#666'
      }}
    >
      <i className="fas fa-times-circle"></i>
    </button>
  )}
</div>
```

---

## Interactive Patterns

### Sortable Table Columns
```jsx
// Clickable header
<th
  style={{ cursor: 'pointer' }}
  onClick={() => handleSort('fieldName')}
>
  Column Name
  {sortField === 'fieldName' && (
    <i className={`fas fa-sort-${sortDir === 'asc' ? 'up' : 'down'}`}
       style={{ marginLeft: '0.5rem', fontSize: '0.8rem' }}
    />
  )}
</th>

// Sort logic
const handleSort = (field: SortField) => {
  if (sortField === field) {
    setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
  } else {
    setSortField(field)
    setSortDir('asc')
  }
}
```

### Inline Editing
```jsx
// View mode
{!isEditing ? (
  <span onClick={() => setIsEditing(true)} style={{ cursor: 'pointer' }}>
    {value || <span style={{ color: '#999', fontStyle: 'italic' }}>Click to edit</span>}
  </span>
) : (
  // Edit mode
  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
    <input
      value={editValue}
      onChange={(e) => setEditValue(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') handleSave()
        if (e.key === 'Escape') handleCancel()
      }}
      autoFocus
      style={{
        padding: '0.25rem 0.5rem',
        border: '1px solid var(--color-primary)',
        borderRadius: '4px'
      }}
    />
    <button onClick={handleSave}>
      <i className="fas fa-check" style={{ color: 'var(--color-primary)' }}></i>
    </button>
    <button onClick={handleCancel}>
      <i className="fas fa-times" style={{ color: '#999' }}></i>
    </button>
  </div>
)}
```

### Loading States
```jsx
// Simple text loading
{isLoading && <p>Loading...</p>}

// Loading indicator
{isLoading && (
  <i className="fas fa-spinner fa-spin" style={{ marginRight: '0.5rem' }}></i>
)}
```

### Hover Effects
```css
/* Standard opacity hover */
.interactive:hover {
  opacity: 0.9;
}

/* Link-style hover */
.link:hover {
  text-decoration: underline;
}

/* Background highlight hover */
.row:hover {
  background-color: rgba(11, 187, 223, 0.05);
}
```

### External Links
```jsx
<a
  href={url}
  target="_blank"
  rel="noopener noreferrer"
  style={{ color: 'var(--color-primary)' }}
>
  Link Text
  <i className="fas fa-external-link-alt" style={{ marginLeft: '0.25rem', fontSize: '0.75rem' }}></i>
</a>
```

### Dropdown Filters in Table Headers
```jsx
<th>
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
    <span style={{ cursor: 'pointer' }} onClick={() => handleSort('field')}>
      Column Name
      {sortField === 'field' && <i className={`fas fa-sort-${sortDir === 'asc' ? 'up' : 'down'}`} />}
    </span>
    <select
      value={filterValue}
      onChange={(e) => setFilterValue(e.target.value)}
      style={{
        padding: '0.25rem',
        fontSize: '0.75rem',
        border: '1px solid var(--color-border)',
        borderRadius: '4px',
        maxWidth: '120px'
      }}
    >
      <option value="">All</option>
      {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  </div>
</th>
```

---

## Icons

This design system uses **Font Awesome 5** icons. Include via CDN:

```html
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css" />
```

### Common Icons Used
| Purpose | Icon Class |
|---------|------------|
| Navigation Toggle | `fa-bars` |
| Back/Previous | `fa-arrow-left` |
| External Link | `fa-external-link-alt` |
| Edit | `fa-pencil-alt` |
| Delete | `fa-trash` |
| Add | `fa-plus` |
| Close/Remove | `fa-times` |
| Clear Input | `fa-times-circle` |
| Confirm | `fa-check` |
| Expand/Collapse | `fa-chevron-down` / `fa-chevron-right` |
| Sort Ascending | `fa-sort-up` |
| Sort Descending | `fa-sort-down` |
| Loading | `fa-spinner fa-spin` |
| User | `fa-user` |
| Logout | `fa-sign-out-alt` |
| Download/Export | `fa-download` |
| Refresh | `fa-sync-alt` |
| Warning | `fa-exclamation-triangle` |
| Info | `fa-info-circle` |

---

## Responsive Design

### Breakpoints
```css
/* Mobile */
@media (max-width: 768px) {
  /* Styles */
}
```

### Mobile Navigation
```css
@media (max-width: 768px) {
  .navbar {
    padding: 0.75rem 1rem;
    flex-wrap: wrap;
  }

  .navbarToggler {
    display: block;
  }

  .navbarCollapse {
    flex-basis: 100%;
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.3s ease;
  }

  .navbarCollapse.show {
    max-height: 500px;
    margin-top: 1rem;
  }

  .navList {
    flex-direction: column;
    width: 100%;
    gap: 0;
  }

  .navLink {
    padding: 0.75rem 1rem;
  }
}
```

### Responsive Tables
- Wrap tables in `.table-container` with `overflow-x: auto`
- Use sticky first column for key identifier
- Consider card layout on mobile for complex tables

---

## Best Practices

### Data Display
- **Risk Levels**: Display as "High/Medium/Low" in UI, store as "red/yellow/green"
- **Health Labels**: Display as "CRITICAL/AT RISK/HEALTHY", store as "red/yellow/green"
- **Enum Values**: Use `.replace(/_/g, ' ')` when displaying (e.g., `SEARCH_OPTIMIZATION` → "SEARCH OPTIMIZATION")
- **Dates**: Store as ISO 8601 strings

### UX Conventions
1. All search inputs include clear button
2. Floating action buttons for primary create actions (position: fixed, bottom-right, z-index: 999)
3. Toggle between view/edit mode inline
4. Use hover states for clickable elements
5. Show loading states during async operations
6. Confirm destructive actions

### Accessibility
- Use semantic HTML elements
- Include `aria-label` for icon-only buttons
- Ensure sufficient color contrast
- Support keyboard navigation (Enter to confirm, Escape to cancel)

---

## Quick Start Template

```css
/* globals.css */
:root {
  --color-primary: #0BBBDF;
  --color-accent: #FF9900;
  --color-accent-light: #FFAB40;
  --color-bg-light: #F2F2F2;
  --color-text: #333333;
  --color-border: #DDDDDD;
  --color-white: #FFFFFF;
  --color-zebra: #F9F9F9;
}

* {
  box-sizing: border-box;
  padding: 0;
  margin: 0;
}

html, body {
  max-width: 100vw;
  font-family: "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  font-size: 16px;
  color: var(--color-text);
  background-color: var(--color-bg-light);
}

a {
  color: inherit;
  text-decoration: none;
}

/* Add remaining component styles from above */
```
