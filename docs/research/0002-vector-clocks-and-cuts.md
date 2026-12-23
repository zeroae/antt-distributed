# What Mattern and Fidge state about clocks and cuts

Research for [What Mattern and Fidge state about clocks and cuts](https://github.com/zeroae/antt-distributed/issues/27), read on 2026-12-22.

## Sources

- **[M]** Friedemann Mattern, "Virtual Time and Global States of Distributed Systems", read in full from [ETH Zürich](https://www.vs.inf.ethz.ch/publ/papers/VirtTimeGlobStates.pdf). Its first page says: "This is an edited version, with minor alterations, of the paper with same title which originally appeared in the Proceedings of the International Workshop on Parallel and Distributed Algorithms (Chateau de Bonas, France, October 1988), M. Corsnard et al. (ed.) copyright 1989 Elsevier Science Publishers B. V. (North-Holland), with author's permission." Its pages are numbered 120–131, and those are the page numbers below. The 1989 printing itself was not found: the copies at [MIT](https://courses.csail.mit.edu/6.852/01/papers/VirtTime_GlobState.pdf) and [Washington](https://homes.cs.washington.edu/~arvind/cs425/doc/mattern89virtual.pdf) are the same edited version.
- **[F]** Colin J. Fidge, "Timestamps in Message-Passing Systems That Preserve the Partial Ordering", Australian Computer Science Communications 10(1), February 1988, pages 56–66. Read in full from a scan at the [University of Kentucky](https://www.cs.uky.edu/~manivann/cs570/Fidge.pdf).

The quoted definitions, theorems and formulas were checked against the page images, since the text layers lose symbols. Paragraphs marked **Remark** are this note's reading, not the paper's words. Where a remark says "tested", a script checked the claim on 3,000 random runs of at most 4 processes and 8 events. That is evidence, not a proof.

## Summary

**Mattern**

- **Event structure:** a set `E` with an irreflexive partial order `<`, the smallest relation that contains the order within each process and send-before-receive, and is transitive (pp. 121–122).
- **Theorem 9** (p. 127): "For an event set E, the lattice of consistent cuts and the lattice of possible time vectors are isomorphic." The proof is left to the reader.
  - A consistent cut is a *finite* set of events closed under `<` (Definition 3, p. 123). The lattice operations are `∪` and `∩`.
  - Vectors are ordered by component. The operations are the componentwise max and min.
  - **"Possible" is never defined.** The text supports two readings, which agree: the time `t_X` of some consistent cut `X`, or a vector that breaks none of the restrictions that messages impose (p. 128). A spec has to choose one.
- **Theorem 10** (p. 127): `e < e'` iff `C(e) < C(e')`, and `e ∥ e'` iff `C(e) ∥ C(e')`. The paper calls it a consequence of Theorem 9.
- **Theorem 11** (p. 128): for `e` at process `P_i` and any `e' ≠ e`, `e < e'` iff `C(e)[i] ≤ C(e')[i]`. Theorems 10 and 11 share one informal argument of a few sentences.

**Fidge**

- The matching statement is equation EA1 (p. 59), not a numbered theorem: `e_p → f_q` iff `T_{e_p}[p] < T_{f_q}[p]`. It compares one component, so it matches Theorem 11, not Theorem 10.
- **Fidge's asynchronous clocks are not Mattern's.** On a receive, the sender's component becomes one more than the value received (rule RA4). With these clocks Theorem 10 is false, and Fidge's own Figure 4 refutes it. Theorem 11 with `≤` is false too.

**Both**

| Question | Mattern | Fidge |
|---|---|---|
| Is the set of events finite? | Not said. Cuts must be finite, which would need no saying if `E` were. This note therefore reads the theorems as covering finite and infinite runs. | Not said. The rules update clocks as the program runs, so nothing limits them to finite runs. |
| Is the number of processes fixed? | Yes: `n` is "the total number of processes" (p. 126). | Yes, "for the purposes of this discussion"; an extension to processes created later is sketched (p. 62). |
| May one event be both a send and a receive? | Usually not, but the paper allows it: in message-driven models one event receives a message and sends "any finite number" (p. 121). | Not said for asynchronous signals. A synchronous communication is "a single, shared event" of two processes (p. 61). |

**What cannot be copied as written** (details below)

1. Definition 5 assumes "an initial event for each process". If that event is in `E` with time zero, Theorems 10 and 11 are false and the map of Theorem 9 is not one-to-one. If it is left out, a cut without events of some process needs a convention.
2. "Possible time vector" has no definition.
3. Read literally, a receive is stamped after the tick but before the merge. Theorem 10 is then false.
4. An infinite run with infinitely many processes needs more than "no cycles": every event must have a finite causal past. With a fixed `n`, no cycles is enough.
5. The proof of Theorem 6 ends in `=` where it needs `≠`.

## Mattern

### Events and causality — pp. 121–122, section 2

> In an abstract setting, a process can be viewed as consisting of a sequence of *events*, where an event is an atomic transition of the local state which happens in no time. […] Usually, events are classified into three types: send events, receive events, and internal events. An *internal event* only causes a change of state. A *send event* causes a message to be sent, and a *receive event* causes a message to be received and the local state to be updated by the values of the message. Notice, however, that in so-called *message-driven* models of distributed computing (e.g., the *actor model*) there is only one type of event: The receipt of a message triggers the execution of an atomic action resulting in a local state update and in any finite number of messages sent to other processes. Because of their simplicity, message-driven models are attractive from an abstract point of view.

> Events are *related*: Events occurring at a particular process are totally ordered by their local sequence of occurrence, and each receive event has a corresponding send event. […] Formally, an *event structure* [13] is a pair (E, <), where E is a set of events, and '<' is an irreflexive partial order on E called the *causality relation*. Event structures represent distributed computations in an abstract way. For a given computation, e < e' holds if one of the following conditions holds:
>
> (1) e and e' are events in the same process and e precedes e',
>
> (2) e is the sending event of a message and e' the corresponding receive event,
>
> (3) ∃e'' such that e < e'' and e'' < e'.
>
> The causality relation is the smallest relation satisfying these conditions.

Two events "are mutually independent (denoted by e ∥ e') if ¬(e < e') & ¬(e' < e)" (p. 125, section 6). So `e ∥ e` holds.

Conditions on messages:

- A message may stay unreceived: "A cut is consistent if every message received was sent (but not necessarily vice versa!)" (p. 123).
- Messages may overtake each other: they "may be received out of order" (abstract, p. 120).
- Transmission delays are "unpredictable (but non-zero)" (p. 120).

**Remarks**

- **Irreflexivity is a condition, not a consequence.** The smallest relation with (1)–(3) can have cycles when the messages are arbitrary. A model has to rule them out.
- **Infinite runs.** The clock of an event is computed from its causal past, so that past has to be finite. With fixed `n`, irreflexivity is enough. Going back from an event, each return to a process lands on an earlier event of its sequence, and there are only `n` processes, so every backward path ends. An event has at most two direct predecessors, the one before it in its process and the send, so the past is finite. With infinitely many processes this fails: let process `k` receive from process `k + 1` and then send to process `k − 1`, for every `k`. There is no cycle, but the recursion that computes the clock of a receive never ends.
- **One send with several receives.** The paper says "the corresponding receive event", so one message has one receive. The theorems do not need this (tested, with sends that are received by several events and events that both receive and send).

### Cuts — pp. 122–123, section 3

> Formally, we augment the set of events E to include a new so-called cut event c_i for each process P_i: E' = E ∪ {c_1, …, c_n} (n denotes the number of processes). Connecting these events in the diagram yields the *cut line*. A cut partitions E into two sets PAST (those events that happen before the cut) and FUTURE (those events that happen after the cut) [2]. Let <_l denote the local event order (i.e., e <_l e' iff e < e' and e and e' occur at the same process). Then we can formally identify a cut with its PAST set yielding the following definition:

> **Definition 1** *A cut C of an event set E is a finite subset C ⊆ E such that e ∈ C & e' <_l e → e' ∈ C.*

> **Definition 2** *A cut C_1 is later than cut C_2 if C_1 ⊇ C_2.*

> **Theorem 1** *With operations ∪ and ∩ the set of cuts of a partially ordered event set E forms a lattice.*
>
> The proof is straightforward. Recall that a lattice is a partially ordered set any two of whose elements have a greatest lower bound *inf* and a least upper bound *sup*. Obviously, *inf* = C_1 ∩ C_2 and *sup* = C_1 ∪ C_2 for any two cuts C_1, C_2.

> **Definition 3** *A consistent cut C of an event set E is a finite subset C ⊆ E such that e ∈ C & e' < e → e' ∈ C.*

> **Theorem 2** *The set of consistent cuts is a sublattice of the set of all cuts.*
>
> The simple proof that the consistent cuts are closed under ∪ (*sup*) and ∩ (*inf*) is left to the reader.

> **Theorem 3** *For a consistent cut consisting of cut-events c_1, …, c_n, no pair of cut-events is causally related, i.e., ¬(c_i < c_j) & ¬(c_j < c_i) for all cut events c_i, c_j.* (pp. 123–124)

> **Theorem 4** *For any time diagram with a consistent cut consisting of cut-events c_1, …, c_n, there is an equivalent time diagram where c_1, …, c_n occur simultaneously, i.e., where the cut line forms a straight vertical line.* (p. 124)

Theorems 3 and 4 are "stated without proofs (but see [14] and [3])" (p. 123).

**Remarks**

- **A lattice here needs only binary bounds.** The empty set is a consistent cut and the least one. If `E` is infinite there is no greatest cut.
- **Cut events are not events of `E`.** Theorem 3 is false for the greatest event of each process in the cut: a send and its receive, when nothing comes before them, form a consistent cut, and one happens before the other. Definition 5 lets either stand in for `c_i`.
- "Obviously, because e <_l e', the set of consistent cuts is a subset of the set of all cuts" (p. 123) lacks a few words: `e <_l e'` *implies* `e < e'`.

### Clock rules — p. 126, section 7

> For that, we equip each process P_i with a clock C_i consisting of a *vector* of length n, where n is the total number of processes. […] With each event the local clock "ticks". A process P_i ticks by incrementing its own component of its clock:
>
> C_i[i] := C_i[i] + 1.
>
> (Any real-valued increment d > 0 instead of 1 is acceptable). As before, ticking is considered to occur before any other event action, and the *timestamp C(e) of an event e* is the clock value after ticking. […] As in Lamport's original scheme each message gets a piggybacked timestamp consisting of the vector of the local clock. […] The receiver combines its own knowledge about global time (C_i) and the approximation it receives (t) simply by
>
> C_i := *sup*(C_i, t)
>
> where t is the timestamp of the message and *sup* is the componentwise maximum operation, i.e., *sup*(u, v) = w such that w[i] = max(u[i], v[i]) for each component i.

> **Theorem 5** *At any instant of real time ∀i, j : C_i[i] ≥ C_j[i].* (p. 127)

Its reason: "since only process P_i can advance the i-th component of global time, it always has the most accurate knowledge of its own local time" (pp. 126–127).

**Remarks**

- **The timestamp of a receive must include the merge.** "The clock value after ticking", with ticking "before any other event action", would leave the merge out, and Theorem 10 would fail for a message that brings its receiver the first news of the send. Figure 13 shows merged values, so that is what is meant.
- **Tick then merge equals merge then tick.** The message's `i`-th component is at most `C_i[i]` (Theorem 5), so `vc_tick p (vc_join loc m)` gives the same vector.
- **The start value is not stated.** Section 7 gives no rule for it. Figures 12 and 13 start at zero, and section 6 assumes zero for scalar clocks in one example (p. 126). Without a rule Theorem 5 can fail: some process could start with a value for `P_i` above `P_i`'s own.

### Order on vectors and the time of a cut — p. 127, section 7

> **Definition 4** *For two time vectors u, v*
>
> *u ≤ v iff ∀i : u[i] ≤ v[i].*
>
> *u < v iff u ≤ v & u ≠ v, and*
>
> *u ∥ v iff ¬(u < v) & ¬(v < u).*

The text calls this `∥` "reflexive and symmetric".

> **Definition 5** *Let X be a cut and c_i denote the cut event of process P_i (or the maximal event of P_i belonging to X if no special cut events exist—recall that we assume the existence of an initial event for each process). Then*
>
> *t_X = sup(C(c_1), …, C(c_n))*
>
> *is called the* global time of cut X. *(Notice that sup is associative).*

> As Figure 14 shows, different cuts can have the same time ((2, 1, 2, 0) in the example). However, for *consistent* cuts the time is unique yielding a practical *consistency criterion* for cuts:

> **Theorem 6** *Let X and c_i be defined as in Definition 5. X is consistent iff t_X = (C(c_1)[1], …, C(c_n)[n]).*
>
> *Proof:*
>
> (1) If X is consistent then by Theorem 4 we can assume that c_1, …, c_n happen at the same instant of real time. Then Theorem 5 applies and yields the result.
>
> (2) If X is inconsistent then there exists a message sent after c_i by some process P_i and received before c_j by another process P_j. If t denotes the timestamp of the message then c_i[i] < t[i] ≤ c_j[i]. Therefore t_X = (C(c_1)[1], …, C(c_n)[n]).

**Remarks**

- **Typo.** The last `=` must be `≠`. Step (2) shows that `t_X[i]` is greater than `C(c_i)[i]`. All three copies print `=`.
- **The initial event.** "Recall" refers to nothing earlier: the paper mentions initial events only here. Three readings:
  - *The initial event is in `E` and its time is zero.* Then Theorem 10 is false, since zero is below the clock of every later event of every process. Theorem 11 is false for the same reason. The map `X ↦ t_X` of Theorem 9 is not one-to-one, since the empty cut and a cut of initial events only both have time zero.
  - *The initial event is in `E` and ticks like any other.* Theorems 10 and 11 hold. `t_X` is still undefined for a cut that lacks some initial event, and Definitions 1 and 3 allow such cuts, the empty one among them.
  - *There is no initial event in `E`, and a process with no event in `X` contributes the zero vector.* All of the theorems hold (tested). This matches Figure 14, where the fourth process has no event and its component is 0.
- **Do cut events tick?** If they did, as "with each event the local clock ticks" suggests, every `t_X` would grow by `(1, …, 1)`. The value (2, 1, 2, 0) in Figure 14 shows that they do not.
- **Theorem 6 without time diagrams.** Step (1) goes through Theorem 4, which has no proof here. A direct argument: whatever `c_j` knows of `P_i` comes from an event of `P_i` in its causal past, and that event is in `X` because `X` is closed.

### The structure of vector time — pp. 126–128, sections 7 and 8

What the paper says about "possible" vectors:

> Moreover, it is somewhat arbitrary whether in Figure 13 global time is incremented by (0, 0, 0, 0), (0, 1, 0, 0), (0, 1, 0, 1) or by (0, 0, 0, 0), (0, 0, 0, 1), (0, 1, 0, 1)—both sequence are possible and reflect the flow of time for different but equivalent time diagrams. However, time (1, 3, 0, 0) can never be observed for the computation depicted in Figure 13, it is an "impossible" clock value. (p. 126)

> **Theorem 7** *For any n > 0, (N^n, ≤) is a lattice.*
>
> The proof is obvious. For any two vectors u, v ∈ N^n the least upper bound is simply *sup*(u, v) and the greatest lower bound is *inf*(u, v), where *inf* is defined analogously to *sup* by replacing *max* by *min*. (Instead of N^n, we can use Z^n, Q^n or R^n). Things become more interesting if we consider only the *possible* time vectors of an event set E. In analogy to Theorem 2 one can prove
>
> **Theorem 8** *The set of possible time vectors of an event set E is a sublattice of (N^n, ≤).*
>
> In fact, it is possible to "identify" a consistent cut X with its time vector t_X. The identification of possible time vectors and consistent cuts leads to the following main theorem:
>
> **Theorem 9** *For an event set E, the lattice of consistent cuts and the lattice of possible time vectors are isomorphic.*
>
> This is the isomorphism we were looking for! Again, we leave the proof to the reader. Theorem 9 has a nice and important consequence:
>
> **Theorem 10** *∀e, e' ∈ E : e < e' iff C(e) < C(e') and e ∥ e' iff C(e) ∥ C(e').* (p. 127)

> However, time cannot always spread freely in all dimensions, messages put *restrictions* on the development of time—a message sent by process P_i when C_i[i] = s and received by process P_j when C_j[j] = r induces the restriction C[i] < s → C[j] < r or equivalently ¬(C[i] < s & C[j] ≥ r). (p. 128)

**Remark: what "possible" can mean.** It is not "the clock of some event": (0, 1, 0, 1) is called possible on p. 126, and no event in Figure 13 has it. Two readings fit the text:

- **A. By cuts.** `v` is possible when `v = t_X` for some consistent cut `X`. This follows the sentence on identifying cuts with vectors. That `t` is onto is then true by definition. What is left to prove is that `t` is injective, that `X ⊆ Y` iff `t_X ≤ t_Y`, and that the vectors are closed under max and min (Theorem 8).
- **B. By restrictions.** `v` is possible when it breaks no message's restriction (p. 128). This says nothing of cuts, so Theorem 9 says more. The paper leaves out one condition: `v[i]` may not exceed the number of events of `P_i`, when that number is finite. The inverse of `t` takes the first `v[i]` events of each process.

With increment 1 and zero start values the two agree (tested). Reading B needs increment 1. Reading A also works with other increments. A spec could define by A and prove B as a lemma.

**Remarks on Theorem 9**

- **State the map.** The theorem says only that the two lattices "are isomorphic". Theorem 10 needs more: that `X ↦ t_X` is the isomorphism.
- **Infinite `E`.** The theorem still holds, since every cut is finite. With `ℕ → ℕ` clocks and infinitely many processes, a possible vector is zero in all but finitely many places, which reading B would have to say.
- **A cut has to be a set of events.** If it were defined as a vector of prefix lengths, Theorem 9 would be assumed, not proved.

### Theorem 11 and the argument for both — p. 128, section 8

> **Theorem 11** *If e occurs at process P_i then for any event e' ≠ e : e < e' iff C(e)[i] ≤ C(e')[i].*
>
> From the pictorial meaning of the causality relation the correctness of Theorem 10 and Theorem 11 is easy to see. If event e can causally affect event e', then there must exist a path of causality in the time diagram which propagates the (local) time knowledge of event e to event e'. Propagating time knowledge t along a path can only *increase* t. Conversely, if event e' "knows" the local time of e, there must exist a causality path from e to e'. (See also [6] and [5]).

Reference [5] is Fidge's paper.

**Remarks**

- **Steps the argument leaves out.** (a) Growth along a path gives `C(e) ≤ C(e')`, not `<`. Strictness comes from the tick of `e'` at its own process, with Theorem 5. (b) The converse needs an induction over the run: a component `i` with value at least `C(e)[i]` came along a path from `e` or from a later event of `P_i`.
- **From Theorem 9 to Theorem 10.** The paper does not say how. One way: the events at or before `e` form a consistent cut `↓e`, and its time is `C(e)`. Then `e < e'` iff `↓e ⊊ ↓e'` iff `C(e) < C(e')`. This uses that `↓e` is finite.
- **The second half of Theorem 10** follows from the first by the definitions of `∥`. It holds for `e = e'`, where both sides are true.
- **Different events have different clocks.** This follows from Theorem 11, not from Theorem 10. The paper does not say it.

### Scope and conditions

The third column is this note's reading: the paper says that cuts are finite and nothing about `E`.

| Result | Rests on | Runs | Conditions the paper states |
|---|---|---|---|
| Theorem 9 | Definitions 3 and 5, "possible" (undefined) | finite and infinite `E`, finite cuts | `n` processes, an initial event for each process |
| Theorem 10 | Definition 4, clock rules (p. 126), `∥` (p. 125) | finite and infinite `E` | none beyond the clock rules |
| Theorem 11 | clock rules (p. 126) | finite and infinite `E` | `e` occurs at `P_i`, `e' ≠ e` |

None of the three asks for channels that keep order, or for every message to be received.

## Fidge

### The relation — pp. 57 and 64

> The aim therefore is to implement the relation "→" ("happened before") in which a → b iff a must occur before b in all possible event interleavings for this particular distributed computation, i.e. a can causally affect b. If a ↛ b and b ↛ a then the two events may have occurred concurrently, i.e. they form part of a consistent slice of the global program state. This is denoted "a ↔ b". Lamport (1978) notes that → is irreflexive since it is not meaningful to say that an event happened before itself, i.e. a ↛ a. (p. 57)

Appendix A (p. 64) uses Lamport's definition, which it quotes:

> "the smallest relation satisfying the following three conditions: (i) If a and b are events in the same process, and a comes before b, then a → b. (ii) If a is the sending of a message by one process and b is the receipt of the same message by another process, then a → b. (iii) If a → b and b → c then a → c."

As in Mattern, an event is concurrent with itself: "c ↛ c […] which implies that c ↔ c" (p. 59). Fidge has no definition of a cut; "consistent slice" stays informal.

### Clock rules, asynchronous case — p. 58

Timestamps are arrays `[c_1, c_2 … c_n]` "with an integer clock value for every process in the network". `e_p` is an event `e` executed by process `p`, and `T_{e_p}` is its timestamp array.

> **Rule RA1:** Initially all values are zero.
>
> **Rule RA2:** The local clock value is incremented at least once before each atomic event.
>
> **Rule RA3:** The current value of the entire timestamp array is piggybacked on every outgoing signal.
>
> **Rule RA4:** Upon receiving a signal, a process sets the value of each entry in the timestamp array to be the maximum of the two corresponding values in the local array, and in the piggybacked array received. The value corresponding to the sender, however, is a special case and is set to be one greater than the value received (to allow for transit time), but only if the local value is not already greater than that received (to allow for signal "overtaking" as described below), i.e.
>
> ```
> q?other_array; /* receive timestamp array from process q */
> if local_array[q] ≤ other_array[q] then
>     local_array[q] := 1 + other_array[q];
> for i := 1 to n do
>     local_array[i] := max(local_array[i], other_array[i]);
> ```
>
> […]
>
> **Rule RA5:** Values in the timestamp arrays are never decremented.

### The statement that corresponds to Mattern's — p. 59

> Timestamps attached to the stored records of events are compared as follows:
>
> e_p → f_q **iff** T_{e_p}[p] < T_{f_q}[p]  (EA1)
>
> In essence this says that event e_p must have occured before event f_q iff process q has received a signal from p (either directly or indirectly) that was sent after, or at the same time as, the execution of e_p.

**How it differs from Mattern**

- **One component, not whole vectors.** EA1 is the counterpart of Theorem 11.
- **`<`, not `≤`, and no condition `e ≠ f`.** This works because of RA4: for `p ≠ q`, `T_{f_q}[p]` is one more than the own component of the last event of `p` that happens before `f_q`. EA1 holds with these clocks (tested). It is false with Mattern's, where a receive can have the same sender component as the send.
- **Theorem 10 is false with Fidge's clocks.** In Figure 4 (p. 60), process 1 has events a [4,0], b [5,0] and c [6,0], and the second process receives b's signal at y [6,3]. As vectors [6,0] < [6,3], and `6 ≤ 6` in the first component, but c does not happen before y: c comes after the send, and EA1 gives `6 < 6`. So Mattern's Theorems 10 and 11 both fail for c and y.
- **Concurrency** is the definition of `↔` with EA1 applied both ways. It is used in examples and not stated as a result.

**Remarks**

- The sentence that explains EA1 is wrong for `p = q`, where no signal is needed. The signal must also have arrived by `f_q`.
- "The desired relation is, of course, transitive" (p. 57) stands between sentences on concurrency. It can only be meant of `→`. Concurrency is not transitive, as Mattern says (p. 127).

### The proof — Appendix A, pp. 64–65

It aims "to improve our confidence in the algorithms by showing that they correctly implement the desired relation" (p. 64). Its steps:

1. **(i)** Same process: `T_{a_r}[r] < T_{b_r}[r]`, "trivially true due to rules RA2 and RA5".
2. **(ii)** Send and receive: with `b_s⁻` the event just before `b_s` in process `s`, RA4 gives `T_{a_r}[r] < T_{b_s}[r]` in both cases of its test.
3. **(iii)** Transitivity: from `T_{a_r}[r] < T_{b_s}[r]` and `T_{b_s}[r] ≤ T_{c_t}[r]` (equation 11).
4. **The converse:** "It remains to be shown that the algorithm implements the 'smallest' relation →, i.e. there are no other cases where → holds. Informally this can be inferred from EA1 and the observation that T_{f_q}[p] can *only* be incremented in two ways, by signal reception (rule RA4) or by the passage of time when both events are in the same process (rule RA2)." (p. 65)

**Remarks**

- The converse, from clocks to causality, is not proved. It is the direction that the library assumes as `vc_past_complete`.
- Equation (11) for different processes is said to follow "from (9) and rules RA4 and RA5", with no argument. It needs an induction along the path from b to c.
- Each step assumes `→` and applies EA1, the claim itself. It has to be read as checking that EA1's right side meets Lamport's three conditions.

### Synchronous case — pp. 60–62, 65–66

Both partners exchange arrays and take the maximum, with no special case for the sender (rules RS1–RS4, p. 61). The comparison is:

> e_p → f_q **iff** T_{e_p}[p] ≤ T_{f_q}[p] ∧ T_{e_p}[q] < T_{f_q}[q]  (ES1, p. 61)

Condition (ii) of the relation becomes: "(ii') If a is an output/input and b is the corresponding input/output and a → c then b → c" (p. 65).

**Remark.** (ii') is incomplete. It gives the two halves of a communication the same successors, but not the same predecessors. Let process 1 have a, then b, and let l, the first event of process 2, be b's partner. ES1 gives `a → l`, which is what is wanted, but (i), (ii') and (iii) do not. Mattern has no synchronous case, so this does not touch Theorems 9–11.

### Number of processes — p. 62

> For the purposes of this discussion we have assumed that there are a fixed number of processes allocated when the program begins execution, as in occam (INMOS, 1984). However, provided that all processes can be *uniquely* identified, the algorithms can be trivially extended to handle dynamic process creation. In this case the timestamp "arrays" should be thought of as extendable lists […]. When comparing timestamps, if no entry exists for one of the processes involved we simply substitute zero.

**Remark.** This is the closest that either paper comes to the library's `ℕ → ℕ` clocks.

## How the library differs

At e56907d:

| Library | Papers |
|---|---|
| `EventSystem`: any type with any two relations `local_ord` and `msg_ord` | Mattern: processes that are sequences of events, one send for each receive, and causality without cycles |
| `HappensBefore`: smallest transitive relation that contains both | The same as Mattern's (1)–(3) and Lamport's (i)–(iii); irreflexive only when a clock is given (`hb_irreflexive`) |
| `Concurrent`: also asks for `a ≢ b` | Mattern and Fidge: an event is concurrent with itself |
| `VC = ℕ → ℕ`: a component for every number | Vectors of length `n`, with `n` fixed |
| `vc_le` | The same as `≤` in Definition 4 |
| `vc_lt`: `u ≤ v` and some coordinate strictly smaller | Definition 4: `u ≤ v` and `u ≠ v`. For fixed `n` the two are equivalent. For `ℕ → ℕ`, finding the coordinate from `u ≠ v` needs Markov's principle, which is not constructive |
| `vc_tick`, `vc_join`, `vc_zero` | Mattern's rules, with the zero start that the paper leaves out. Not Fidge's RA4, which adds one to the sender's component |
| `VectorClockRules`: a clock assignment with three assumed properties | Clocks computed by the rules. `vc_past_complete` is Theorem 11 from right to left; Fidge's asynchronous clocks do not satisfy it (c and y in Figure 4), although the comment credits Fidge |
| `vc_rules_characterize_hb` | First half of Theorem 10, for assumed clocks |
| `vc_incomparable_concurrent` | Second half of Theorem 10, one direction, for `a ≢ b` |
| No meet on vectors | Theorem 7: a lattice, with `inf` the componentwise min |
| `JoinSemilattice`: join and bottom, no meet | Theorems 1, 2, 7, 8 and 9 are about lattices |
| No cuts, no time of a cut | Definitions 1, 3 and 5, Theorems 1–6, 8 and 9 |

## Against the triage notes on issue 4

The notes describe Mattern correctly. Three points to add or correct:

- **"Require that causality has no cycle"** (their question 2) is enough for finite runs, and for infinite runs with a fixed number of processes. With process numbers from all of `ℕ` and infinite runs, each event also needs a finite causal past.
- **"Theorem 11 […] is the step the proof rests on"** (their question 1) is true of the prototype, not of the paper. The paper derives Theorem 10 from Theorem 9, and gives 10 and 11 one common argument.
- **The names `fidge_mattern` and `fidge_mattern_theorem`**, and the citation "(Fidge 1988, Mattern 1989)" in the issue for "a strictly smaller clock implies happens-before", credit Fidge with a statement that fails for Fidge's asynchronous clocks. The result for clocks built by tick and join is Mattern's.
