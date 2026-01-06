---
description: Component Refactoring Workflow for Angular
---

# Component Refactoring Workflow

This workflow describes the steps to refactor an Angular component for better readability and maintainability without changing business logic.

## 1. Analysis

- [ ] **Read the Code**: Understand the existing logic, dependencies, and template structure.
- [ ] **Identify Improvements**: Look for long methods, complex logic, hardcoded data, and poor naming.
- [ ] **Check for Signal Opportunties**: Identify state that can be converted to Signals or Computed properties.

## 2. Refactoring TypeScript

- [ ] **Data Extraction**: Move static mock data or configuration objects to constants outside the class or in a separate file.
- [ ] **Signal Conversion**: Convert `BehaviorSubject` or standard properties to `signal` or `computed`.
- [ ] **Readonly Modifiers**: Mark properties that shouldn't be reassigned as `readonly`.
- [ ] **Grouping**: Organize class members logically (Dependencies, State, Computed, Methods).
- [ ] **Comments**: Add JSDoc comments to public methods and complex logic.

## 3. Refactoring HTML

- [ ] **Formatting**: Break long attributes onto new lines for better readability.
- [ ] **Self-Closing Tags**: Use self-closing tags for components without content (e.g., `<app-comp />`).
- [ ] **Control Flow**: Ensure modern control flow (`@if`, `@for`) is used if available (Angular 17+).

## 4. Verification

- [ ] **Static Analysis**: strict check of the code for any type errors.
- [ ] **Logic Check**: Verify that `computed` properties rely on the correct signals.
- [ ] **No Regression**: Ensure inputs/outputs and event handlers function exactly as before.

## 5. Clean Up

- [ ] **Remove Unused Imports**: optimize imports.
- [ ] **Format Document**: Apply standard formatting (Prettier/ESLint).
