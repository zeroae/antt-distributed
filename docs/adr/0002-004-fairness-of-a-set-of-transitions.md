# Fairness is owed to a set of transitions, from every position on

Status: Proposed

The papers disagree on what fairness is owed to. Lynch and Tuttle name a class of actions, and a step that leaves the state unchanged counts. Lamport counts only steps that change the state. Neither reading implies the other, and we need both: the first for pasting and CAP, the second for his rules WF1 and SF1. So fairness is owed to a set of transitions (old state, action, new state), and each reading is one way to choose the set. A run is weakly fair to the set when, from every position on, a transition of it is later taken or none is later enabled. It is strongly fair when, from every position on, one is later taken or none is enabled from some later position on. Lamport gives both in these words on page 12 of his 1994 paper.

## Considered Options

- **The papers' printed formulas.** They say that the set is taken again and again, or not enabled again and again (for strong fairness: or not enabled from some position on). To say which of the two holds needs the limited principle of omniscience, and the prototype proves that nothing weaker is enough. A theorem that concludes that a run is fair would then tend to leave the main library.
- **One paper's reading only.** With Lynch and Tuttle's, WF1 and SF1 cannot be stated as printed. With Lamport's, the pasting theorem on fair traces would need a second definition.
- **Fairness of two state predicates, "enabled" and "taken".** We published this, as `StateWeakFairness` and `StateStrongFairness`, and drop it. Nothing ties the predicates to an action, so a bad choice of them makes the assumption hold for no reason, and fairness of actions does not imply it.

## Consequences

- One definition covers finite and infinite runs. For a finite run, weak and strong fairness both say that no transition of the set is enabled in the last state.
- The printed formulas imply our definitions with no axiom, so WF1 and SF1 also hold for fairness as printed. The main library proves the other direction from the limited principle of omniscience, and the classical library has it with no assumption.
- WF1 needs no axiom, exactly as printed. SF1 as printed is equivalent to Markov's principle: a sequence of marks that is not without a mark has one somewhere. The main library has SF1 with that principle as an assumption, and a version that assumes nothing, whose third premise says where the set becomes enabled. The classical library has SF1 as printed.
