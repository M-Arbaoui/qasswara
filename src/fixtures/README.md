# Fixtures — development/visual use only

**Never import anything from this folder into `src/data`, `src/services`, or
`src/engine`.** Per AI Development Rule 8 ("No fake data in production"),
fixtures exist only so UI components can be built and previewed before real
repository implementations exist. They must never be presented as real WarEra
information.

Fixture values in this folder are clearly labeled `FIXTURE_` and every
component that uses one should visibly indicate placeholder state (e.g. via
the DecisionCard's "Data unavailable" path) rather than silently rendering
fixture data as if it were live.

Current fixtures here are for **layout/visual development of the Home
screen's card grid only** — none of the numbers are real WarEra values.
