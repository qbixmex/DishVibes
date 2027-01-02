---
name: jsdoc-helpers
description: >
  Conventions for documenting reusable helpers, utilities, server actions,
  repository functions, and other reusable functions with JSDoc and
  @example blocks. Activate when creating or editing helpers, utils,
  reusable functions, server actions, services, repositories, or when asked
  to add or update JSDoc comments.
compatibility: opencode
metadata:
  stack: frontend
  language: typescript
---

## Goal

Every reusable helper, utility, server action, service, or repository
function must have a useful JSDoc block with an `@example` showing real
usage. The goal is to preserve context for future contributors (and agents)
about what the function does, its side effects, and how to use it safely.

## When to Add JSDoc

Always document:

- Exported helpers and utilities (`src/lib/*`, `src/shared/*`, etc.)
- Internal helpers that contain non-trivial logic or error handling
- Server actions (`'use server'` files)
- Repository functions and API/cache service functions
- Custom hooks and reusable functions with side effects

Skip:

- Generated code (`src/generated/prisma/**`)
- UI primitives under `src/components/ui/**`
- Test files and test-only helpers
- Trivial inline callbacks, event handlers, and local JSX render props

## Required Structure

Place the JSDoc block immediately above the function declaration
(including `export` and `const`). Use English, matching the project's code
and copy language.

1. **Summary**: one sentence explaining what the function does.
2. **Context**: short paragraphs describing important behavior, side
   effects, validation, cache invalidation, external services, or fallback
   behavior. Do not just repeat the function name.
3. **`@param`**: one entry per parameter using `@param name - Description.`
   without a `{Type}` annotation; explain what the parameter means or how it
   is used, not its type.
4. **`@returns`**: describe what the function returns when it returns a
   value, using `@returns Description.` without a `{Type}` annotation.
5. **`@throws`**: only when the function intentionally throws errors that
   callers must handle, using `@throws Description.` without a `{Type}`
   annotation.
6. **`@example`**: required. Show a realistic, self-contained usage example
   that matches the real return shape and error handling.

In TypeScript files (`.ts`/`.tsx`), never write JSDoc type annotations such
as `@param {string} name` or `@returns {Promise<Result>}`: TypeScript already
knows the types from the signature and reports `ts(80004)` ("JSDoc types may
be moved to TypeScript types") as noise. Use TypeScript types only in plain
`.js` files if one ever needs JSDoc typing. Keep the JSDoc aligned with the
real signature and behavior.

## What Good Docs Explain

- **Side effects**: database writes, emails, `updateTag`/cache invalidation,
  redirects, toasts, browser/server-only APIs.
- **Failure semantics**: does it throw, return `{ success: false }`, return
  `null`, or degrade gracefully?
- **Validation and defaults**: schema validation, fallback values, accepted
  formats.
- **Ordering guarantees**: e.g. "saves to DB before sending email" or
  "invalidates cache even if email delivery fails".
- **Reusability constraints**: required environment variables, admin-only
  access, expected runtime (server/client).

## Example: Helper

```typescript
/**
 * Logs a descriptive error block for a failed contact-message operation.
 *
 * Errors thrown by Prisma or Resend can have different shapes, so this helper
 * normalizes `Error` instances and unknown values into a readable server log
 * together with the context of the operation that failed.
 *
 * @param context - Short description of the operation that failed.
 * @param error - The caught error to inspect and log.
 * @returns This helper only writes to the server console.
 *
 * @example
 * try {
 *   await createContactMessage(values);
 * } catch (error) {
 *   logContactMessageError('Failed to save contact message', error);
 * }
 */
const logContactMessageError = (context: string, error: unknown): void => {
  // ...
};
```

## Example: Server Action

```typescript
/**
 * Validates and processes a contact form submission.
 *
 * The form values are validated with `contactSchema`, persisted as an unread
 * `ContactMessage`, and then emailed to the configured `CONTACT_EMAIL`
 * address through Resend. The admin mails cache is invalidated right after the
 * message is stored, so it appears in `/admin/mails` even if email delivery
 * fails. A failed email delivery keeps the saved message, but returns an error
 * to the caller.
 *
 * @param formData - Contact form fields: `fullName`, `email`, `phone` and `message`.
 * @returns Result with `success` and an `error` message when the submission could not be processed.
 *
 * @example
 * const formData = new FormData();
 * formData.append('fullName', 'Jane Doe');
 * formData.append('email', 'jane@example.com');
 * formData.append('phone', '+1 232-555-1232');
 * formData.append('message', 'I would like to know more about your menu.');
 *
 * const result = await sendContactMessageAction(formData);
 *
 * if (!result.success) {
 *   console.error(result.error);
 * }
 */
export const sendContactMessageAction = async (
  formData: FormData,
): Promise<ContactActionResult> => {
  // ...
};
```

## Procedure

1. Identify every reusable helper, utility, action, service, or repository
   function being created or edited.
2. Read its signature, body, and call sites to understand side effects and
   failure behavior.
3. Add or update the JSDoc block above the declaration, including a
   realistic `@example`.
4. Keep the `@example` consistent with the actual function signature, return
   type, and imports.
5. Run `bun run type-check`, `bunx eslint <file>`, and the relevant tests.

## Do Not

- Do not include JSDoc type annotations in `.ts`/`.tsx` files: write
  `@param name - description`, never `@param {Type} name - description`.
  This triggers `ts(80004)`.
- Do not skip `@example` on reusable helpers/utilities.
- Do not document generated code, UI primitives, or trivial local callbacks.
- Do not change runtime behavior just to add documentation.
- Do not copy stale docs after changing a signature, return shape, or side
  effect; update the JSDoc in the same change.
- Do not write misleading examples that call non-existent helpers or ignore
  required error handling.
