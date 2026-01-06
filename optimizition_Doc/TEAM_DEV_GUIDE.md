# Developer Guide: User Data & Security Patterns

This guide explains how to correctly retrieve and manage user identity, roles, and profile information following the security refactor. **Direct access to `localStorage` for user data is now strictly forbidden.**

## 1. Core Services

### A. `AuthService` (Identity & Role)
Use this service for quick access to identity and authentication state.

- **`getCurrentUser(): IUser | null`**: Returns the minimal user object (`id`, `name`, `role`). 
- **`isAuthenticated(): boolean`**: Returns true if a valid token exists and the user is logged in.
- **`getAccessToken(): string | null`**: Returns the JWT token (managed automatically by Interceptors).

**⚠️ Important**: The object returned by `getCurrentUser()` is **Frozen**. You cannot modify its properties (e.g., `user.role = 'admin'` will fail).

### B. `ProfileService` (Full User Details)
Use this service when you need the complete user profile (email, phone, company details, etc.).

- **`getProfile()`**: Fetches the full profile from the secure API. Use this in components like Profile Settings or Dashboards where the minimal identity isn't enough.

---

## 2. How to use in Components

### Accessing the Role (for Redirection/Logic)
```typescript
import { AuthService } from '../core/auth/auth.service';

constructor(private authService: AuthService) {
  const user = this.authService.getCurrentUser();
  if (user?.role === 'super_admin') {
    // Perform admin logic
  }
}
```

### Accessing Full Profile Data
If the user object from `AuthService` is empty or you need more fields, fetch them from the API:

```typescript
import { ProfileService } from '../feature/profile/profile.service';
import { AuthService } from '../feature/Auth/auth.service';

constructor(private profileService: ProfileService, private authService: AuthService) {}

ngOnInit() {
  const user = this.authService.getCurrentUser();
  
  if (!user || !user.role) {
    // Manual fallback if data isn't in memory yet (e.g., first load after refresh)
    this.profileService.getProfile().subscribe(res => {
       const fullUser = res.user || res;
       console.log('User Role:', fullUser.role);
    });
  }
}
```

---

## 3. The "New Rules" (Security Standards)

1. **NO DIRECT `localStorage`**: Never use `localStorage.getItem('current_user')` or similar. The data is now encoded and managed exclusively by `AuthService`.
2. **Tab-Scoped Challenges**: The `challenge_id` (used during OTP) is stored in `sessionStorage`. It survives a refresh but is wiped when the tab is closed for security.
3. **Internal vs External APIs**: The `tokenInterceptor` automatically protects your token. It will **not** send your JWT to third-party domains (like image hosts or external analytics). You don't need to worry about token leakage when calling external URLs.
4. **Logout Cleanup**: Using `authService.logout()` is the only authorized way to end a session. It clears tokens, identity, and reinitializes the theme/color services.

## 4. Why these changes happened?
- **Persistence**: Tokens now survive browser restarts.
- **Protection**: Minimal data is stored in plain text (Obfuscation).
- **Integrity**: User state is frozen to prevent runtime tampering.
- **Compliance**: Implemented a strict Content Security Policy (CSP) to block malicious scripts.

---
*For any questions regarding auth architecture, contact the Frontend Security Lead.*

# Developer Guide: User Data & Security Patterns

This guide explains how to correctly retrieve and manage user identity, roles, and profile information following the security refactor. **Direct access to `localStorage` for user data is now strictly forbidden.**

## 1. Core Services

### A. `AuthService` (Identity & Role)
Use this service for quick access to identity and authentication state.

- **`getCurrentUser(): IUser | null`**: Returns the minimal user object (`id`, `name`, `role`). 
- **`isAuthenticated(): boolean`**: Returns true if a valid token exists and the user is logged in.
- **`getAccessToken(): string | null`**: Returns the JWT token (managed automatically by Interceptors).

**⚠️ Important**: The object returned by `getCurrentUser()` is **Frozen**. You cannot modify its properties (e.g., `user.role = 'admin'` will fail).

### B. `ProfileService` (Full User Details)
Use this service when you need the complete user profile (email, phone, company details, etc.).

- **`getProfile()`**: Fetches the full profile from the secure API. Use this in components like Profile Settings or Dashboards where the minimal identity isn't enough.

---

## 2. How to use in Components

### Accessing the Role (for Redirection/Logic)
```typescript
import { AuthService } from '../core/auth/auth.service';

constructor(private authService: AuthService) {
  const user = this.authService.getCurrentUser();
  if (user?.role === 'super_admin') {
    // Perform admin logic
  }
}
```

### Accessing Full Profile Data
If the user object from `AuthService` is empty or you need more fields, fetch them from the API:

```typescript
import { ProfileService } from '../feature/profile/profile.service';
import { AuthService } from '../feature/Auth/auth.service';

constructor(private profileService: ProfileService, private authService: AuthService) {}

ngOnInit() {
  const user = this.authService.getCurrentUser();
  
  if (!user || !user.role) {
    this.profileService.getProfile().subscribe(res => {
       const fullUser = res.user || res;
       console.log('User Role:', fullUser.role);
    });
  }
}
```

---

## 3. The "New Rules" (Security Standards)

1. **NO DIRECT `localStorage`**: Never use `localStorage.getItem('current_user')` or similar. The data is now encoded and managed exclusively by `AuthService`.
2. **Tab-Scoped Challenges**: The `challenge_id` (used during OTP) is stored in `sessionStorage`. It survives a refresh but is wiped when the tab is closed for security.
3. **Internal vs External APIs**: The `tokenInterceptor` automatically protects your token. It will **not** send your JWT to third-party domains (like image hosts or external analytics). You don't need to worry about token leakage when calling external URLs.
4. **Logout Cleanup**: Using `authService.logout()` is the only authorized way to end a session. It clears tokens, identity, and reinitializes the theme/color services.

## 4. Why these changes happened?
- **Persistence**: Tokens now survive browser restarts.
- **Protection**: Minimal data is stored in plain text (Obfuscation).
- **Integrity**: User state is frozen to prevent runtime tampering.
- **Compliance**: Implemented a strict Content Security Policy (CSP) to block malicious scripts.

---
*For any questions regarding auth architecture, contact the Frontend Security Lead.*
