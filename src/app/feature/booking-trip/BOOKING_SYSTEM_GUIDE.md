# 📚 Booking System Architecture Guide

## 🎯 Overview

This document explains how the Booking System works, including:
- **BookingContext** - State management service
- **AppShowIfDirective** - Conditional rendering directive  
- **Query Params** - Search state persistence in URL

---

## 1️⃣ BookingContext Service

### Purpose
Centralized state management for the booking feature. Provides reactive signals for `tripType`, `bookingType`, and `role`.

### Architecture
```
┌─────────────────────────────────────────────────┐
│           BookingContext Service                │
├─────────────────────────────────────────────────┤
│ ✓ FormGroup (tripType, bookingType)            │
│ ✓ Signals (reactive state with auto-updates)   │
│ ✓ Role extraction from URL                     │
│ ✓ Value normalization (e.g., 'Round Trip' →    │
│   'round-trip')                                 │
└─────────────────────────────────────────────────┘
```

### Key Features

#### 1. **Reactive Signals**
```typescript
// Read current state
const tripType = bookingCtx.tripType(); // 'one-way' | 'round-trip' | 'multi-city'
const role = bookingCtx.role(); // 'corporate' | 'staff' | 'alma'
const bookingType = bookingCtx.bookingType(); // 'business' | 'guest' | etc.
```

#### 2. **Value Normalization**
Accepts multiple input formats and normalizes them:
```typescript
// All these inputs → 'round-trip'
bookingCtx.setTripType('Round Trip');
bookingCtx.setTripType('round-trip');
bookingCtx.setTripType('roundtrip');
bookingCtx.setTripType('round');
```

#### 3. **Role Auto-Detection**
Extracts role from URL automatically:
```
/corporate/booking-trip → role='corporate'
/staff/booking-trip     → role='staff'
/alma/booking-trip      → role='alma'
```

### Usage Example

```typescript
import { BookingContext } from './context/booking-context.service';

export class MyComponent {
  private bookingCtx = inject(BookingContext);

  ngOnInit() {
    // Read current state
    console.log(this.bookingCtx.tripType()); // 'one-way'
    
    // Update state
    this.bookingCtx.setTripType('round-trip');
    this.bookingCtx.setBookingType('business');
    
    // Use computed signals
    if (this.bookingCtx.isRoundTrip()) {
      // Show return date field
    }
  }
}
```

---

## 2️⃣ AppShowIfDirective

### Purpose
Structural directive for conditional rendering based on `BookingContext` state.

### How It Works

```
User navigates to /corporate/booking-trip?type=round-trip
                    ↓
         BookingContext updates signals
                    ↓
      AppShowIfDirective reads signals
                    ↓
     Element shown/hidden based on conditions
```

### Usage Examples

#### Show for specific roles:
```html
<div *appShowIf="{ roles: ['corporate', 'staff'] }">
  <!-- Only visible for corporate and staff users -->
</div>
```

#### Show for specific trip types:
```html
<div *appShowIf="{ trips: ['round-trip'] }">
  <!-- Only visible for round-trip bookings -->
  <app-return-date-picker></app-return-date-picker>
</div>
```

#### Show for specific booking types:
```html
<div *appShowIf="{ bookingType: ['business'] }">
  <!-- Only visible for business bookings -->
</div>
```

#### Combined conditions (AND logic):
```html
<div *appShowIf="{ 
  roles: ['corporate'], 
  trips: ['round-trip'], 
  bookingType: ['business'] 
}">
  <!-- Shows only if ALL conditions match -->
</div>
```

### Directive Features

1. **Reactive**: Automatically updates when `BookingContext` signals change
2. **Normalized Matching**: Accepts different formats (e.g., 'Round Trip' matches 'round-trip')
3. **Performance**: Uses Angular signals + effects (no manual subscriptions)

---

## 3️⃣ Query Params System

### Purpose
Persist search state in URL for:
- Shareable links
- Browser back/forward support
- Page refresh persistence

### How It Works

```
User clicks Search
       ↓
handleSearch() called
       ↓
searchState updated
       ↓
URL updated with query params
       ↓
Filters applied
```

### Query Params Structure

```
/booking-trip/flights/list?
  tripType=Round%20Trip
  &from=Jeddah
  &from_code=JED
  &to=Dubai
  &to_code=DXB
  &departureDate=2025-06-22
  &returnDate=2025-06-29
  &travelers=1
  &cabinClass=Economy
```

### Implementation

#### 1. **Writing Query Params** (on search)
```typescript
handleSearch(criteria: FlightSearchCriteria): void {
  // Update state
  this.searchState.set(criteria);
  
  // Build query params
  const queryParams = {
    tripType: criteria.tripType,
    from: criteria.from,
    to: criteria.to,
    departureDate: criteria.departureDate,
    travelers: criteria.travelers,
    cabinClass: criteria.cabinClass,
    // Optional params
    ...(criteria.returnDate && { returnDate: criteria.returnDate }),
    ...(criteria.from_code && { from_code: criteria.from_code }),
  };

  // Update URL
  this.router.navigate([], {
    relativeTo: this.route,
    queryParams,
    queryParamsHandling: 'merge'
  });

  this.applyFilters();
}
```

