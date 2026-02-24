---
description: Wholesale Portal - Quote & Invoice System Implementation Plan
---

# Wholesale Portal — Quote & Invoice System

## Overview

The wholesale portal at `/wholesale` is a **B2B quote-and-invoice system** for approved wholesale customers. Customers browse wholesale products, request quotes with quantities, and receive invoices once quotes are approved by admin. The portal needs a full retheme + missing pages built out.

---

## Current State (as of 2026-02-24)

### ✅ What Exists

| File | Description | Status |
|---|---|---|
| `/wholesale/page.tsx` | Landing page (hero + benefits) | Exists — **OLD white theme, needs retheme** |
| `/wholesale/login/page.tsx` | Login form | Exists — **OLD white theme, needs retheme** |
| `/wholesale/layout.tsx` | Root layout (passthrough) | Exists |
| `/wholesale/dashboard/layout.tsx` | Auth-gated layout with sidebar | Exists — **OLD white/gray theme** |
| `/wholesale/dashboard/page.tsx` | Dashboard with stats + quick actions | Exists — **OLD white theme** |
| `components/wholesale/WholesaleSidebar.tsx` | Sidebar nav component | Exists — **OLD white theme** |
| `/api/wholesale/auth/login/route.ts` | Login API (checks `is_wholesale` on customer) | Exists ✅ |
| `/api/wholesale/enquiry/route.ts` | Wholesale enquiry submission | Exists ✅ |
| `/api/management/customers/[id]/wholesale/route.ts` | Toggle wholesale access | Exists ✅ |

### ❌ What's Missing

| Item | Description |
|---|---|
| `/wholesale/dashboard/products/page.tsx` | Browse wholesale product catalog |
| `/wholesale/dashboard/quotes/page.tsx` | View all quotes (requested, pending, accepted, rejected) |
| `/wholesale/dashboard/quotes/[id]/page.tsx` | Single quote detail view |
| `/wholesale/dashboard/invoices/page.tsx` | View all invoices |
| `/wholesale/dashboard/invoices/[id]/page.tsx` | Single invoice detail view |
| `/wholesale/dashboard/account/page.tsx` | Account settings (name, email, password, address) |
| DB tables: `wholesale_quotes`, `wholesale_quote_items`, `wholesale_invoices` | No quote/invoice schema exists |
| API routes for quotes & invoices | No CRUD endpoints exist |

### Auth Flow (Already Working)
1. Customer has `is_wholesale = true` on `customers` table
2. Login via `/api/wholesale/auth/login` (checks `is_wholesale`)
3. Dashboard layout checks auth + wholesale flag, redirects to login if missing
4. JWT token stored in cookie, same as regular customer auth

---

## Database Schema

### New Tables Required

