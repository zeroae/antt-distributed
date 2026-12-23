# A history is a finite list of invocations and responses

Status: Accepted

Our `History` was a family of operations, possibly infinitely many, each with a start time, a return time and a response. An operation that never returned could not be written down. We take the definitions of Herlihy and Wing (1990) as they stand: a history is a finite list of invocations and responses, and a pending invocation is one that no matching response follows. `Linearizable` and `SeqConsistent` are defined over these lists and replace the versions with times. Condition L2 is the one corrected in 2021 (Sela, Herlihy, Petrank), because the printed one makes the paper's Theorem 1 false.

## Considered Options

- **Keep the operations with times, and add pending ones.** The smallest change. But it asks for a point in time for each operation where the paper asks for an order, and since a history may be infinite there, Theorem 1 is false without a further condition.
- **Both forms side by side.** Nothing published breaks, but the library would have two definitions of linearizability.

## Consequences

- The definitions ask that object names can be compared, since "the events of H on x" cannot be picked out of a list otherwise. The paper does not mention it. Excluded middle gives it for every set of names, so the classical library can state the theorems without it.
- A sequential specification may read which process calls, as in the paper. `SeqSpec` does not change: it is given the pair of process and operation. It gives the members of the paper's set that have nothing pending, which is all that linearizability reads. `PendingSpec` adds which invocations may be left pending in each state, and with it the whole set is given.
- Sequential consistency treats pending invocations as linearizability does: each may be answered or left out. That rule is ours, since the paper is silent on it. With nothing pending, the definition is the paper's.
- Linearization points are no longer the definition. That a history has them exactly when it is linearizable becomes a theorem (Claim 1 of the 2021 paper). There a point is a step of its own, written into the history between the events, and not a position given as a number. The proof that linearizability is local works on these steps: it leaves out those of the other objects, or interleaves the objects in the order of the history.
- Times are gone from histories. An infinite run is covered through its finite beginnings, each of which is a history. That is sound because a beginning of a linearizable history is linearizable.
