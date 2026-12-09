# Deepening

Deepen cluster of shallow modules safely, given dependencies. Assumes vocabulary in [SKILL.md](SKILL.md): **module**, **interface**, **seam**, **adapter**.

## Dependency categories

When assessing deepening candidate, classify dependencies. Category determines how deepened module tested across seam.

### 1. In-process

Pure computation, in-memory state, no I/O. Always deepenable: merge modules, test through new interface directly. No adapter needed.

### 2. Local-substitutable

Dependencies with local test stand-ins (PGLite for Postgres, in-memory filesystem). Deepenable if stand-in exists. Test deepened module with stand-in running in test suite. Seam internal; no port at module's external interface.

### 3. Remote but owned (Ports & Adapters)

Own services across network boundary (microservices, internal APIs). Define **port** (interface) at seam. Deep module owns logic; transport injected as **adapter**. Tests use in-memory adapter. Production uses HTTP/gRPC/queue adapter.

Recommendation shape: _"Define a port at the seam, implement an HTTP adapter for production and an in-memory adapter for testing, so the logic sits in one deep module even though it's deployed across a network."_

### 4. True external (Mock)

Third-party services (Stripe, Twilio, etc.) you don't control. Deepened module takes external dependency as injected port; tests provide mock adapter.

## Seam discipline

Apply seam principles in [SKILL.md](SKILL.md): port only where two adapters justified (typically production + test). Keep internal seams private even when own tests use them.

## Testing strategy: replace, don't layer

- Old unit tests on shallow modules become waste once tests at deepened module's interface exist; delete them.
- Write new tests at deepened module's interface.
- Tests assert observable outcomes through interface, not internal state.
- Tests should survive internal refactors — describe behaviour, not implementation. If test must change when implementation changes, it tests past interface.
