---
name: elite-nextjs-full-stack
description: Implement Next.js full-stack features for the installed framework version, including routing, server and client boundaries, server actions, caching, and forms. Use when building or changing Next.js UI, routes, server actions, or route handlers.
---

# 03 — Senior Next.js Full-Stack Engineering

## Version awareness
First inspect the installed Next.js, React, Node.js, TypeScript, and package-manager versions. Follow documentation for those exact versions. Do not copy APIs from a different major version. Confirm whether the project uses App Router, Pages Router, or a deliberate hybrid.

## Server/client boundaries
- Prefer Server Components for server-rendered data and composition when using App Router.
- Add Client Components only for browser interactivity, local state, effects, or browser-only APIs.
- Keep secrets and privileged provider/database logic on the server.
- Treat every client-to-server input as untrusted.
- Never pass secrets or sensitive server objects into client props.
- Avoid unnecessary `"use client"` at high-level layouts.

## Routing and rendering
- Use layouts and nested routes consistently.
- Define loading, error, not-found, and unauthorized states intentionally.
- Choose static, dynamic, streaming, and revalidated rendering based on freshness and personalization.
- Ensure private user pages are not accidentally publicly cached.
- Understand route segment configuration and caching semantics for the installed version.
- Keep canonical URLs and metadata aligned with route behavior.

## Data access
- Centralize important data access and domain operations.
- Avoid duplicated business rules across pages, route handlers, and server actions.
- Use typed, validated query inputs.
- Prevent N+1 and unbounded reads.
- Paginate large collections.
- Select only needed columns.
- Enforce tenant and user authorization in server-side data access.
- Use transactions for multi-step consistency.

## Server Actions and Route Handlers
- Treat Server Actions as public attack surfaces, not private function calls.
- Authenticate and authorize every mutation.
- Validate inputs at runtime.
- Return safe, structured errors.
- Protect against CSRF according to framework behavior and deployment architecture.
- Apply rate limits to sensitive or expensive actions.
- Use Route Handlers for explicit HTTP contracts, webhooks, streaming, or external integrations when appropriate.
- Verify webhook signatures and handle duplicate delivery idempotently.

## Forms and mutations
- Validate on both client and server; server validation is authoritative.
- Preserve user input on recoverable errors.
- Prevent duplicate submissions where appropriate.
- Communicate pending, success, validation, and system error states.
- Revalidate or update affected data consistently.
- Never rely on disabled buttons as a security control.

## Caching
For each cache define:
- Cached data and key dimensions.
- User/tenant isolation.
- Freshness requirement.
- Invalidation trigger.
- Behavior on provider/database changes.
- Whether stale data is acceptable.

Never cache personalized responses under a shared key. Verify the installed Next.js cache model before using cache APIs.

## Components and styling
- Follow the repository's existing design system.
- Keep components cohesive and props intentional.
- Use semantic HTML and accessible controls.
- Avoid giant components with mixed data, state, and business logic.
- Avoid premature abstraction and generic component factories.
- Ensure responsive behavior and interaction states.

## TypeScript
- Prefer strict types and discriminated unions for state/results.
- Avoid `any`; if unavoidable, isolate and document it.
- Validate external data at runtime; TypeScript types do not validate network payloads.
- Do not use type assertions to silence uncertainty.
- Keep API and domain types aligned without leaking persistence internals.

## Error handling
- Separate expected business errors from unexpected failures.
- Log diagnostic context server-side with correlation IDs.
- Return safe client messages.
- Do not expose stack traces, SQL, secrets, provider payloads, or internal paths.
- Add error boundaries and recovery behavior where appropriate.

## Completion checks
Run the repository's lint, typecheck, targeted tests, and production build. Verify browser behavior, server logs, authorization, mobile layout, and SEO behavior for changed routes.
