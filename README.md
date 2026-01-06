# Alma Travel Management System

A comprehensive travel management platform built with Angular 19, featuring multi-language support (English/Arabic), role-based access control, and complete travel booking management.

## 🏗️ Architecture Overview

### Core Technologies
- **Frontend**: Angular 19.2.3 with Standalone Components
- **Styling**: CSS3 with Custom Properties for RTL/LTR Support
- **Internationalization**: @ngx-translate/core (English/Arabic)
- **State Management**: RxJS Observables & Services
- **Authentication**: JWT with TOTP (Two-Factor Authentication)
- **Build Tool**: Angular CLI with Vite

### Project Structure
```
src/app/
├── core/                    # Core services, guards, interceptors
├── feature/                 # Feature modules
├── pages/                   # Page components
├── shared/                  # Reusable components, pipes, directives
├── layouts/                 # Layout components
└── styles/                  # Global styles and themes
```

## 🚀 Features & Modules

### 1. Authentication System (`/feature/Auth/`)
**Status**: ✅ Complete with Translation
- **Login**: Email/password authentication
- **TOTP Login**: Two-factor authentication with QR codes
- **OTP Verification**: SMS/Email verification
- **Password Reset**: Forgot password flow
- **TOTP Management**: Setup, backup codes, management
- **Security Features**: 
  - JWT token management
  - Auto-logout on 401 errors
  - User color persistence
  - RTL/LTR support

### 2. Dashboard System (`/feature/dashboard/`)
**Status**: ✅ Complete with Translation
- **Overview**: Travel statistics and analytics
- **Service Modules**:
  - Flight bookings
  - Hotel reservations
  - Car rentals (Cab)
  - Train bookings
  - Visa applications
  - Insurance management
  - Cruise bookings
  - Excursion planning
  - Holiday packages
  - eSIM services
- **Analytics**: Charts and reporting
- **Real-time Updates**: Live data feeds

### 3. Corporate Management (`/feature/corporate/`)
**Status**: ✅ Complete with Translation
- **Employee Management**:
  - Add/Edit/View employees
  - Role assignments
  - Department hierarchy
  - Guest management
- **Approval Flows**: Multi-level approval system
- **Cost Centers**: Budget allocation and tracking
- **Hierarchy Management**: Organizational structure
- **Booking Management**: All corporate bookings

### 4. Classification System (`/feature/classification/`)
**Status**: ✅ Complete with Translation
- **Grade Management**: Employee grade classifications
- **Destination Management**: Travel destination categories
- **User Assignment**: Assign users to classifications
- **CRUD Operations**: Full create, read, update, delete
- **Status Management**: Active/Inactive states

### 5. Budget Management (`/feature/budget-managment/`)
**Status**: ✅ Complete with Translation
- **Budget Dashboard**: Overview and analytics
- **Department Budgets**: Per-department allocation
- **User Budgets**: Individual budget limits
- **Budget Policies**: Rules and regulations
- **Reports**: Budget utilization reports
- **Allocation Details**: Detailed budget breakdowns

### 6. Profile Management (`/feature/profile/`)
**Status**: ✅ Complete with Translation
- **User Profiles**: Personal information management
- **Company Profiles**: Corporate profile settings
- **Identity Management**: Passport, National ID, Iqama
- **Family Members**: Dependent management
- **Preferences**: User settings and preferences
- **Security Settings**: Password, TOTP management

### 7. Role Management (`/feature/role-feature/`)
**Status**: ✅ Complete with Translation
- **Role Creation**: Define custom roles
- **Permission Management**: Granular permissions
- **Role Assignment**: Assign roles to users
- **Permission Tables**: Visual permission matrix
- **Role Hierarchy**: Role-based access control

### 8. MyAlma System (`/feature/myAlma/`)
**Status**: ✅ Complete with Translation
- **Client Management**: External client management
- **Staff Management**: Internal staff administration
- **Corporate Codes**: Corporate identification
- **Service Fees**: Fee management and billing
- **TMC Integration**: Travel Management Company features

### 9. Travel Management (`/feature/travel-managment/`)
**Status**: ✅ Complete with Translation
- **Trip Purpose**: Travel purpose categorization
- **Booking Management**: End-to-end booking process
- **Approval Workflows**: Multi-level approvals
- **Travel Policies**: Company travel policies

### 10. Help & Support (`/feature/help/`)
**Status**: ✅ Complete with Translation
- **FAQ System**: Frequently asked questions
- **Support Tickets**: Customer support system
- **Documentation**: User guides and help

### 11. Privacy & Legal (`/feature/privacy-policy/`)
**Status**: ✅ Complete with Translation
- **Privacy Policy**: Data protection policies
- **Terms & Conditions**: Legal terms
- **Compliance**: Regulatory compliance

## 🎨 Shared Components (`/shared/`)

### UI Components
- **Tables**: Custom table with sorting, filtering, pagination
- **Forms**: Input components (text, select, date, phone, etc.)
- **Charts**: Bar charts, donut charts, analytics
- **Cards**: Custom cards and confirm dialogs
- **Buttons**: Custom button components
- **Modals**: Reusable modal components

### Layout Components
- **Headers**: Role-specific headers (Admin, Corporate, Staff)
- **Footers**: Application footer
- **Navigation**: Side navigation and breadcrumbs
- **Page Headers**: Consistent page headers

