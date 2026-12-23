# A possible time vector is defined by clocks and messages, not by cuts

Status: Proposed

Mattern's Theorem 9 says that the consistent cuts and the possible time vectors form isomorphic lattices, and the paper never defines "possible". We call a vector possible when each entry is a value that the process's own clock shows at some moment, zero before its first event, and when it breaks no message's restriction: if the vector has not reached the send, it has not reached the receive. The definition does not mention cuts, so the theorem says something in both directions. The map is the paper's: a cut goes to its time.

That a vector is possible exactly when it is the time of a consistent cut is a theorem beside it.

## Considered Options

- **A vector is possible when it is the time of some consistent cut.** The paper's text allows this reading too. But then every possible vector comes from a cut by definition, and half of the theorem says nothing.
- **Only the restrictions that messages impose, as the paper prints them.** That is too little. An entry could be larger than the number of events of its process, and with an increment of 2 an entry of 1 would count as possible, although no clock shows it and no cut has it as its time.

## Consequences

- The theorem covers every whole increment above zero, not only 1. With increment 1, the condition on an entry says that it is at most the number of events of its process.
- It covers any number of processes. When there are infinitely many, a possible vector must also be zero for all but finitely many of them, since a cut is finite. With a fixed number of processes this holds of itself.
- A process with no event in the cut counts as zero, and no initial event is assumed. The paper assumes one for each process. If that event had time zero, two different cuts would have the same time.
- "Finite" means that some list has exactly the events of the cut. The theorem then needs no axiom. If a cut only had to lie inside some list, the theorem would give excluded middle, and with excluded middle the two meanings are the same. So there is no classical version.
- A lattice is a `JoinSemilattice` with a meet, so the library keeps one order. That the order is inclusion for cuts, and entry by entry for vectors, is a lemma.
