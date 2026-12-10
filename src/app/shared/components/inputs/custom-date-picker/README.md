# Custom Date Picker Component

A beautiful, customizable date picker component with a calendar interface.

## Features

- **Custom Calendar UI**: Beautiful calendar interface instead of browser default
- **Date Selection**: Click on dates to select them
- **Month Navigation**: Navigate between months with arrow buttons
- **Today Highlighting**: Current date is highlighted
- **Date Validation**: Support for min/max date restrictions
- **Clear Function**: Easy way to clear selected date
- **Responsive Design**: Works on desktop and mobile
- **Form Integration**: Implements ControlValueAccessor for reactive forms

## Usage

```html
<app-custom-date-picker
  label="Date of birth"
  placeholder="Select date"
  [required]="true"
  [errorMessage]="dateError"
  [showError]="showDateError"
  [minDate]="minDate"
  [maxDate]="maxDate"
  formControlName="dateOfBirth"
></app-custom-date-picker>
```

## Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `label` | string | '' | Label for the input field |
| `placeholder` | string | 'Select date' | Placeholder text |
| `required` | boolean | false | Whether the field is required |
| `disabled` | boolean | false | Whether the field is disabled |
| `errorMessage` | string | '' | Error message to display |
| `showError` | boolean | false | Whether to show error state |
| `helpText` | string | '' | Help text below the input |
| `minDate` | Date \| null | null | Minimum selectable date |
| `maxDate` | Date \| null | null | Maximum selectable date |

## Events

| Event | Type | Description |
|-------|------|-------------|
| `dateChange` | EventEmitter<Date \| null> | Emitted when date selection changes |

## Styling

The component uses CSS custom properties for easy theming:

```css
.custom-date-picker-container {
  --primary-color: #3b82f6;
  --error-color: #ef4444;
  --border-color: #d1d5db;
  --text-color: #111827;
  --background-color: #ffffff;
}
```

## Calendar Features

- **Month View**: Shows full month with 7-day week layout
- **Day Names**: Shows abbreviated day names (Sun, Mon, Tue, etc.)
- **Date Selection**: Click any date to select it
- **Visual States**:
  - Selected date: Blue background
  - Today: Light blue background
  - Disabled dates: Grayed out
  - Other month dates: Light gray text
- **Navigation**: Previous/Next month buttons
- **Clear Button**: X button to clear selection

## Integration with Forms

The component works seamlessly with Angular reactive forms:

```typescript
// In your component
dateOfBirthControl = new FormControl(null, Validators.required);

// In your template
<app-custom-date-picker
  formControlName="dateOfBirth"
  [required]="true"
></app-custom-date-picker>
```

## Example

```typescript
// Component
export class MyComponent {
  minDate = new Date(1900, 0, 1);
  maxDate = new Date();
  
  dateForm = new FormGroup({
    dateOfBirth: new FormControl(null, Validators.required)
  });
}
```

```html
<!-- Template -->
<form [formGroup]="dateForm">
  <app-custom-date-picker
    label="Date of Birth"
    placeholder="Select your birth date"
    [required]="true"
    [minDate]="minDate"
    [maxDate]="maxDate"
    [errorMessage]="'Please select a valid date'"
    [showError]="dateForm.get('dateOfBirth')?.invalid && dateForm.get('dateOfBirth')?.touched"
    formControlName="dateOfBirth"
  ></app-custom-date-picker>
</form>
```