### Utility Components
- **Loading**: Spinners and loading states
- **Snackbar**: Toast notifications
- **Theme Toggle**: Dark/Light mode
- **Language Toggle**: English/Arabic switching
- **No Data**: Empty state components

## 🌐 Internationalization (i18n)

### Supported Languages
- **English** (`en.json`): 1,500+ translation keys
- **Arabic** (`ar.json`): 1,500+ translation keys with RTL support

### Translation Features
- **Dynamic Language Switching**: Real-time language changes
- **RTL/LTR Support**: Complete right-to-left layout support
- **Logical CSS Properties**: Modern CSS for direction support
- **Font Optimization**: Arabic font support with `font-display: swap`
- **Date/Number Formatting**: Locale-specific formatting

## 🔐 Security Features

### Authentication & Authorization
- **JWT Tokens**: Secure token-based authentication
- **TOTP**: Two-factor authentication with QR codes
- **Role-Based Access**: Granular permission system
- **Route Guards**: Protected routes and navigation
- **Auto-Logout**: Session management on token expiry

### Data Protection
- **Input Validation**: Client and server-side validation
- **XSS Protection**: Sanitized inputs and outputs
- **CSRF Protection**: Cross-site request forgery prevention
- **Secure Headers**: HTTP security headers

## 🎯 Performance Optimizations

### Build Optimizations
- **Angular CLI**: Optimized production builds
- **Tree Shaking**: Dead code elimination
- **Lazy Loading**: Feature-based code splitting
- **Bundle Analysis**: Optimized chunk sizes

### Runtime Optimizations
- **OnPush Change Detection**: Optimized change detection
- **RxJS Operators**: Efficient data streams
- **Virtual Scrolling**: Large dataset handling
- **Image Optimization**: Lazy loading and compression

### Network Optimizations
- **HTTP Interceptors**: Request/response optimization
- **Caching**: Strategic data caching
- **Preconnect**: Early connection establishment
- **Critical CSS**: Inlined critical styles

## 📱 Responsive Design

### Breakpoints
- **Mobile**: 320px - 768px
- **Tablet**: 768px - 1024px
- **Desktop**: 1024px+
- **Large Desktop**: 1440px+

### RTL/LTR Support
- **Logical Properties**: `inset-inline-start`, `margin-inline-start`
- **Direction Classes**: Dynamic direction switching
- **Icon Mirroring**: RTL-appropriate icon orientation
- **Text Alignment**: Context-aware text alignment

## 🧪 Testing Strategy

### Unit Testing
- **Jest**: Component and service testing
- **Angular Testing Utilities**: TestBed and component testing
- **Mock Services**: Isolated unit tests

### Integration Testing
- **Cypress**: End-to-end testing
- **API Testing**: Service integration tests
- **User Flow Testing**: Complete user journey testing

## 🚀 Development Workflow

### Getting Started
```bash
# Install dependencies
npm install

# Start development server
ng serve

# Build for production
ng build --configuration production

# Run tests
ng test

# Run e2e tests
ng e2e
```

### Code Quality
- **ESLint**: Code linting and formatting
- **Prettier**: Code formatting
- **Husky**: Git hooks for quality checks
- **TypeScript**: Strict type checking

## 📊 Project Statistics

### Code Metrics
- **Total Components**: 200+ components
- **Total Services**: 50+ services
- **Translation Keys**: 1,500+ keys per language
- **Routes**: 100+ application routes
- **Features**: 11 major feature modules

### File Structure
- **Feature Modules**: 11 modules
- **Shared Components**: 50+ reusable components
- **Pages**: 30+ page components
- **Services**: 50+ business logic services
- **Guards**: 4 route guards
- **Interceptors**: 4 HTTP interceptors

## 🔄 Development Roadmap

### Phase 1: Core Features ✅
- [x] Authentication system
- [x] Dashboard and analytics
- [x] Corporate management
- [x] User profile management
- [x] Internationalization

### Phase 2: Business Logic ✅
- [x] Classification system
- [x] Budget management
- [x] Role and permission management
- [x] Travel management
- [x] Help and support

### Phase 3: Advanced Features ✅
- [x] TOTP authentication
- [x] RTL/LTR support
- [x] Performance optimizations
- [x] Responsive design
- [x] Security enhancements

### Phase 4: Future Enhancements 🚧
- [ ] Mobile app integration
- [ ] Advanced analytics
- [ ] AI-powered recommendations
- [ ] Third-party integrations
- [ ] Advanced reporting

## 🤝 Contributing

### Development Guidelines
1. **Component Structure**: Follow Angular best practices
2. **Translation**: Always add translation keys for new text
3. **RTL Support**: Ensure RTL compatibility for new components
4. **Testing**: Write tests for new features
5. **Documentation**: Update documentation for new features

### Code Standards
- **TypeScript**: Strict mode enabled
- **Angular Style Guide**: Follow official style guide
- **Component Naming**: Use kebab-case for selectors
- **Service Naming**: Use camelCase with descriptive names
- **File Organization**: Feature-based organization

## 📞 Support

For technical support or questions:
- **Documentation**: Check this README and inline comments
- **Issues**: Create GitHub issues for bugs
- **Features**: Submit feature requests via GitHub
- **Contact**: Reach out to the development team

---

**Version**: 1.0.0  
**Last Updated**: January 2025  
**Angular Version**: 19.2.3  
**Node Version**: 18+  
**Browser Support**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
