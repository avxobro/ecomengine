# Storefront Components System

## How It Works

Each store can have its own custom Header and Footer components. The layout automatically loads components based on the store's slug.

## Folder Structure

```
src/components/storefront/
├── default/                    # Default template (fallback)
│   ├── Header.tsx
│   └── Footer.tsx
├── my-store/                   # Custom components for "my-store" slug
│   ├── Header.tsx
│   └── Footer.tsx
├── tech-shop/                  # Custom components for "tech-shop" slug
│   ├── Header.tsx
│   └── Footer.tsx
└── README.md                   # This file
```

## Creating a New Store Design

### Step 1: Create Your Store
Add a new store in the admin panel with a slug (e.g., `drinks-direct`)

### Step 2: Copy the Default Template
```bash
# Copy the entire default folder
cp -r src/components/storefront/default src/components/storefront/drinks-direct
```

### Step 3: Customize Your Components
Edit the files in your new folder:
- `src/components/storefront/drinks-direct/Header.tsx`
- `src/components/storefront/drinks-direct/Footer.tsx`

**Customize everything:**
- Colors, fonts, spacing
- Layout structure
- Navigation style
- Logo placement
- Add/remove sections
- Completely different design

### Step 4: Done!
The layout automatically detects and uses your custom components based on the store slug.

## Component Props

Both Header and Footer receive these props:

### Header Props:
```typescript
{
  store: Store;                                    // Store data
  categories: { id, name, slug }[];               // Store categories
  brands: { id, name, slug }[];                   // Brands in store
}
```

### Footer Props:
```typescript
{
  store: Store;                                    // Store data
}
```

## Fallback System

If custom components don't exist for a store, it automatically uses the `default` folder components.

**Example:**
- Store slug: `my-new-store`
- No custom components? → Uses `default/Header.tsx` and `default/Footer.tsx`
- Create `my-new-store/` folder? → Automatically uses those instead

## Quick Reference

| Store Slug | Component Path |
|------------|----------------|
| `default` | Always used as fallback |
| `drinks-shop` | `src/components/storefront/drinks-shop/` |
| `tech-store` | `src/components/storefront/tech-store/` |
| `fashion-hub` | `src/components/storefront/fashion-hub/` |

## Tips

1. **Always start by copying default/** - Don't build from scratch
2. **Keep the same props interface** - Don't change function signatures
3. **Test immediately** - Visit `http://localhost:3000/[your-store-slug]`
4. **Full creative freedom** - Change anything inside the components
5. **Shared components OK** - Can still use shared ProductGrid, buttons, etc.

## Example Workflow

```bash
# 1. Copy default template
cp -r src/components/storefront/default src/components/storefront/luxury-watches

# 2. Edit Header.tsx - Make it dark, add big logo, different nav
# 3. Edit Footer.tsx - Add social media, newsletter signup, etc.
# 4. Visit http://localhost:3000/luxury-watches
# 5. See your custom design!
```

That's it! Each store is completely independent. 🎨