#### 2. **Reading Query Params** (on page load)
```typescript
ngOnInit(): void {
  this.route.queryParams.subscribe(params => {
    if (Object.keys(params).length > 0) {
      const updatedState = {
        ...this.searchState(),
        ...(params['tripType'] && { tripType: params['tripType'] }),
        ...(params['from'] && { from: params['from'] }),
        ...(params['to'] && { to: params['to'] }),
        // ... map all params
      };
      
      this.searchState.set(updatedState);
      this.applyFilters();
    }
  });
}
```

---

## 4️⃣ Complete Data Flow

```
┌─────────────────────────────────────────────────────┐
│                   USER ACTION                       │
│  (Clicks search / Changes filter / Navigates)      │
└────────────────┬────────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────────┐
│              SearchbarComponent                     │
│  • Collects form values                            │
│  • Emits search event                              │
└────────────────┬────────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────────┐
│           FlightListComponent                       │
│  • handleSearch(criteria)                           │
│  • Updates searchState signal                       │
│  • Updates URL query params                         │
│  • Applies filters                                  │
└────────────────┬────────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────────┐
│              BookingContext                         │
│  • Syncs tripType signal                           │
│  • Updates form controls                            │
│  • Emits to all subscribers                         │
└────────────────┬────────────────────────────────────┘
                 ↓
┌─────────────────────────────────────────────────────┐
│           AppShowIfDirective                        │
│  • Reads updated signals                            │
│  • Shows/hides elements reactively                  │
└─────────────────────────────────────────────────────┘
```

---

## 5️⃣ Best Practices

### ✅ DO

1. **Use BookingContext for shared state**
   ```typescript
   // ✅ Good - read from context
   const isRoundTrip = this.bookingCtx.isRoundTrip();
   ```

2. **Use AppShowIfDirective for role/type-based visibility**
   ```html
   <!-- ✅ Good - declarative, reactive -->
   <div *appShowIf="{ trips: ['round-trip'] }">...</div>
   ```

3. **Include query params for searchable states**
   ```typescript
   // ✅ Good - shareable URL
   this.router.navigate([], { queryParams: {...} });
   ```

### ❌ DON'T

1. **Don't access BookingContext.form directly**
   ```typescript
   // ❌ Bad - breaks encapsulation
   bookingCtx.form.get('tripType').setValue('...');
   
   // ✅ Good - use setter methods
   bookingCtx.setTripType('round-trip');
   ```

2. **Don't use `*ngIf` for role/type checks**
   ```html
   <!-- ❌ Bad - not reactive to context changes -->
   <div *ngIf="tripType === 'round-trip'">...</div>
   
   <!-- ✅ Good - reactive to context -->
   <div *appShowIf="{ trips: ['round-trip'] }">...</div>
   ```

3. **Don't hardcode role checks**
   ```typescript
   // ❌ Bad - not reactive
   if (this.router.url.includes('/corporate')) {...}
   
   // ✅ Good - reactive signal
   if (this.bookingCtx.isCorporate()) {...}
   ```

---

## 6️⃣ Testing Scenarios

### Scenario 1: Search with Query Params
1. Go to `/booking-trip/flights/list`
2. Select "Round Trip", "Jeddah → Dubai", "Jun 22 - Jun 29"
3. Click "Search"
4. **Expected**: URL becomes `/booking-trip/flights/list?tripType=Round%20Trip&from=Jeddah&to=Dubai&...`
5. Copy URL and open in new tab
6. **Expected**: Search form pre-populated with same values

### Scenario 2: Role-Based Visibility
1. Login as Corporate user → Navigate to booking
2. **Expected**: Corporate-specific options visible
3. Login as Alma user → Navigate to booking
4. **Expected**: Alma-specific options visible

### Scenario 3: Trip Type Visibility
1. Select "One Way"
2. **Expected**: Return date field hidden
3. Select "Round Trip"
4. **Expected**: Return date field visible

---

## 7️⃣ Troubleshooting

### Issue: AppShowIfDirective not working
**Solution**: Ensure `BookingContext` is provided at route level:
```typescript
// booking-trip.route.ts
{
  path: '',
  providers: [BookingContext], // ← Must provide here
  loadComponent: ...
}
```

### Issue: Query params not updating
**Solution**: Check `queryParamsHandling` is set:
```typescript
this.router.navigate([], {
  queryParams: {...},
  queryParamsHandling: 'merge' // ← Important!
});
```

### Issue: Values not normalized
**Solution**: Use `setTripType()` method, not direct form access:
```typescript
// ✅ Normalized automatically
this.bookingCtx.setTripType('Round Trip'); // → 'round-trip'
```

---

## 📌 Summary

| Feature | Purpose | Key Benefit |
|---------|---------|-------------|
| **BookingContext** | Centralized state | Single source of truth, reactive |
| **AppShowIfDirective** | Conditional rendering | Declarative, auto-updates |
| **Query Params** | State persistence | Shareable links, back/forward |

---

**Last Updated**: Dec 2025  
**Maintained by**: Alma Development Team