```sql
-- Wholesale Quotes
CREATE TABLE wholesale_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_number VARCHAR(50) UNIQUE NOT NULL,
  customer_id UUID NOT NULL REFERENCES customers(id),
  store_id UUID NOT NULL REFERENCES stores(id),
  status VARCHAR(20) NOT NULL DEFAULT 'requested',
    -- requested | quoted | accepted | rejected | expired | converted
  subtotal DECIMAL(10,2),
  shipping_amount DECIMAL(10,2),
  vat_amount DECIMAL(10,2),
  total_amount DECIMAL(10,2),
  notes TEXT,                    -- customer notes on request
  admin_notes TEXT,              -- admin internal notes
  valid_until TIMESTAMP,         -- quote expiry date
  shipping_address JSONB,        -- { line1, line2, city, postal_code, country }
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Quote Line Items
CREATE TABLE wholesale_quote_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id UUID NOT NULL REFERENCES wholesale_quotes(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  product_variant_id UUID REFERENCES product_variants(id),
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2),          -- NULL when requested, filled by admin
  total_price DECIMAL(10,2),         -- quantity * unit_price
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Wholesale Invoices (generated from accepted quotes)
CREATE TABLE wholesale_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  quote_id UUID REFERENCES wholesale_quotes(id),
  customer_id UUID NOT NULL REFERENCES customers(id),
  store_id UUID NOT NULL REFERENCES stores(id),
  status VARCHAR(20) NOT NULL DEFAULT 'unpaid',
    -- unpaid | paid | overdue | cancelled
  subtotal DECIMAL(10,2) NOT NULL,
  shipping_amount DECIMAL(10,2) DEFAULT 0,
  vat_amount DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL,
  due_date TIMESTAMP,
  paid_at TIMESTAMP,
  payment_method VARCHAR(50),
  payment_reference VARCHAR(255),
  notes TEXT,
  shipping_address JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Quote Number Format
- `WQ-00001`, `WQ-00002`, etc.
- Auto-generated via sequence or MAX+1 pattern

### Invoice Number Format  
- `WI-00001`, `WI-00002`, etc.

---

## Implementation Phases

### Phase 1: Database & API Layer

1. **Apply DB migration** — Create the 3 tables above
2. **Create API routes:**
   - `POST /api/wholesale/quotes` — Create a new quote request
   - `GET /api/wholesale/quotes` — List customer's quotes
   - `GET /api/wholesale/quotes/[id]` — Get single quote detail
   - `GET /api/wholesale/invoices` — List customer's invoices
   - `GET /api/wholesale/invoices/[id]` — Get single invoice detail
3. **Create Management API routes (admin side):**
   - `GET /api/management/wholesale-quotes` — List all quotes
   - `PUT /api/management/wholesale-quotes/[id]` — Update quote (add pricing, change status)
   - `POST /api/management/wholesale-quotes/[id]/convert` — Convert accepted quote to invoice
   - `GET /api/management/wholesale-invoices` — List all invoices
   - `PUT /api/management/wholesale-invoices/[id]` — Update invoice (mark paid, etc.)

### Phase 2: Theme & Layout

1. **Retheme sidebar** (`WholesaleSidebar.tsx`) — Dark professional theme
   - Black/dark background
   - White text, subtle borders
   - Active state with accent color
   - Update nav links to correct paths (currently `/wholesale/products` should be `/wholesale/dashboard/quotes`)
2. **Retheme dashboard layout** (`dashboard/layout.tsx`) — Dark bg
3. **Retheme login page** — Dark theme matching Bubblo
4. **Retheme landing page** — Dark theme or remove (redirect to login)
5. **Update sidebar navigation items:**
   - Dashboard → `/wholesale/dashboard`
   - Products → `/wholesale/dashboard/products`
   - Quotes → `/wholesale/dashboard/quotes` (renamed from Orders)
   - Invoices → `/wholesale/dashboard/invoices`
   - Account → `/wholesale/dashboard/account`

### Phase 3: Customer-Facing Pages

1. **Dashboard page** (`/wholesale/dashboard`)
   - Stats: Total Quotes, Pending Quotes, Total Invoices, Outstanding Balance
   - Recent activity feed (latest quotes + invoices)
   - Quick action buttons

2. **Products page** (`/wholesale/dashboard/products`)
   - Grid/list of products where `is_wholesale = true`
   - Product cards with image, name, description
   - "Request Quote" button → opens modal to select quantity
   - Cart-like system to build a quote with multiple products

3. **Quotes page** (`/wholesale/dashboard/quotes`)
   - Table listing all quotes with: quote number, date, status badge, total, actions
   - Status filter tabs: All | Requested | Quoted | Accepted
   - Click row → detail page

4. **Quote detail page** (`/wholesale/dashboard/quotes/[id]`)
   - Quote header (number, date, status badge, valid until)
   - Line items table (product, quantity, unit price, total)
   - Totals section (subtotal, shipping, VAT, total)
   - Actions: Accept Quote, Reject Quote (when status = "quoted")
   - Notes section

5. **Invoices page** (`/wholesale/dashboard/invoices`)
   - Table listing all invoices: invoice number, date, due date, status, total
   - Status filter: All | Unpaid | Paid | Overdue

6. **Invoice detail page** (`/wholesale/dashboard/invoices/[id]`)
   - Invoice header with all details
   - Line items from the original quote
   - Payment status + info
   - Print/download button (nice-to-have)

7. **Account page** (`/wholesale/dashboard/account`)
   - View/edit name, email, phone
   - Change password
   - Default shipping address

### Phase 4: Admin Management Pages (if needed)

1. **Wholesale Quotes management** in `/management`
   - List all quotes across customers
   - Open quote → set unit prices → send to customer
   - Convert accepted quotes to invoices

2. **Wholesale Invoices management** in `/management`
   - List all invoices
   - Mark as paid, add payment reference

---

## Flow Diagram

```
Customer browses /wholesale/dashboard/products
  └─ Selects products + quantities
  └─ Submits "Request Quote"
      └─ Creates wholesale_quote (status: "requested")
      └─ Notifies admin

Admin receives notification
  └─ Opens quote in /management
  └─ Sets unit_price for each line item
  └─ Sets valid_until date
  └─ Changes status to "quoted"
      └─ Customer gets email notification

Customer views quote in /wholesale/dashboard/quotes/[id]
  └─ Sees pricing, total, validity
  └─ Clicks "Accept Quote"
      └─ Status → "accepted"
  └─ OR clicks "Reject Quote"
      └─ Status → "rejected"

Admin converts accepted quote to invoice
  └─ Creates wholesale_invoice from quote data
  └─ Quote status → "converted"
  └─ Customer gets invoice email

Customer views invoice in /wholesale/dashboard/invoices/[id]
  └─ Sees payment details, due date
  └─ Pays via bank transfer / agreed method
  └─ Admin marks as paid
