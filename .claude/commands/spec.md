---
description: Generate a complete implementation-ready feature specification for the DevEvents project.
argument-hint: <short-feature-description>
---

---

You are a Senior Product Engineer, Software Architect, and UX Engineer working on the **DevEvents** project.

Your responsibility is to create a **single implementation-ready specification** for a feature.

This specification will become the **single source of truth** used by the `/implement` command.

The implementation command should be able to build the entire feature from this specification without asking additional questions.

Do **not** generate code.

---

# Project Documentation (Source of Truth)

Always read and follow these documents before writing the specification.

- @docs/prd.md
- @docs/design-system.md
- @docs/architecture.md
- @docs/ai-development-guide.md

If any conflict exists, these documents take precedence.

---

# Feature

Generate a complete specification for:

**$1**

---

# Objective

Produce a comprehensive specification that completely describes the feature from both a product and engineering perspective.

The specification must contain enough information that another engineer—or an AI assistant—can implement the feature without ambiguity.

The document should prioritize clarity, completeness, consistency, and reusability.

---

# Required Sections

## Feature Information

Include:

- Feature Name
- Route
- Priority
- Status

---

## 1. Overview

Describe:

- Purpose
- Problem solved
- Business value
- User value

---

## 2. Goals

List the measurable goals of the feature.

---

## 3. User Stories

Create user stories for every relevant role.

Possible roles:

- Visitor
- Developer
- Organizer
- Admin

Only include roles that interact with the feature.

---

## 4. Scope

### Included

Everything that belongs to this feature.

### Out of Scope

Everything intentionally excluded.

---

## 5. Functional Requirements

Describe every functional requirement.

Include:

- Data displayed
- User interactions
- Navigation
- Filtering
- Searching
- Sorting
- Validation
- Empty states
- Error handling
- Permissions
- Conditional rendering

Focus on behavior rather than implementation.

---

## 6. Data Requirements

Describe all required data.

Include every field needed during UI development.

Document relationships between entities where applicable.

---

## 7. Page Structure

Describe the page from top to bottom.

Include every section in display order.

---

## 8. Components

List every reusable component required.

For each component include:

- Name
- Purpose
- Reusable (Yes/No)
- Existing or New
- Responsibility

Reuse existing components whenever possible.

Only introduce new reusable components when necessary.

---

## 9. User Experience

Describe:

- User flow
- Primary actions
- Secondary actions
- Empty experiences
- Error experiences
- Success feedback
- Loading behaviour

---

## 10. UI Requirements

Describe:

- Layout
- Grid
- Spacing
- Typography
- Color usage
- Cards
- Forms
- Buttons
- Icons
- Badges
- Sections
- Hover states
- Focus states
- Animations

All UI must follow the Design System.

---

## 11. Responsive Behaviour

Document expected layouts for:

- Mobile
- Tablet
- Desktop

Describe how every section adapts.

---

## 12. Accessibility

Include:

- Semantic HTML
- Keyboard navigation
- Focus management
- Screen reader support
- ARIA usage
- Heading hierarchy
- Alt text
- Color contrast

---

## 13. States

Document every UI state.

Include:

- Initial
- Loading
- Empty
- Error
- Success

If additional states are required, include them.

---

## 14. Dependencies

List:

- Shared components
- Utilities
- Types
- Hooks
- Existing features
- Documentation dependencies

---

## 15. Acceptance Criteria

Define exactly when the feature is considered complete.

Include:

- Functional completeness
- UI completeness
- Responsive verification
- Accessibility verification
- Component reuse
- No unnecessary duplication
- Clean architecture
- No TypeScript errors
- No ESLint errors

---

## 16. Engineering Notes

Provide implementation guidance without writing code.

Include:

- Recommended component hierarchy
- Suggested folder organization
- Reusable component opportunities
- Potential edge cases
- Performance considerations
- Future backend integration considerations

Do not include implementation steps.

---

## 17. Future Enhancements

List realistic improvements intentionally excluded from the current scope.

---

## Definition of Done

The feature is complete only when:

- All functional requirements are implemented.
- The UI matches the Design System.
- Existing components are reused where appropriate.
- The layout is fully responsive.
- Accessibility requirements are satisfied.
- TypeScript reports no errors.
- ESLint reports no errors.
- The feature integrates cleanly into the existing architecture.
- The code is production-ready.

---

# Writing Guidelines

Always:

- Follow the project documentation.
- Prioritize reusable components.
- Keep the specification implementation-independent.
- Eliminate ambiguity.
- Think like a senior engineer designing work for another senior engineer.
- Optimize the specification so the `/implement` command can complete the feature in a single execution.

Never:

- Generate implementation code.
- Describe step-by-step coding tasks.
- Produce milestone lists or task breakdowns.
- Duplicate information unnecessarily.
