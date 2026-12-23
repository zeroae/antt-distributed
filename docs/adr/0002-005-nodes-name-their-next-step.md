# Fair runs exist when each set of transitions can name its next one

Status: Proposed

The proofs of CAP and CALM extend a finite run to a fair one, and neither paper says why that run exists. We prove it under a condition: in each state, each of the countably many sets to which fairness is owed either names one of its transitions or shows that it has none. For CAP this becomes part of what an algorithm is: each task of a node can name a step that it can take now, or knows that it has none, and it may still have several. Gilbert and Lynch do not state this, and the spec says so. The condition keeps CAP in the main library, with no axiom.

## Considered Options

- **No condition, with the axiom of choice in the classical library.** The prototype proves that fair runs exist for all systems exactly when excluded middle and dependent choice both hold. Excluded middle tells that a step exists, and picking one again and again takes choice. CAP would then rest on an axiom beyond excluded middle, and leave the main library.
- **A second, classical CAP for nodes whose states and messages can be listed.** Excluded middle alone is enough there. It is one more theorem to build, for nodes that cannot tell what they can do next.

## Consequences

- One lemma serves CAP and CALM. It also takes a set of allowed transitions, and the added part of the run stays inside it. This is how no message crosses the partition, and how no request arrives.
- CALM needs no condition, since a node of its networks can always act.
- For a single set the condition is also necessary, so it cannot be weakened there.
- The same run is strongly fair. With no assumption the lemma says that a set that is enabled again and again is taken again and again. Strong fairness as we define it follows from the limited principle of omniscience, and needs exactly that.
