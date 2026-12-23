# A replica is correct when it has not crashed for ever

Status: Proposed

Shapiro et al. promise that an update at one correct replica reaches all correct ones, and call a process correct when it is "non-crashed", which is about one moment. Read so, the promise fails in a run where every channel works: a replica makes an update and crashes for ever before it sends anything. Their crashed processes may recover with their memory intact, so a crash is a pause, perhaps for ever. We call a replica correct in a run when it is always up again later. The paper's assumptions on its channels then give eventual delivery.

## Considered Options

- **Correct means never crashed.** A replica that crashes once and recovers would be promised nothing.
- **Correct as printed, about one moment.** Theorem 1 still holds, since it assumes eventual delivery, but a working network would not meet that assumption.
- **No crashes in the model, and any set of replicas taken as the correct ones.** Nothing would tie that set to what happens in the run.

## Consequences

- The object is the paper's: any start state, an order in which two states that are each at most the other give the same answers, and updates that grow the state. One thing is more general: an update is given the replica that makes it. A counter can then raise its own entry. When the caller names the entry, two replicas can raise the same one, and a merge loses an increment.
- The replicas and the states in transit are one system. A state that was sent may arrive many times, in any order, or never. Theorem 1 is about every run, so this covers networks that promise more, such as the queues of [ADR-0002-006](0002-006-network-of-queues-that-may-lose.md).
- This system and object replace the published `CvRdtSpec`, `cvrdt_lts` and `cvrdt_monotone`, whose single replica also merges states that no replica ever had. Each published specification is an instance of the new object.
- Strong convergence holds for all replicas, crashed ones too. Termination is proved and not assumed, since a method is a function and runs in one step.
- Nothing here needs excluded middle. A theorem about every run covers the paper's runs, so the classical library gets no version of its own.
