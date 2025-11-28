# Storefront Components System

## Overview

Each store has its own dedicated folder with all pages and components. Shared components live in the `default/` folder, while store-specific components live in their own folder (e.g., `bubblo/`).

## Folder Structure

```
src/components/storefront/
├── default/                    # Shared components used by all stores
│   ├── AddToCartButton.tsx
│   ├── CartModal.tsx
│   ├── Footer.tsx
│   ├── Header.tsx
│   ├── ProductGrid.tsx
│   └── WishlistButton.tsx
│
├── bubblo/                     # Bubblo store-specific components
│   ├── Footer.tsx              # Overrides default Footer
│   ├── Header.tsx              # Overrides default Header
│   ├── Hero.tsx
│   ├── HeroV2.tsx
│   ├── Newsletter.tsx
│   ├── OrderDetailsModal.tsx
│   ├── ProductGrid.tsx         # Bubblo-specific product grid
│   ├── ProductView.tsx         # Custom product page view
│   ├── StructuredData.tsx
│   ├── WhatsAppButton.tsx
│   └── WholesaleForm.tsx
│
└── README.md                   # This file
```

## Component Organization

### Default Folder (`default/`)
Contains shared, reusable components that work across all stores:
- **AddToCartButton.tsx** - Add to cart functionality
- **CartModal.tsx** - Shopping cart modal
- **Footer.tsx** - Default footer template
- **Header.tsx** - Default header template
- **ProductGrid.tsx** - Generic product grid
- **WishlistButton.tsx** - Wishlist functionality

### Store-Specific Folders (e.g., `bubblo/`)
Contains components unique to that store:
- Can override default components (Header, Footer)
- Can add custom components (Hero, ProductView, etc.)
- Complete creative freedom - 100% unique design

## How Components Are Loaded

### Layout Loading
The store layout (`src/app/[store-slug]/layout.tsx`) loads components based on the store slug:

```typescript
// Try store-specific first
const Header = (await import(`@/components/storefront/${store.slug}/Header`)).default;

// Fall back to default if not found
catch {
  Header = (await import('@/components/storefront/default/Header')).default;
}
```

### Direct Imports
Store-specific pages can import from their own folder:
```typescript
// In src/app/bubblo/page.tsx
import BubbloHome from './bubblo-home';
import HeroV2 from '@/components/storefront/bubblo/HeroV2';
```

Or use shared components:
```typescript
// Shared components always from default
import ProductGrid from '@/components/storefront/default/ProductGrid';
import AddToCartButton from '@/components/storefront/default/AddToCartButton';
```

## Creating a New Store

### Step 1: Create Store Pages
All pages are explicitly created in `src/app/[store-slug]/`:
- `src/app/bubblo/page.tsx` - Homepage
- `src/app/bubblo/[slug]/page.tsx` - Product page
- `src/app/bubblo/contact/page.tsx` - Contact page
- etc.

### Step 2: Create Store Components Folder
```bash
mkdir src/components/storefront/my-new-store
```

### Step 3: Create Required Components
Minimum required:
- `Header.tsx` - Store header/navigation
- `Footer.tsx` - Store footer

Optional (can be added as needed):
- `Hero.tsx` - Custom homepage hero
- `ProductGrid.tsx` - Custom product grid
- Any other custom components

### Step 4: Copy Default as Starting Point
```bash
# Copy default Header/Footer as starting point
cp src/components/storefront/default/Header.tsx src/components/storefront/my-new-store/Header.tsx
cp src/components/storefront/default/Footer.tsx src/components/storefront/my-new-store/Footer.tsx
```

### Step 5: Customize
Edit the components to match your store's design:
- Colors, fonts, spacing
- Layout structure
- Navigation style
- Logo placement
- Add/remove sections
- Completely different design

## Component Props

### Header Props
```typescript
{
  store: Store;                                    // Store data from database
  categories: { id, name, slug }[];               // Store categories
  brands: { id, name, slug }[];                   // Brands in store
  basePath: string;                                // Base path for links (empty on custom domains, "/store-slug" on localhost)
}
```

### Footer Props
```typescript
{
  store: Store;                                    // Store data from database
  basePath: string;                                // Base path for links
}
```

## Shared Components

All stores can use these shared components from `default/`:

### AddToCartButton
```typescript
import AddToCartButton from '@/components/storefront/default/AddToCartButton';

<AddToCartButton
  product={product}
  availableQuantity={quantity}
/>
```

### CartModal
```typescript
import CartModal from '@/components/storefront/default/CartModal';

<CartModal 
  storeSlug="bubblo" 
  basePath="/bubblo" 
/>
```

### ProductGrid
```typescript
import ProductGrid from '@/components/storefront/default/ProductGrid';

<ProductGrid 
  products={products} 
  storeSlug="bubblo" 
/>
```

### WishlistButton
```typescript
import WishlistButton from '@/components/storefront/default/WishlistButton';

<WishlistButton 
  productId={product.id}
  variant="default"
/>
```

## Best Practices

1. **Always import shared components from `default/`** - Never duplicate them
2. **Keep component props consistent** - Header/Footer should accept the same props
3. **Store-specific = Store folder** - Bubblo components go in `bubblo/`
4. **Shared = Default folder** - Reusable components go in `default/`
5. **Complete independence** - Each store can have 100% unique design
6. **No dynamic imports for core pages** - Pages are explicitly created per store

## Current Stores

| Store | Components Folder | App Folder |
|-------|------------------|------------|
| Bubblo | `src/components/storefront/bubblo/` | `src/app/bubblo/` |
| Default | `src/components/storefront/default/` | N/A (shared only) |

## Example: Bubblo Store

Bubblo has:
- **Custom Header** - `bubblo/Header.tsx`
- **Custom Footer** - `bubblo/Footer.tsx`
- **Custom Hero** - `bubblo/HeroV2.tsx`
- **Custom Product Grid** - `bubblo/ProductGrid.tsx`
- **Custom Product View** - `bubblo/ProductView.tsx`
- **WhatsApp Button** - `bubblo/WhatsAppButton.tsx`
- **Wholesale Form** - `bubblo/WholesaleForm.tsx`

All pages explicitly created in `src/app/bubblo/` with no dynamic routing.

## Tips

1. **Start with default** - Copy default components as a starting point
2. **Override selectively** - Only override what you need to customize
3. **Use shared components** - Don't reinvent AddToCartButton, CartModal, etc.
4. **Test immediately** - Visit `http://localhost:3000/[your-store-slug]`
5. **Full creative freedom** - Change anything inside store-specific components

That's it! Each store is completely independent with its own pages and components. 🎨
