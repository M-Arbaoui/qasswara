# DTOs — pending endpoint verification

Per the Phase 0 Game Data Map (§11), exact WarEra API response schemas were not
extractable in this pass (api2.warera.io/docs renders client-side; the community
docs repo's specs/ files are blocked from automated fetching).

DTOs are intentionally left as empty/minimal placeholders here rather than guessed
shapes — per the AI Development Rules, guessing a response schema and writing a
mapper against it would silently create an assumption. Fill these in once real API
responses have been inspected (see Game Data Map §11 for exactly what's missing).
