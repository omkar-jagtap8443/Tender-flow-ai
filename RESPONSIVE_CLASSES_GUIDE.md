# Responsive Design Breakpoints & Classes Reference

## 📱 Tailwind Breakpoints

| Breakpoint | Min-width | Device | Prefix |
|-----------|-----------|--------|--------|
| Default   | 0px       | Mobile | (none) |
| sm        | 640px     | Tablet | `sm:` |
| md        | 768px     | iPad   | `md:` |
| lg        | 1024px    | Desktop | `lg:` |
| xl        | 1280px    | Large Desktop | `xl:` |
| 2xl       | 1536px    | Extra Large | `2xl:` |

---

## 🎨 Common Responsive Patterns Used

### Responsive Text Sizing
```jsx
<h1 className="text-sm sm:text-base md:text-lg lg:text-2xl">
  Responsive Heading
</h1>
```
- Mobile: Small text
- Tablets (sm): Normal text
- Desktop (lg): Large text

### Responsive Grid Layout
```jsx
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
  {/* Single column on mobile, multiple columns on larger screens */}
</div>
```

### Responsive Flexbox Layout
```jsx
<div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
  {/* Stack vertically on mobile, horizontally on tablets+ */}
</div>
```

### Responsive Padding
```jsx
<div className="p-4 sm:p-6 md:p-8 lg:p-12">
  {/* Less padding on mobile, more on larger screens */}
</div>
```

### Conditional Visibility
```jsx
<span className="hidden sm:inline">
  {/* Only show on sm and above */}
</span>

<span className="sm:hidden">
  {/* Only show on mobile */}
</span>
```

---

## 📐 Applied Components Breakdown

### **LoginPage**
```
Mobile (< 640px):
- Single column layout
- Smaller padding (p-4)
- Smaller icons (w-6 h-6)
- Text: text-xl

Tablet (≥ 640px):
- Better spacing (p-6)
- Medium icons (w-8 h-8)
- Text: text-2xl
```

### **BidderTenderDiscovery - StatsGrid**
```
Mobile: 1 column
Tablet (sm): 2 columns
Desktop (lg): 4 columns
```

### **BidderTenderDiscovery - Cards**
```
Mobile: 1 column (full width)
Tablet (md): 2 columns
Desktop (lg): 2 columns
```

### **BidderTenderDiscovery - SearchAndFilters**
```
Mobile:
- Stacked vertically
- Full-width inputs
- Smaller padding

Tablet (sm):
- Horizontal layout
- Proper spacing
```

### **Header**
```
Mobile:
- Show: "TF AI" (abbreviated)
- Hide: User info details
- Show: Logout button only

Tablet (sm):
- Show: Full "TenderFlow AI"
- Show: User info
- Responsive sizes
```

### **TenderCard**
```
Mobile:
- Smaller padding (p-4)
- Smaller text sizes
- Stacked buttons (flex-col)
- Truncated titles

Tablet (sm):
- Better padding (p-6)
- Normal text sizes
- Side-by-side buttons
```

### **TabNavigation**
```
Mobile:
- Horizontal scroll
- Smaller padding
- Smaller icons
- No hidden content

Tablet (sm):
- Improved spacing
- Better icon sizes
```

---

## 🔧 Quick Customization Guide

### To increase padding on mobile:
```jsx
className="p-4 sm:p-6" → className="p-6 sm:p-8"
```

### To change grid columns:
```jsx
className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
→ className="grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
```

### To hide element on mobile:
```jsx
className="hidden sm:block" // shows only on sm and above
```

### To change layout direction:
```jsx
className="flex flex-col sm:flex-row" // stack on mobile, side-by-side on tablets+
```

---

## 📊 Mobile-First Strategy

All styles are written for mobile first:
1. **Default (no prefix)** = Mobile styles
2. **sm:** prefix = Tablet and up
3. **md:** prefix = Larger tablets
4. **lg:** prefix = Desktop
5. **xl:** prefix = Large desktop

This ensures better performance and easier maintenance.

---

## 🎯 Best Practices Applied

✅ **Mobile-First**: Default styles are for mobile, then add larger screen styles
✅ **Consistent Spacing**: Using Tailwind spacing scale (4px units)
✅ **Readable Fonts**: Scaled appropriately for each device
✅ **Touch-Friendly**: Buttons and inputs are easily tappable on mobile
✅ **Proper Typography Scale**: Text sizes progress logically
✅ **Whitespace**: Adequate gaps and padding on all devices
✅ **Overflow Handling**: Horizontal scroll and truncation where needed
✅ **Accessibility**: Focus states and proper contrast ratios

---

## 🚀 Performance Notes

- Responsive classes only add CSS that's used
- No JavaScript required for breakpoint detection
- CSS is optimized by Tailwind during build
- Minimal file size impact
- Works without any runtime overhead
