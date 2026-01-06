# Testing Input Components

## Quick Test Guide

To test if all input components are working correctly, you can:

### 1. Start the Development Server
```bash
ng serve
```

### 2. Navigate to the Demo Component
Add a route to the demo component in your routing configuration:

```typescript
// In your app.routes.ts or feature routes
import { InputsDemoComponent } from '@shared/components/inputs';

export const routes: Routes = [
  // ... other routes
  {
    path: 'inputs-demo',
    component: InputsDemoComponent
  }
];
```

### 3. Test Each Component

#### Text Input
- Test different types: text, email, password
- Test with and without icons
- Test validation states
- Test required fields

#### Select Input
- Test single selection
- Test multiple selection
- Test searchable options
- Test clearable selection

#### Phone Input
- Test country code selection
- Test phone number input
- Test different countries

#### Textarea Input
- Test character count
- Test resizing
- Test min/max length

#### Date Input
- Test different date formats
- Test min/max date constraints
- Test calendar icon

### 4. Form Integration Test
- Test with reactive forms
- Test validation
- Test form submission
- Test error handling

### 5. Responsive Test
- Test on different screen sizes
- Test mobile layout
- Test touch interactions

## Common Issues to Check

1. **TypeScript Errors**: Make sure no compilation errors
2. **Form Binding**: Ensure formControlName works correctly
3. **Validation**: Check error states display properly
4. **Styling**: Verify CSS classes are applied correctly
5. **Accessibility**: Test with screen readers and keyboard navigation

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)
