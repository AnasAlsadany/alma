# Select Input Usage Examples

## Basic Usage

### 1. Simple Select (No Search)
```html
<app-select-input
  label="Country"
  placeholder="Select your country"
  [required]="true"
  [options]="countryOptions"
  formControlName="country"
></app-select-input>
```

### 2. Searchable Select
```html
<app-select-input
  label="Country"
  placeholder="Select your country"
  [required]="true"
  [options]="countryOptions"
  [searchable]="true"
  formControlName="country"
></app-select-input>
```

### 3. Searchable Select with Clear Option
```html
<app-select-input
  label="Country"
  placeholder="Select your country"
  [required]="true"
  [options]="countryOptions"
  [searchable]="true"
  [clearable]="true"
  formControlName="country"
></app-select-input>
```

### 4. Multiple Selection with Search
```html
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

## Component Configuration

### Input Properties
| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `label` | string | '' | Input label text |
| `placeholder` | string | 'Select' | Placeholder text |
| `required` | boolean | false | Whether the field is required |
| `disabled` | boolean | false | Whether the input is disabled |
| `options` | SelectOption[] | [] | Array of selectable options |
| `multiple` | boolean | false | Enable multiple selection |
| `searchable` | boolean | false | **Enable search functionality** |
| `clearable` | boolean | false | Show clear button for single select |
| `errorMessage` | string | '' | Error message to display |
| `showError` | boolean | false | Whether to show error state |
| `helpText` | string | '' | Help text below the input |

### SelectOption Interface
```typescript
interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  group?: string;
}
```

## Search Functionality

### When to Use Search
- **Large option lists** (10+ options)
- **Complex option names** that are hard to find
- **User experience improvement** for better discoverability
- **Mobile applications** where scrolling long lists is cumbersome

### Search Behavior
- **Real-time filtering** as user types
- **Case-insensitive** search
- **Partial matching** (e.g., "saud" matches "Saudi Arabia")
- **No results handling** with user-friendly message
- **Keyboard navigation** support

### Performance Considerations
- Search is **client-side only** for optimal performance
- **No API calls** during search
- **Instant results** for better user experience
- **Efficient filtering** algorithm

## Styling and Theming

### CSS Custom Properties
```css
:root {
  --user-theme-color: #007bff;  /* Primary color for focus/hover states */
  --error-color: #E33939;        /* Error state color */
  --border-color: #D6D6D6;       /* Default border color */
  --text-color: #030514;         /* Primary text color */
}
```

### Responsive Behavior
- **Desktop**: Standard dropdown positioning
- **Tablet**: Adjusted spacing and touch targets
- **Mobile**: Full-screen modal dropdown for better UX

## Accessibility Features

### ARIA Support
- Proper `aria-describedby` for help text
- `aria-invalid` for error states
- `aria-expanded` for dropdown state
- Screen reader announcements for search results

### Keyboard Navigation
- **Tab**: Navigate between form elements
- **Enter/Space**: Open/close dropdown
- **Arrow keys**: Navigate through options
- **Escape**: Close dropdown
- **Type**: Search when searchable is enabled

## Best Practices

### 1. Option Labels
- Use **clear, descriptive labels**
- Avoid abbreviations unless widely known
- Keep labels **concise but informative**

### 2. Search Implementation
- Enable search for **lists with 10+ options**
- Provide **meaningful placeholders**
- Consider **grouping options** for very long lists

### 3. Mobile Experience
- Test on **various screen sizes**
- Ensure **touch targets are adequate**
- Verify **keyboard navigation** works

### 4. Performance
- **Limit option count** to reasonable numbers (100-200 max)
- Use **virtual scrolling** for very long lists if needed
- Consider **lazy loading** for dynamic options

## Common Use Cases

### Country Selection
```typescript
countryOptions: SelectOption[] = [
  { value: 'sa', label: 'Saudi Arabia' },
  { value: 'ae', label: 'United Arab Emirates' },
  { value: 'kw', label: 'Kuwait' },
  // ... more countries
];
```

### Role Selection
```typescript
roleOptions: SelectOption[] = [
  { value: 'admin', label: 'Administrator' },
  { value: 'manager', label: 'Manager' },
  { value: 'user', label: 'User' },
  // ... more roles
];
```

### Category Selection
```typescript
categoryOptions: SelectOption[] = [
  { value: 'tech', label: 'Technology' },
  { value: 'finance', label: 'Finance' },
  { value: 'health', label: 'Healthcare' },
  // ... more categories
];
```
