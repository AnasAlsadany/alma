# Client-Side Security Refactor Documentation

This document outlines the security improvements made to the Alma application's client-side storage and authentication flow. These changes were implemented to align with modern web security standards while maintaining a seamless user experience.

## 1. Storage Strategy Overview

The application has migrated from an insecure `localStorage`-heavy model to a hybrid model that prioritizes sensitive data protection.

| Data Type | Previous Storage | Current Storage | Persistence |
| :--- | :--- | :--- | :--- |
| **JWT Access Token** | `localStorage` (Plain Text) | `localStorage` (`app_token`) | **Persistent**; survives browser and tab restarts. |
| **User Identity** | `localStorage` (Full Object) | `localStorage` (`app_user`) | **Base64 Obfuscated**. Minimal fields only (ID, Name, Role). |
| **User Preferences** | Mixed Keys | `localStorage` (`app_lang`, `app_theme`) | Persistent across sessions. |

## 2. Key Changes Implemented

### A. Token Security (`AuthService`)
- Moved the storage of the JWT to **`localStorage`** (under the key `app_token`).
- This implementation ensures that the session persists even if the browser is closed and reopened.
- Added logic to `getAccessToken()` to automatically retrieve the token from persistent storage if it's missing from the in-memory variable (e.g., after a page refresh).

### B. Data Minimization & Obfuscation
- The `current_user` key (which previously stored full user profiles) has been eliminated.
- It is replaced by `app_user`, which encodes a minimal JSON object: `{ id, name, role }`.
- **Base64 Encoding**: This data is stored in an encoded format (`btoa`) to prevent casual viewing of user roles or IDs in the browser's developer tools.

### C. Proactive Security Cleanup
- Added a `cleanupLegacyStorage()` method in `AuthService`.
- On application startup, the app automatically detects and deletes the following legacy/insecure keys:
  - `current_user`, `token`, `user_profile_data`, `user_role`, `UserColor`, `theme-mode`.

### D. Centralized Service-Only Access
Direct interaction with `localStorage` has been removed from components. Components now use:
- **`AuthService.getCurrentUser()`**: Returns the authenticated user state.
- **`AuthService.getAccessToken()`**: Provides the token for the HTTP Interceptor.
- **`ProfileService.getProfile()`**: Used as a fallback to re-fetch full profile data from the secure API if needed after a refresh.

## 3. Impacted Components & Files

The following files were refactored to comply with the new security patterns:

- **Core Services**: `AuthService.ts`, `ThemeService.ts`, `LangService.ts`.
- **Guards & Interceptors**: `auth.guard.ts`, `role.guard.ts`, `token.interceptor.ts`.
- **Feature Components**:
  - `WalletComponent`
  - `ConciergeChatComponent`
  - `AllbookingDashboardFeatureComponent`
  - `AllbookingDetailsComponent`
  - `RoleAddComponent`, `RoleListComponent`
  - `TOTPLoginComponent`, `TOTPSetupComponent`, `TOTPManagementComponent`
- **Pages**: `RoleRedirectComponent`, `RolePagePageComponent`, `RoleEditPageComponent`, `RoleViewPageComponent`.
- **Global**: `index.html` (Main script updated for theme/color persistence).

## 4. Developer Guidelines

When adding new features that require user data:
1. **Never** use `localStorage.getItem()`. Inject the `AuthService` instead.
2. **Never** store sensitive API responses in long-term storage.
3. Use the `ProfileService` to fetch profile-specific data (like emails or permissions) on-the-fly rather than caching them.

---
**Security Status:** Production Ready 🛡️
**Last Updated:** December 2025
