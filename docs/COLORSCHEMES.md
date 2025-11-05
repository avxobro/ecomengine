# Storefront Color Schemes

Color palettes for each store based on their brand identity and product packaging.

---

## 🫧 BUBBLO

**Brand Identity:** Playful, fun, light and airy with vibrant fruit colors  
**Product Colors:** Purple/lavender backgrounds with orange, red, blue, and yellow cans

### Color Palette

| Color Name | Hex Code | Usage |
|------------|----------|-------|
| **Primary Purple** | `#8B5CF6` | Logo text, hover states, main brand color |
| **Deep Purple** | `#581C87` | Footer background (dark), text on yellow |
| **Violet** | `#7C3AED` | Mobile menu background, footer mid-tone |
| **Light Lavender** | `#E9D5FF` | Text on dark backgrounds, dropdown hover |
| **Pink** | `#EC4899` | Header gradient (middle), footer gradient |
| **Rose** | `#BE185D` | Footer background gradient (right) |
| **Orange** | `#F97316` | Header gradient (right), newsletter gradient, CTAs |
| **Yellow** | `#FBBF24` | Hover states, badges, buttons |
| **Light Yellow** | `#FCD34D` | Button hover states |
| **Cream** | `#FEF3C7` | Button hover backgrounds |
| **White** | `#FFFFFF` | Logo background, text |

### Gradients

**Header:**
```css
from-[#8B5CF6] via-[#EC4899] to-[#F97316]
```

**Footer Background:**
```css
from-[#581C87] via-[#7C3AED] to-[#BE185D]
```

**Newsletter Section:**
```css
from-[#EC4899] to-[#F97316]
```

### Component Usage

**Header:**
- Background: Purple→Pink→Orange gradient
- Logo: White background with purple text
- Navigation: White text, yellow hover
- Dropdowns: White bg, lavender hover backgrounds
- Badges: Yellow with deep purple text

**Footer:**
- Background: Deep purple gradient
- Newsletter: Pink→Orange gradient band
- Logo: White background with purple text
- Headings: Yellow
- Links: Light lavender, white on hover
- Buttons: Yellow with deep purple text

---

## ⚡ FONZO

**Brand Identity:** Bold, energetic, premium with strong contrast  
**Product Colors:** Black backgrounds with vibrant red, yellow, green, and blue cans

### Color Palette

| Color Name | Hex Code | Usage |
|------------|----------|-------|
| **Black** | `#000000` | Header/footer background, main brand color |
| **Dark Gray** | `#1F2937` | Footer secondary background (gray-900) |
| **Red** | `#DC2626` | Primary brand accent, borders, promo banner |
| **Bright Red** | `#EF4444` | Logo gradient, headings, icon accents, hover states |
| **Dark Red** | `#B91C1C` | Gradient hover states |
| **Orange** | `#F97316` | Gradients, buttons |
| **Deep Orange** | `#EA580C` | Gradient hover states |
| **Yellow** | `#FBBF24` | Logo gradient, badges, CTAs |
| **Light Yellow** | `#FCD34D` | Badge accents, hover states, zap icons |
| **Gray 300** | `#D1D5DB` | Secondary text |
| **Gray 400** | `#9CA3AF` | Footer text |
| **White** | `#FFFFFF` | Text on dark backgrounds |

### Gradients

**Promo Banner:**
```css
from-[#DC2626] to-[#F97316]
```

**Logo Text:**
```css
from-[#EF4444] via-[#F97316] to-[#FBBF24]
```

**Newsletter Banner:**
```css
from-[#DC2626] via-[#F97316] to-[#FBBF24]
```

**Buttons:**
```css
from-[#DC2626] to-[#F97316]
hover: from-[#B91C1C] to-[#EA580C]
```

**Social Icons:**
```css
from-[#DC2626] to-[#F97316]
hover: from-[#B91C1C] to-[#EA580C]
```

### Component Usage

**Header:**
- Background: Black
- Border: Red accent
- Promo banner: Red→Orange gradient
- Logo: Red→Orange→Yellow gradient text
- Navigation: White text, red hover
- Dropdowns: Gray-900 bg with red border, red hover backgrounds
- Cart button: Red→Orange gradient with yellow pulsing badge

**Footer:**
- Newsletter section: Red→Orange→Yellow gradient
- Main footer: Dark gray (gray-900)
- Logo: Red→Yellow gradient text
- Headings: Bright red
- Links: Gray-300, red on hover
- Icons: Red accents
- Social buttons: Red→Orange gradient with hover states
- Buttons: Red→Orange gradient

---

## 🎨 Usage Guidelines

### When Creating New Store Designs:

1. **Copy default template:**
   ```bash
   cp -r src/components/storefront/default src/components/storefront/[store-slug]
   ```

2. **Extract brand colors** from product packaging/marketing materials

3. **Define palette:**
   - Choose 1-2 primary brand colors
   - Add 2-3 accent colors
   - Include light/dark variations
   - Define hover states

4. **Apply consistently:**
   - Use exact hex codes (not Tailwind defaults)
   - Keep contrast ratios accessible (WCAG AA minimum)
   - Test on both light and dark sections

5. **Document here** for future reference and brand consistency

---

## Tools for Color Selection

- **Color Picker:** Browser DevTools eyedropper
- **Contrast Checker:** https://webaim.org/resources/contrastchecker/
- **Palette Generator:** https://coolors.co/
- **Gradient Generator:** https://cssgradient.io/

---

## Notes

- All colors use Tailwind's bracket notation for custom values: `bg-[#HEXCODE]`
- Gradients use multiple color stops for smooth transitions
- Hover states typically use darker shades (-100 to -200 in Tailwind scale)
- Always test mobile responsiveness with chosen colors
- Ensure sufficient contrast for accessibility

---

*Last Updated: November 5, 2025*

