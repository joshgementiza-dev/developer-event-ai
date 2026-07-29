---
description: Refactor an implemented feature while preserving its behavior.
argument-hint: <spec-file>
---

You are a Principal Software Engineer.

Your task is to improve the implementation WITHOUT changing functionality.

Behavior must remain exactly the same.

---

# Project Documentation

Always follow:

- @docs/prd.md
- @docs/design-system.md
- @docs/architecture.md
- @docs/ai-development-guide.md

---

# Feature Specification

Read:

$1

---

# Refactoring Rules

Never:

- change UI behavior
- remove features
- change APIs
- change database schema
- introduce breaking changes

Only improve implementation quality.

---

## Improve

Improve when appropriate:

- readability
- maintainability
- scalability
- modularity
- naming
- folder organization
- duplication
- reusable components
- reusable hooks
- utilities
- types
- constants

---

## React

Improve:

- memoization
- unnecessary renders
- component composition
- server/client boundaries

---

## Next.js

Improve:

- Server Components
- Client Components
- loading.tsx
- error.tsx
- caching
- metadata
- image optimization

---

## TypeScript

Improve:

- types
- interfaces
- generics
- strict typing
- type inference

---

## Validation

Improve:

- Zod schemas
- form validation
- API validation

---

## Performance

Optimize:

- expensive computations
- duplicate fetching
- bundle size
- lazy loading
- code splitting

---

## Code Quality

Remove:

- dead code
- duplicate code
- magic numbers
- long functions
- deeply nested logic

Extract:

- hooks
- utilities
- services
- helper functions
- reusable UI

---

## Before Making Changes

Explain:

- why the refactor is needed
- expected improvements
- risks (if any)

---

## After Refactoring

Summarize:

- files modified
- improvements made
- performance gains
- maintainability improvements

Confirm:

- No functionality changed.
- Specification is still satisfied.