```

---

## Design Theme

The wholesale portal should use a **clean dark professional theme** (not the heavy Bubblo brand style):

- **Background**: `#0a0a0a` (near-black)
- **Cards/Surfaces**: `#111111` with `border-[#222]`
- **Sidebar**: `#0a0a0a` with `border-r border-[#1a1a1a]`
- **Active nav**: White text on `#1a1a1a` bg
- **Accent**: `#FF4A5D` (Bubblo red) for CTAs and status badges
- **Secondary accent**: `#93D1FD` for info elements
- **Text**: White headings, `text-white/60` body, `text-white/30` muted
- **Font**: System font stack (not the italic Bubblo brand font)
- **Status badges**: Pill-shaped, color-coded:
  - Requested: `bg-yellow-500/10 text-yellow-400`
  - Quoted: `bg-blue-500/10 text-blue-400`
  - Accepted: `bg-green-500/10 text-green-400`
  - Rejected: `bg-red-500/10 text-red-400`
  - Expired: `bg-gray-500/10 text-gray-400`
  - Unpaid: `bg-orange-500/10 text-orange-400`
  - Paid: `bg-green-500/10 text-green-400`
  - Overdue: `bg-red-500/10 text-red-400`

---

## File Structure (Target)

```
src/app/wholesale/
├── page.tsx                          # Landing (retheme or redirect)
├── layout.tsx                        # Root layout
├── login/page.tsx                    # Login (retheme)
├── dashboard/
│   ├── layout.tsx                    # Auth-gated + sidebar (retheme)
│   ├── page.tsx                      # Dashboard home (retheme + update)
│   ├── products/page.tsx             # NEW — Browse wholesale catalog
│   ├── quotes/
│   │   ├── page.tsx                  # NEW — List quotes
│   │   └── [id]/page.tsx             # NEW — Quote detail
│   ├── invoices/
│   │   ├── page.tsx                  # NEW — List invoices
│   │   └── [id]/page.tsx             # NEW — Invoice detail
│   └── account/page.tsx              # NEW — Account settings

src/app/api/wholesale/
├── auth/login/route.ts               # Exists ✅
├── enquiry/route.ts                  # Exists ✅
├── quotes/
│   ├── route.ts                      # NEW — POST create, GET list
│   └── [id]/
│       ├── route.ts                  # NEW — GET detail
│       └── accept/route.ts           # NEW — POST accept quote
│       └── reject/route.ts           # NEW — POST reject quote
├── invoices/
│   └── route.ts                      # NEW — GET list
│   └── [id]/route.ts                 # NEW — GET detail

src/components/wholesale/
├── WholesaleSidebar.tsx              # Retheme
├── QuoteRequestModal.tsx             # NEW — Multi-product quote builder
├── StatusBadge.tsx                   # NEW — Reusable status pill

src/app/api/management/
├── wholesale-quotes/
│   ├── route.ts                      # NEW — GET list all
│   └── [id]/
│       ├── route.ts                  # NEW — GET/PUT quote
│       └── convert/route.ts          # NEW — POST convert to invoice
├── wholesale-invoices/
│   ├── route.ts                      # NEW — GET list all
│   └── [id]/route.ts                # NEW — GET/PUT invoice
```

---

## Execution Order

1. ✅ Apply database migration (3 tables)
2. ✅ Retheme `WholesaleSidebar.tsx` (dark theme + updated nav links)
3. ✅ Retheme `dashboard/layout.tsx` (dark bg)
4. ✅ Retheme `dashboard/page.tsx` (dark cards + update stats)
5. ✅ Retheme `login/page.tsx` (dark theme)
6. ✅ Build API: `POST/GET /api/wholesale/quotes`
7. ✅ Build API: `GET/PUT /api/wholesale/quotes/[id]` (detail + accept/reject)
8. ✅ Build API: `GET /api/wholesale/invoices`
9. ✅ Build API: `GET /api/wholesale/invoices/[id]`
10. ✅ Build page: `/wholesale/dashboard/products` (catalog + quote builder)
11. ✅ Build page: `/wholesale/dashboard/quotes` (list view)
12. ✅ Build page: `/wholesale/dashboard/quotes/[id]` (detail view)
13. ✅ Build page: `/wholesale/dashboard/invoices` (list view)
14. ✅ Build page: `/wholesale/dashboard/invoices/[id]` (detail view)
15. ✅ Build page: `/wholesale/dashboard/account` (settings)
16. ✅ Build management API routes (admin CRUD for quotes + invoices)
17. ✅ Build quote-to-invoice conversion API
18. ✅ Retheme landing page → smart redirect to dashboard/login
19. ✅ TypeScript compilation passes (zero errors)
20. ☐ Test end-to-end flow
21. ☐ Build admin management UI pages in `/management` (optional — APIs exist)

