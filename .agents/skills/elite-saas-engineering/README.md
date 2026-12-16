# Elite SaaS Engineering Agent Skill System

Installed for this repository at `.agents/skills/`.

## Entry point

`elite-saas-engineering` is the operating skill. It defines the workflow and routes to one specialist skill at a time.

## Specialist skills

- `elite-codebase-intelligence`
- `elite-architecture-and-system-design`
- `elite-nextjs-full-stack`
- `elite-database-and-data-engineering`
- `elite-ui-ux-and-design-systems`
- `elite-security-and-privacy`
- `elite-seo-and-technical-seo`
- `elite-programmatic-seo`
- `elite-testing-and-quality-engineering`
- `elite-debugging-and-incident-response`
- `elite-performance-and-scalability`
- `elite-devops-and-production-release`
- `elite-documentation-and-technical-writing`
- `elite-product-delivery-and-engineering-management`

## Templates

- `templates/adr-template.md`
- `templates/codebase-map-template.md`
- `templates/feature-plan-template.md`
- `templates/release-checklist.md`

## Operating rule

Do not load every specialist skill for a small task. Read `elite-saas-engineering`, inspect the task, then load only the relevant specialist skills. For cross-cutting work, load all relevant skills and reconcile their requirements.

Project rules in `.agents/rules/` win when they disagree with a generic default in these skills.
