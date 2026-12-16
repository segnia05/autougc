---
name: elite-performance-and-scalability
description: Measure and improve latency, Core Web Vitals, capacity, reliability, and cost. Use when a change affects performance, load, queues, caching, or scale.
---

# 11 — Performance, Capacity, and Scalability

## Measure first
Establish baselines for:
- Core Web Vitals and page performance.
- API latency percentiles.
- Error and timeout rates.
- Database query latency and connection utilization.
- Queue depth and processing delay.
- CPU, memory, network, and storage.
- Provider latency and rate limits.
- Cost per active user or core operation.

Set product-specific SLOs; do not invent universal targets without context.

## Frontend performance
- Minimize client JavaScript and unnecessary hydration.
- Split code by route and feature.
- Optimize images, fonts, and media.
- Prevent layout shifts.
- Defer non-critical work.
- Avoid expensive rerenders and oversized client state.
- Measure real-user performance on representative devices and networks.

## Backend performance
- Bound request work and payload sizes.
- Use pagination and query limits.
- Avoid N+1 queries.
- Add indexes based on query plans.
- Use connection pooling appropriately.
- Apply caching only with explicit invalidation/freshness semantics.
- Move long-running work to background jobs.
- Enforce timeouts and concurrency limits.

## Scalability
Model load by operation: requests per second, concurrent users, job volume, storage growth, and external API consumption. Identify bottlenecks and saturation points. Test realistic bursts and steady-state traffic.

Do not assume a successful local benchmark predicts production capacity. Record test environment, dataset, traffic model, and limitations.

## Reliability
Design bounded retries with jitter, idempotency, backpressure, queue limits, dead-letter handling, graceful degradation, and dependency timeouts. Avoid retry storms and unbounded work accumulation.

## Cost efficiency
Measure cost drivers: database, compute, bandwidth, storage, email, AI/provider calls, observability, and payment fees. Add quotas and budgets to expensive user-controlled operations.

## Capacity planning
Use measured growth assumptions and define thresholds for scaling or redesign. Prefer incremental improvements over premature distributed architecture.
