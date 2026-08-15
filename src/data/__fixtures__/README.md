# Test fixtures — real captured evidence, test-only

**Never imported by production code (`src/data/repositories`, `src/data/mapper`,
`src/services`, `src/engines`) — test files only.**

These three JSON files are byte-for-byte extractions of the `exampleResult`
field from the real captured API samples in `/docs/api-samples/` (source:
`majimawrks/warera-api-docs`, commit `2074c36bf97026fc4f80b1b7f87a4bdffa78fc01`
— see that folder's `PROVENANCE.md` and `QASWARA_API_Verification_Round2.md`
for why these are treated as genuine captures with identifiers redacted, not
fabricated schemas).

Used here to validate the Zod DTO schemas actually accept real API shapes,
and as realistic (not invented) input for repository/mapper unit tests.
