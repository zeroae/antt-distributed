# Theorems that need excluded middle live in a second library

Status: Proposed

Some of the papers' theorems may have no constructive proof, and this library's main claim is that it accepts no axiom. What can be proved without axioms goes in the main library, `distributed`. A theorem that needs excluded middle keeps the paper's statement and goes in a second library that builds on `distributed` and accepts AnTT's axiom `Prim.Axiom.lem`. AnTT splits its own real numbers the same way, into `reals` and `reals_classical`.

A proof may assume a principle weaker than excluded middle, such as the limited principle of omniscience: that every sequence of marks either has a mark or has none. Such a proof needs no axiom, so it goes in the main library, and its comment names the assumption. The paper's theorem, with no such assumption in its statement, goes in the classical library, which proves the principle from the axiom. Nothing in the main library assumes excluded middle itself. AnTT does the same: `sup_resized` in `reals` assumes that propositions can be resized.

Both libraries ship in the one npm package `@zeroae/antt-distributed`, and the classical one is its folder `distributed-classical/`. AnTT refuses a project that uses a classical theorem until that project's own file accepts excluded middle, so a user of the main library alone meets no axiom.

## Considered Options

- **Excluded middle as a hypothesis, in the main library.** It needs no second library, but every user of such a theorem must supply the hypothesis, and the statement is no longer the paper's.
- **Constructive statements only.** Nothing is assumed, but a statement weakened until it can be proved may no longer be the paper's theorem.
- **An npm package of its own for the classical library.** The main package could then say "zero axioms" without a qualifier, but there would be two versions to keep in step and a second package to publish.
- **Every proof with a classical assumption in the classical library.** Each result would have one home, but a user who can prove the weaker principle in their own case would have to mount a library that accepts an axiom they do not need.
