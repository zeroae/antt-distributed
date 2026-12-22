# Theorems that need excluded middle live in a second library

Status: Proposed

Some of the papers' theorems may have no constructive proof, and this library's main claim is that it accepts no axiom. What can be proved without axioms goes in the main library, `distributed`. A theorem that needs excluded middle keeps the paper's statement and goes in a second library that builds on `distributed` and accepts AnTT's axiom `Prim.Axiom.lem`. AnTT splits its own real numbers the same way, into `reals` and `reals_classical`.

## Considered Options

- **Excluded middle as a hypothesis, in the main library.** It needs no second library, but every user of such a theorem must supply the hypothesis, and the statement is no longer the paper's.
- **Constructive statements only.** Nothing is assumed, but a statement weakened until it can be proved may no longer be the paper's theorem.
