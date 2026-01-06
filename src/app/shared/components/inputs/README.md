# Shared Input Components

This directory contains reusable input components that can be used throughout the application. All components are standalone and implement `ControlValueAccessor` for seamless integration with Angular reactive forms.

## Components Overview

### 1. Text Input (`InputTextComponent`)
A versatile text input component supporting various input types.

**Selector:** `app-input-text`

**Features:**
- Multiple input types: text, email, password, number, tel
- Icon support (left/right positioning)
- Validation states (error, disabled, readonly)
- Help text and error messages
- Responsive design

**Usage:**
```html
<app-input-text
  label="Email Address"
  type="email"
  placeholder="Enter your email"
  [required]="true"
  [errorMessage]="emailError"
  [showError]="showEmailError"
  icon="fas fa-envelope"
  iconPosition="left"
  formControlName="email"
></app-input-text>
```

### 2. Select Input (`SelectInputComponent`)
A dropdown/select component with advanced features.

**Selector:** `app-select-input`

**Features:**
- Single and multiple selection
- **Optional search functionality** - enable with `[searchable]="true"`
- Real-time filtering of options
- Clearable selection
- Custom option groups
- Responsive dropdown with enhanced mobile experience

**Usage:**
```html
<!-- Basic select -->
<app-select-input
  label="Country"
  placeholder="Select your country"
  [required]="true"
  [options]="countryOptions"
  formControlName="country"
></app-select-input>

<!-- Searchable select -->
<app-select-input
  label="Country"
  placeholder="Select your country"
  [required]="true"
  [options]="countryOptions"
  [searchable]="true"
  [clearable]="true"
  formControlName="country"
></app-select-input>

<!-- Multiple selection with search -->
<app-select-input
  label="Roles"
  placeholder="Select roles"
  [required]="true"
  [options]="roleOptions"
  [multiple]="true"
  [searchable]="true"
  formControlName="roles"
></app-select-input>
```

**Search Features:**
- **Optional**: Only enabled when `[searchable]="true"`
- **Real-time filtering**: Options are filtered as you type
- **Enhanced mobile experience**: Full-screen dropdowns on mobile devices
- **Keyboard navigation**: Full keyboard support for accessibility
- **No results handling**: Shows "No options found" when search yields no results

### 3. Phone Input (`PhoneInputComponent`)
A phone number input with country code selection.

**Selector:** `app-phone-input`

**Features:**
- Country code dropdown with flags
- Searchable country list
- Default country setting
- Responsive mobile design

**Usage:**
```html
<app-phone-input
  label="Phone Number"
  placeholder="Enter your phone number"
  [required]="true"
  [defaultCountry]="'+966'"
  formControlName="phone"
></app-phone-input>
```

### 4. Textarea Input (`TextareaInputComponent`)
A multi-line text input component.

**Selector:** `app-textarea-input`

**Features:**
- Configurable rows
- Character count display
- Resizable (configurable)
- Min/max length validation

**Usage:**
```html
<app-textarea-input
  label="Description"
  placeholder="Tell us about yourself..."
  [required]="true"
  [rows]="4"
  [maxLength]="500"
  [showCharacterCount]="true"
  [resize]="'vertical'"
  formControlName="description"
></app-textarea-input>
```

### 5. Date Input (`DateInputComponent`)
A date input component with multiple formats.

**Selector:** `app-date-input`

**Features:**
- Multiple date formats (date, datetime-local, month, week)
- Min/max date constraints
- Calendar icon
- Responsive design

**Usage:**
```html
<app-date-input
  label="Birth Date"
  placeholder="Select your birth date"
  [required]="true"
  [format]="'date'"
  [maxDate]="today"
  [showCalendarIcon]="true"
  formControlName="birthDate"
></app-date-input>
```

## Common Properties

All input components share these common properties:

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `label` | string | '' | Input label text |
| `placeholder` | string | '' | Placeholder text |
| `required` | boolean | false | Whether the field is required |
| `disabled` | boolean | false | Whether the input is disabled |
| `readonly` | boolean | false | Whether the input is readonly |
| `errorMessage` | string | '' | Error message to display |
| `showError` | boolean | false | Whether to show error state |
| `helpText` | string | '' | Help text below the input |

## Form Integration

All components implement `ControlValueAccessor`, making them fully compatible with Angular reactive forms:

```typescript
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

export class MyComponent {
  form: FormGroup;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      country: ['', Validators.required],
      phone: ['', Validators.required],
      birthDate: ['', Validators.required],
      description: ['', [Validators.required, Validators.minLength(10)]]
    });
  }
}
```

## Styling

All components use CSS custom properties for theming. You can customize the appearance by setting CSS variables:

```css
:root {
  --user-theme-color: #007bff;
  --error-color: #E33939;
  --border-color: #D6D6D6;
  --text-color: #030514;
}
```

## Responsive Design

All components are mobile-first and include responsive breakpoints:
- **Desktop:** Full layout with side-by-side elements
- **Tablet (≤768px):** Stacked layout, adjusted spacing
- **Mobile (≤480px):** Optimized for touch, larger touch targets

## Demo Component

Use the `InputsDemoComponent` to see all components in action:

```typescript
import { InputsDemoComponent } from '@shared/components/inputs';

// Add to your routes or use directly
```

## Best Practices

1. **Always provide labels** for accessibility
2. **Use appropriate input types** for better UX (email for emails, tel for phones)
3. **Implement proper validation** with meaningful error messages
4. **Use help text** for complex fields
5. **Test on mobile devices** to ensure responsive behavior
6. **Follow ARIA guidelines** for screen readers

## Accessibility Features

- Proper label associations
- ARIA attributes (aria-describedby, aria-invalid)
- Keyboard navigation support
- Screen reader compatibility
- Focus management
- Error announcement

## Browser Support

- **Modern browsers:** Full support
- **IE11+:** Basic support (some features may be limited)
- **Mobile browsers:** Full responsive support
