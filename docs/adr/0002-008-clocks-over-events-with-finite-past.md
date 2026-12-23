# The clock theorems are about events with a finite causal past

Status: Proposed

Mattern's theorems are about a set of events with a partial order, for a fixed number of processes. We state them over a computation: each process has a finite or infinite sequence of events, and an event that receives a message names the event that sent it. Nothing puts the events of different processes in an order but happens-before. The theorems ask that no event happens before itself and that each event has a finite causal past, for any number of processes. With a fixed number of processes the second condition follows from the first, so the paper's own statement is a case, and the library states it too.

## Considered Options

- **One numbering of all events, each send before its receives.** The recursion that computes the clocks is then plain, and a first prototype was written so. But the paper has no such numbering, and the theorem would leave open whether the clocks depend on the one that was chosen.
- **The shared run.** It puts all events in one order, which is what these theorems must not assume.
- **Only the condition that there is no cycle.** With infinitely many processes it is too little: each process can wait on the next one for ever, and then the clock rule has more than one solution.
- **Only a fixed number of processes.** It is the paper's case, but a run whose processes have no bound would not be covered, although the same proof covers it.

## Consequences

- The clock is the only solution of Mattern's rule, so a theorem about it holds for any clocks that follow the rule, however they are computed.
- The rule lets each event advance its own entry by any whole number above zero, and adding 1 is a case. The paper also allows real numbers, and we do not.
- `VectorClockRules` goes, with its theorems: it assumed the direction from clocks to happens-before, which is now proved. `vc_lt` becomes the paper's order, `u ≤ v` and `u ≠ v`.
- Any run whose receives come after their sends gives a computation, finite or infinite, so the theorems apply to runs without being stated over them.
- No axiom is needed.
