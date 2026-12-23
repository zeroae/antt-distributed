# Automata compose as a countable family, not two at a time

Status: Accepted

Lynch and Tuttle (1989) compose a countable family of automata, and our `compose` took exactly two. We compose a countable family, and two automata are a family over `Bool`. The paper also asks that no action belongs to infinitely many components. We ask for a number for each action, from which on no component has it, because the composition computes the role of an action from that number. With it the pasting theorem, finite, infinite and fair, needs no axiom. The classical library has the theorem with the condition in the paper's words.

## Considered Options

- **Keep `compose` for two automata beside the family.** Nothing published breaks, and a state of two automata stays a pair. But the library would have two compositions, each with its own theorems.
- **The third condition in the paper's words only.** The role of an action could then not be computed, and the whole theorem would leave the main library.
- **No third condition, as in the 1987 report.** Its lemmas are then false for infinitely many components. The research note `0002-runs-fairness-and-cap.md` has a counterexample, by hand.
- **Fairness classes as a field of the automaton.** The paper has them there. But every automaton would have to supply them, also where nobody asks about fairness. They are a record of their own, given only to the theorems on fairness.

## Consequences

- The states of all components are in one universe level. The published `compose` allowed two.
- The projections onto the left and the right component, and the two lemmas that lift an invariant, become one of each, for any component.
- Pasting lets the components take turns. One that has reached a visible action waits until the trace gets there, and a turn in which nothing can happen is a pause. This works because runs may pause.
- With the paper's own runs, the theorem on external traces is equivalent to the limited principle of omniscience, already for two automata. So that form is in the classical library.
- That outputs are disjoint matters only for fairness. It puts each action in one fairness class of the composition, and fair traces need it in the direction from the composition to a component.
