# A run is an infinite sequence whose steps may be pauses

Status: Accepted

The papers say that a run is either finite or infinite. An infinite run of two components may hold only finitely many actions of one of them, so giving that component's own run means deciding whether it ever acts again, and that has no constructive answer. We define a run as an infinite sequence of states in which each step is an action or a pause that keeps the state. A finite run is one that only pauses from some position on, and two traces are the same when they have the same finite beginnings.

## Considered Options

- **The papers' form: a run is finite or infinite.** Even projecting a trace onto a component then needs a classical principle, so infinite and fair pasting would leave the main library.
- **Both models side by side.** Every theorem would be stated twice.

## Consequences

- Every run in the papers' form is a run here, so a theorem about every run covers the papers' runs.
- A theorem that says a run exists gives one that may have pauses. The classical library has the theorem that turns it into a run in the papers' form, with the same start and the same actions in order. The spec of [#6](https://github.com/zeroae/antt-distributed/issues/6), which defines fairness, adds that the new run is as fair as the old one.
- `Run` replaces the published `StutterRun`, which has no sequence of actions of its own. `Exec` stays, for the finite beginnings of a run.
- The clock theorems are not stated over runs. A run puts all events in one order, and Mattern's theorems are about a partial order. A run still gives the events that they are about, so they apply to it ([ADR-0002-008](0002-008-clocks-over-events-with-finite-past.md)).
