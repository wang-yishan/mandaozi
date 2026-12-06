# Testing Strategy — World Ecosystem

- **Pure unit tests:** `utils/world-progression.ts` and `server/cms-to-player.ts` with explicit fixtures (no DB).
- **Use-case tests:** `recordWorldEvent()` with fake `WorldContentReader` + fake `WorldProgressStore` (no Next/DB).
- **Contract tests:** same assertions against `DbWorldContentReader` and `MockWorldContentReader` shapes.
- **Integration tests:** seed temp DB → read via content reader → normalize progress for two users (same content, different events/status).

## Existing Tests (reference)

- `src/modules/world/utils/world-progression.test.ts`
- `src/modules/world/server/cms-to-player.test.ts`