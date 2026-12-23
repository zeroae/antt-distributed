# What Shapiro et al. and the CALM paper state

Research for [What Shapiro et al. and the CALM paper state](https://github.com/zeroae/antt-distributed/issues/28), read on 2026-12-22.

## Sources

- **[SSS]** Marc Shapiro, Nuno Preguiça, Carlos Baquero and Marek Zawirski, "Conflict-free Replicated Data Types", SSS 2011. Read from [Tufts](https://www.cs.tufts.edu/~nr/cs257/archive/marc-shapiro/CRDTs_SSS-2011.pdf), the authors' version. Its pages are numbered 1 to 15, and those are the numbers used here, not the ones of the proceedings.
- **[RR]** The same authors and title, INRIA research report 7687, version 2 of 25 August 2011, from [HAL](https://inria.hal.science/inria-00609399v2). It has the proof that [SSS] leaves out. Section 2 has the same words in version 1 (19 July 2011). [SSS] cites this report as number 7686, which is a slip.
- **[RR7506]** The same authors, "A comprehensive study of Convergent and Commutative Replicated Data Types", INRIA research report 7506, January 2011, from [HAL](https://inria.hal.science/inria-00555588v1). Only section 2 was read, for its earlier version of the theorem.
- **[J]** Tom J. Ameloot, Frank Neven and Jan Van den Bussche, "Relational Transducers for Declarative Networking", the "Peer-reviewed author version" of the article in J. ACM 60(2), 2013 (50 pages, [handle 1942/14570](http://hdl.handle.net/1942/14570)). Hasselt University's server is closed to outside readers at present, so it was read from the [Internet Archive's copy of 19 November 2023](https://web.archive.org/web/20231119183707/https://documentserver.uhasselt.be/bitstream/1942/14570/1/jacm_techreport.pdf). Page numbers are those printed in it. **The typeset ACM article was not read**, so its pages, and possibly its theorem numbers, may differ.
- **[A]** The same authors and title, [arXiv:1012.2858v1](https://arxiv.org/abs/1012.2858), 13 December 2010, 12 pages. It is an extended abstract of the PODS 2011 paper. The PODS proceedings version was not read.
- **[H]** Joseph M. Hellerstein, "The Declarative Imperative: Experiences and Conjectures in Distributed Logic", [Technical Report UCB/EECS-2010-90](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2010/EECS-2010-90.pdf), 1 June 2010. Only section 4.1 was read. The pages carry no numbers, so the page given is that of the PDF.

The formulas quoted from [SSS], [RR] and [J] were checked against page images. This matters: text extraction drops the `□` signs of Definition 2 without a trace. Paragraphs marked **Remark** are this note's reading, not the paper's words.

## Summary

### Shapiro et al.

- **Theorem 1** ([SSS] p. 5; Theorem 2.1 in [RR] p. 6): "Assuming eventual delivery and termination, any state-based object that satisfies the monotonic semilattice property is SEC."
- **What is left to prove is strong convergence.** SEC is eventual delivery, convergence, termination and strong convergence. The theorem assumes the first and the third, and the second follows from the fourth. The proof in [RR] says the same: "We now focus on proving strong convergence" (p. 6).
- **Finite or infinite.** Eventual delivery and convergence are written with the temporal signs `◇` and `□`, and the channels work "infinitely often", so they speak of infinite executions. Strong convergence has no temporal sign. It speaks of any moment, so it covers finite and infinite executions alike. The paper never defines "execution".
- **Crashes** enter through one word. "A non-crashed process is said correct" ([SSS] p. 2), and all the convergence clauses speak of correct replicas. A crashed process may recover "with its memory intact", so a crash is a pause, perhaps for ever.
- **Equal updates give equivalent states, not equal ones.** `s ≡ s′` means that all queries return the same result ([SSS] p. 3).

### CALM

- **The theorem is Theorem 5.9** ([J] p. 20): for a query language L that contains UCQ and a query Q expressible in L, these are equivalent: Q can be distributedly computed by a coordination-free L-transducer; Q can be distributedly computed by an oblivious L-transducer; Q is monotone. In [A] it is Corollary 13, "CALM Property" (p. 8), for any query and with no language L.
- **It is about database queries,** not about predicates on the state of a replica. A query maps a finite relational instance to a finite relational instance and commutes with every permutation of the data values. The instance is spread over the nodes before the run starts, and no input arrives later.
- **What nodes know.** Every node can read `Id`, its own identifier, and `All`, the identifiers of all nodes. Nodes are not told the edges of the network, nor how the input was spread. The theorem lets a coordination-free transducer read both relations. An oblivious one reads neither. Corollary 5.12 ([J] pp. 23–24) adds that reading only `Id`, or only `All`, computes the same queries as reading neither.
- **Runs are infinite,** and only fair ones count ([J] p. 7). Coordination-free is about a finite beginning of a run: the final output is there after heartbeats alone.
- **No node crashes and no message is lost** ([J] pp. 7–8). Messages can be delayed and reordered.
- **The original conjecture is Hellerstein's, and it names Datalog.** Its "only if" half "is false when taken literally" ([J] p. 2; [A] p. 2). The theorem replaces "expressible in Datalog" by "monotone".

### For the specs

- Issue #8 asks, for CALM, that "a monotone query answered at one replica stays true at every later state of every replica". No theorem in these papers says that.
- Three definitions cannot be copied as printed: "correct" in Shapiro et al., and in the CALM paper "coordination-free" and "monotone" (the latter for queries that are undefined on some inputs). The remarks below say why.

## Shapiro et al.: the definitions

### System model and crashes: [SSS] p. 2, section 2; [RR] p. 4

> We consider a system of processes interconnected by an asynchronous network. The network can partition and recover. We assume a finite set Π = {p₀, …, pₙ₋₁} of non-byzantine processes. Processes in Π may crash silently; a crashed process may remain crashed forever, or may recover with its memory intact. A non-crashed process is said *correct*.

Later: "a SEC object tolerates up to n − 1 simultaneous crashes" ([SSS] p. 6, section 3.1).

**Remark: "correct" needs a choice.** As printed, it is a property of a moment, since a crashed process may recover. Then eventual delivery can fail: a replica makes an update, which is delivered there while the replica is correct, and crashes for ever before it sends anything. For the clause to follow from the channel assumptions, "correct" has to be a property of the whole run: the process never crashes, or it is not crashed for ever. The paper does not say which. The formulas of Definitions 2 and 3 quantify over all i and j and leave the word out.

**Remark: a crash changes no state.** A crashed replica takes no steps, and its memory survives. So strong convergence can be proved for all replicas, crashed ones included. Only eventual delivery needs the word "correct".

### State-based object: [SSS] p. 3, section 2.1; [RR] p. 4

> An object is a tuple (S, s⁰, q, u, m). The replica at process pᵢ has state sᵢ ∈ S, called its *payload*; the initial state is s⁰. A client of the object may read the state of the object via *query* method q and modify it via *update* method u. Method m serves to *merge* the state from a remote replica. A method (whether q, u or m) executes at a single replica.

### Channels: [SSS] p. 3, section 2.1; [RR] p. 4

> For simplicity, we will assume hereafter a fully connected communication graph, where every arc is a fair-lossy channel. Infinitely often, the replica at pᵢ sends (if it is correct) its current state to pⱼ; replica pⱼ (if it is correct) *merges* the received state into its local state by executing method m.

**Remark.** "Fair-lossy" is not defined. Each send may carry a different state, so the usual reading, that a message sent infinitely often is received infinitely often, says too little. Eventual delivery needs this: for every moment t, pⱼ at some time merges a state that pᵢ had at t or later.

### Executions, states and equivalence: [SSS] p. 3, section 2.1; [RR] pp. 4–5

> A method whose precondition is satisfied is said *enabled*. We assume that an enabled method executes as soon as it is invoked. Method executions at some replica are numbered sequentially from 1. The kᵗʰ method execution at replica i will be noted fᵢᵏ(a), where f is either q, u or m, and a denotes the arguments.

> The states of a replica are numbered sequentially incrementing with each method execution. Thus, replica i has initial state sᵢ⁰ = s⁰. Before its kᵗʰ execution of a method it has state sᵢᵏ⁻¹, and sᵢᵏ afterwards. We note the transition sᵢᵏ⁻¹ • fᵢᵏ(a) = sᵢᵏ.

> We define state equivalence s ≡ s′ if all queries return the same result for s and s′. A query has no side-effects, i.e., (s • q) ≡ s.

**Remark.** This is all there is about executions: one numbered sequence for each replica. The paper has no global state and no definition of a run. The signs `□` and `◇` need a time that all replicas share, so a formal statement has to add one.

### Definition 1, causal history: [SSS] pp. 3–4; [RR] p. 5, Definition 2.1

> We define the object's *causal history* C = [c₁, …, cₙ] (where cᵢ goes through a sequence of states cᵢ⁰, …, cᵢᵏ, …) as follows. Initially, cᵢ⁰ = ∅, for all i. If the kᵗʰ method execution at i is: (i) a query q: the causal history does not change, i.e., cᵢᵏ = cᵢᵏ⁻¹; (ii) an update (noted uᵢᵏ(a)): it is added to the causal history, i.e., cᵢᵏ = cᵢᵏ⁻¹ ∪ {uᵢᵏ(a)}; (iii) a merge mᵢᵏ(sᵢ′ᵏ′), then the local and remote histories are unioned together: cᵢᵏ = cᵢᵏ⁻¹ ∪ cᵢ′ᵏ′.

> We say that an update is *delivered* at some replica when it is included in the causal history at that replica.

**Remark.** Two things follow from the notation:

- An update is an event, named by its replica i, its number k and its arguments. The same operation done twice is two updates. The proof relies on it: "Since updates are unique" ([RR] p. 6).
- A merge takes sᵢ′ᵏ′, a state that some replica i′ had after k′ executions. No other state can be merged.

### Definition 2, eventual consistency (EC): [SSS] p. 4, section 2.2; [RR] p. 5, Definition 2.2

> **Eventual delivery:** An update delivered at some correct replica is eventually delivered to all correct replicas: ∀i, j : f ∈ cᵢ ⇒ ◇f ∈ cⱼ.
>
> **Convergence:** Correct replicas that have delivered the same updates eventually reach equivalent state: ∀i, j : □cᵢ = cⱼ ⇒ ◇□sᵢ ≡ sⱼ.
>
> **Termination:** All method executions terminate.

### Definition 3, strong eventual consistency (SEC): [SSS] p. 4; [RR] p. 5, Definition 2.3

> An object is Strongly Eventually Consistent if it is Eventually Consistent and:
>
> **Strong Convergence:** Correct replicas that have delivered the same updates have equivalent state: ∀i, j : cᵢ = cⱼ ⇒ sᵢ ≡ sⱼ.

**Remark: strong convergence gives convergence.** If cᵢ = cⱼ holds always, then sᵢ ≡ sⱼ holds always, so it holds eventually always. This step needs no semilattice, no fairness and no excluded middle.

### Definition 4, monotonic semilattice object: [SSS] pp. 4–5, section 2.3; [RR] p. 6, Definition 2.4

> A join semilattice (or just semilattice hereafter) is a partial order ≤ equipped with a *least upper bound* (LUB) ⊔ for all pairs: m = x ⊔ y is a Least Upper Bound of {x, y} under ≤ iff ∀m′, x ≤ m′ ∧ y ≤ m′ ⇒ x ≤ m ∧ y ≤ m ∧ m ≤ m′.

> A state-based object, equipped with partial order ≤, noted (S, ≤, s⁰, q, u, m), that has the following properties, is called a monotonic semi-lattice: (i) Set S of payload values forms a semilattice ordered by ≤. (ii) Merging state s with remote state s′ computes the LUB of the two states, i.e., s • m(s′) = s ⊔ s′. (iii) State is monotonically non-decreasing across updates, i.e., s ≤ s • u.

After the theorem: "We require that x ≤ y ∧ y ≤ x ⇒ x ≡ y" ([SSS] p. 5; [RR] p. 7).

**Remark.** Nothing says that s⁰ is the least element, and the theorem does not need it. All replicas start in s⁰ and states only grow, so every state reached is above s⁰.

## Shapiro et al.: Theorem 1

### Statement: [SSS] p. 5, section 2.3; [RR] p. 6, Theorem 2.1

> **Theorem 1 (Convergent Replicated Data Type (CvRDT)).** Assuming eventual delivery and termination, any state-based object that satisfies the monotonic semilattice property is SEC.

[SSS] gives no proof: "For lack of space, we omit the proof that is presented in a companion technical report" (p. 5).

Conditions, all of them stated in the paper: a finite set of processes; a single object with one replica at each process; a fully connected graph of fair-lossy channels; states sent and merged infinitely often between correct replicas; memory that survives a crash; and the three properties of Definition 4.

### The proof: [RR] pp. 6–7

1. **Eventual delivery** comes from the channels: "As we assumed earlier a fully connected communication graph and that replicas transmit and merge state infinitely often, the conditions for eventual delivery are fulfilled." So the theorem assumes it, and the proof derives it from section 2.1.
2. **Termination** is assumed: "an operation terminates if it has no infinite loops or recursion, which we assume to be true." Every operation is taken to be enabled, "otherwise its invocation reduces to a no-op".
3. **States change only by updates and merges**: Definition 2.4 "precludes spontaneous state changes or roll-backs".
4. **Strong convergence.** Take replicas i and j with cᵢ = cⱼ. Four cases: both are in the initial state; at some points p and q, cᵢᵖ ⊂ cⱼ^q; the mirror image; or neither history contained the other. In each case the merges made since then bring both replicas to the same least upper bound, in the last one sᵢᵖ ⊔ sⱼ^q.
5. "Finally, by ⊔ transitivity all replicas that deliver the same updates will depict equivalent states" (p. 7).

**Remark: do not formalize step 4 as written.** It is a sketch. It says that certain merges must have happened, gives no induction, and compares states with ⊆. An invariant does the work: in every reachable state, the state of a replica is the least upper bound of s⁰ and the results of the updates in its causal history. Queries leave it alone, updates keep it by property (iii), and merges by property (ii). Two replicas with the same history then have the same least upper bound. The prototype in the triage notes of issue #8 proves it this way, without axioms, starting from the least element.

**Remark: no excluded middle expected.** The one part with content is strong convergence, and the prototype proves that without axioms. Eventual delivery and termination are hypotheses.

### The earlier version: [RR7506] pp. 7–10

Report 7506 has no SEC. Its Definition 2.3 (p. 9), "Eventual Convergence", has two clauses:

> Safety: ∀i, j : C(xᵢ) = C(xⱼ) implies that the abstract states of i and j are equivalent.
>
> Liveness: ∀i, j : f ∈ C(xᵢ) implies that, eventually, f ∈ C(xⱼ).

Its Proposition 2.1 (p. 10) puts the channels into the statement: "Any two object replicas of a CvRDT eventually converge, assuming the system transmits payload infinitely often between pairs of replicas over eventually-reliable point-to-point channels." It speaks of a connected graph (p. 7), not a fully connected one.

## Shapiro et al.: how the library differs

The library's side is `src/Algebra/Semilattice.antt`, unless another module is named.

| In the paper | In the library today |
| --- | --- |
| Finite set of processes, one replica each | `cvrdt_lts` is a single replica |
| Object (S, s⁰, q, u, m) | `CvRdtSpec` has updates only: no query method, so no `≡`; states are compared by equality |
| Semilattice with any initial state s⁰ | `JoinSemilattice` has a least element, and runs start there |
| Methods may have preconditions | Every update is always enabled, as the proof in [RR] assumes |
| A merge takes a state that a replica had | `merge_remote` takes any state |
| Causal history (Definition 1) | None |
| Eventual delivery, convergence, termination, SEC | None; termination would hold by itself, since `apply` is a function |
| Strong convergence | None; `fold_join_same_elements` is about lists |
| Infinite executions | `cvrdt_monotone` is about `Exec`, a finite run; `Behavior` in `Transition.Temporal` is infinite, but no replica model uses it |
| Crash and recovery with memory intact | `Network.Crash` has crash-stop, and recovery that resets the volatile part; neither is used with replicas |

`CvRdtSpec.apply` does not get the replica. Neither does u in the paper: the update `inc(i)` of its vector object takes the index as an argument, and each process may be "restricted to incrementing its own index" ([SSS] p. 9, section 4.1).

## CALM: the conjecture

Hellerstein made it, in [H] section 4.1 (PDF page 11). He credits "discussion in my group" for his conjectures (PDF page 10).

> CONJECTURE 1. *Consistency And Logical Monotonicity (CALM).* A program has an eventually consistent, coordination-free execution strategy if and only if it is expressible in (monotonic) Datalog.

He adds: "A proper treatment of this conjecture requires crisp definitions of eventual consistency, coordination, and relevant data dependencies." Ameloot et al. supply such definitions.

**Remark.** The sentence closest to the monotone fact kept in issue #8 is on the same page. It is an example and not a theorem: a predicate that tests for non-negative balances needs no coordination for accounts that see only credits, "since the predicate will eventually transition to truth at each node as information propagates, and will never fail thereafter".

## CALM: the theorem

### In the journal version: [J] p. 20, section 5.2

> **Theorem 5.9.** Let L be a query language containing UCQ. For every query Q that is expressible in L, the following are equivalent:
>
> 1. Q can be distributedly computed by a coordination-free L-transducer;
> 2. Q can be distributedly computed by an oblivious L-transducer; and,
> 3. Q is monotone.

"In particular, if L is computationally complete, then the previous equivalences hold for any computable query." UCQ is the language of unions of conjunctive queries (p. 4).

### In the arXiv version: [A] p. 8, section 6

> **Corollary 13 (CALM Property).** The following are equivalent for any query Q:
>
> 1. Q can be distributedly computed by a transducer that is coordination-free.
> 2. Q can be distributedly computed by a transducer that is oblivious.
> 3. Q is monotone.

**Remark.** This version fits a proof checker better. The queries of a transducer are any functions with the property "generic", and no query language has to be formalized. In [J], the language also has to allow renaming of relations and combining queries with those of the flooding protocol, which the paper takes for granted.

### With Datalog

- As conjectured, "if" holds and "only if" fails: "Datalog is limited to polynomial time whereas there certainly are monotone queries outside PTIME" ([J] p. 19), and even within PTIME some monotone queries are not in Datalog.
- The version for Datalog is Corollary 6.7(2) ([J] p. 29): Q can be distributedly computed by a coordination-free, inflationary NrDatalog-transducer, if and only if by an oblivious, inflationary one, if and only if Q is expressible in Datalog. NrDatalog is nonrecursive Datalog. [A] has it as Corollary 14(3) (p. 9), without "inflationary".

### What nodes know

- `Id` and `All` "provide the local transducer at x the identity of the node x it is running on and the identities of the other nodes" ([J] p. 6). They are part of the input of every query of a transducer.
- The edges are hidden: a transducer "cannot directly observe the edges of the network" ([J] p. 22). It is also never told how the input was partitioned.
- **Corollary 5.12** ([J] pp. 23–24; Corollary 17 in [A] p. 9), for L containing UCQ and Q expressible in L. Equivalent are:

  > 1. Q can be distributedly computed by an oblivious L-transducer;
  > 2. Q can be distributedly computed by an L-transducer that is given only Id; and,
  > 3. Q can be distributedly computed by an L-transducer that is given only All.

- "Importantly, we have shown that these relations are only necessary if one wants to compute a nonmonotone query in a distributed fashion" ([J] p. 24).
- The theorem depends on this limit. When nodes also get information on how the input was partitioned, some nonmonotone queries need no communication, and "in some variations of the model considered, all database queries are 'coordination-free'" ([J] p. 3, on follow-up work by Zinn et al.).
- Messages go to all neighbors. If a transducer can address one neighbor, reading only `All` is enough to compute a nonmonotone query ([J] p. 31, Example 7.1), so there statement 3 of Corollary 5.12 is no longer equivalent to the others.

## CALM: every definition the statement needs

The order is that of dependence. Each comes from [J], unless noted.

1. **Data values, schema, fact, instance** (p. 3). "We assume some infinite universe **dom** of atomic data values." A schema is a finite set of relation names with arities. "A *database instance* I over a database schema D is a finite set of facts" over it.
2. **Active domain** (p. 4). "The *active domain* of I, denoted adom(I) ⊆ **dom**, is the set of atomic data values that occur in I."
3. **Query, generic** (p. 4).
   > A *query* Q over input database schema D and output database schema D′ is a partial function mapping database instances of D to database instances of D′. […] A query Q is called *generic* if for all input instances I and all permutations h of **dom** the query Q is also defined on the isomorphic instance h(I) and Q(h(I)) = h(Q(I)). […] We use the word "query" in this text to mean generic query, unless explicitly specified otherwise.

   A generic query is domain-preserving: adom(Q(I)) ⊆ adom(I). [A] (p. 2) puts that into the definition instead of deriving it.
4. **Monotone query.** [J] uses the word without defining it. [A] p. 2: "A query Q is *monotone* if for any two instances I ⊆ J, if Q(I) is defined then so is Q(J), and Q(I) ⊆ Q(J)."
5. **Query language L** (pp. 4–5). Only for [J]: the class that the transducer's queries come from.
6. **Transducer schema, state, message instance** (pp. 4–5). Five schemas with no name in common: input, output, message, memory and system. The system schema always holds "two unary relations `Id` and `All`". A state is an instance over all of them but the message schema. A message instance is one over the message schema.
7. **Transducer** (pp. 4–5). A collection of queries: one for each output relation, one to insert into and one to delete from each memory relation, and one to send for each message relation. All read the five schemas together. In an L-transducer they are expressed in L.
8. **Oblivious** (p. 9). "We call a transducer *oblivious* if it does not read the relations `Id` and `All` in its queries." "Inflationary" (never deletes from memory) and "monotone" (all its queries are) are defined there too, but Theorem 5.9 does not need them.
9. **Local transition** I, I_rcv → J, J_snd (p. 5). With I′ = I ∪ I_rcv: input and system relations stay; the output becomes the old output together with the results of the output queries on I′; each memory relation R becomes (I|_R ∪ R⁺) \ R⁻, where R⁺ = Q_ins(I′) \ Q_del(I′) and R⁻ = Q_del(I′) \ Q_ins(I′); and J_snd is what the sending queries give on I′. It is deterministic. "Output facts can not be removed."
10. **Network** (p. 5). "A *network* N is a finite, connected, and undirected graph whose nodes are all in **dom**." So a node identifier is a data value, and may occur in the input.
11. **Transducer network** (p. 6). A network, a schema and one transducer. Every node runs a copy of it.
12. **Distributed instance, horizontal partition** (pp. 6, 9). A distributed instance H gives each node an instance. It is a *horizontal partition* of I if I is the union of all H(x). Since "the same fact can be given to multiple nodes", it is a cover and need not be disjoint.
13. **Configuration, start configuration** (p. 6). A pair of a state function s and a buffer function b. Node x has input H(x), the fact `Id(x)`, and `All(y)` for every node y. b(x) is "a finite multiset of facts". At the start, outputs, memories and buffers are empty.
14. **Global transition, heartbeat, delivery** (pp. 6–7). One node x takes any submultiset m of its buffer, makes a local transition on the set of facts in m, and J_snd is added to the buffer of every neighbor. "If m = ∅, we call this global transition a *heartbeat* transition and otherwise we call it a *delivery* transition."
15. **Run** (p. 7). "A *run* R of a transducer network T on a distributed input database instance H is an *infinite* sequence of global transitions", from the start configuration.
16. **Fair** (p. 7).
    > […] a run of T on some input distributed database instance is called *fair* if *(i)* every node of N is active in an infinite number of transitions and *(ii)* if for some node a fact occurs in its message buffer in an infinite number of configurations, then this fact is delivered to that node during an infinite number of transitions. Intuitively, the last condition demands that no sent messages are infinitely delayed. We consider only fair runs.
17. **Output, quiescence** (p. 9). out(ρ) is the union of the output relations of all nodes in configuration ρ. "If there is a number i ≥ 1 such that out(ρᵢ) = out(ρⱼ) for all j > i, then we call i a *quiescence point* for R", and ρᵢ a *quiescence configuration*. Proposition 4.1: "For every transducer network, on every input, every run contains a quiescence configuration." The output of a run is out(ρᵢ) for such a ρᵢ. Messages may still be sent after it.
18. **Consistent** (p. 9). "We say that a transducer network T = ⟨N, Υ, Π⟩ is *consistent* if for all database instances I over Υ_in, on all horizontal partitions of I over N, all fair runs of T have the same output, denoted T(I)."
19. **Computes** (p. 10). "T is said to *compute* a query Q over input schema Υ_in and output schema Υ_out if T is consistent and T(I) = Q(I) for every database instance I over Υ_in on which Q is defined."
20. **Network-independent, distributedly computed** (pp. 11–12). "We say that Π is *network-independent* if for all networks N, the transducer networks ⟨N, Υ, Π⟩ are consistent and compute the same query Q. We say that Q is the query *distributedly computed* by Π." In [A] (p. 5) the word is "network-topology independent".
21. **Coordination-free** (p. 15).
    > We call T *coordination-free* if for every database instance I over Υ_in, there exists a horizontal partition H of I and a run of T on H in which a quiescence configuration is already reached by performing only heartbeat transitions (zero or more). […] We call transducer Π *coordination-free* if for every network its corresponding transducer network is coordination-free.
22. **The theorem.**

### Remarks on the definitions

**Coordination-free: the run has to be fair.** Take a run of heartbeats only. It is a run, and by Proposition 4.1 it has a quiescence configuration, reached by heartbeats only. So if unfair runs counted, every transducer would be coordination-free, and Theorem 5.8 would be false. [J] is saved by "We consider only fair runs" (p. 7). [A] (p. 7) says "a run" and has no such sentence. The meaning is clear from the next sentence in [J]: at that point "the produced output is the same as produced by any other fair run".

**Coordination-free: a form without quiescence.** For a Π that distributedly computes a query Q defined on every instance, the condition is the same as this one: for every network and every I there is a horizontal partition of I, and a finite sequence of heartbeats from the start, after which the output is Q(I). This uses that a finite beginning of a run extends to a fair run.

**The choice of partition is free.** It may depend on I, and giving every node the whole input is not always the right one ([J] p. 16, Example 5.3).

**Queries undefined on some inputs.** With the definition of monotone from [A], (1) ⇒ (3) is false for them. Let Q be defined on the empty instance only, with the empty result, and let Π never output anything. Then Π distributedly computes Q, since only inputs on which Q is defined count, and Π is coordination-free. But Q(∅) is defined and Q(J) is not, for J ≠ ∅, so Q is not monotone. The proofs show Q(I) ⊆ Q(J) and do not mention whether Q(J) is defined. There are two ways out: state the theorem for queries defined everywhere, or let "monotone" ask for Q(I) ⊆ Q(J) only where both are defined. With the second, and with arbitrary generic queries inside the transducers, the equivalence can be saved: such a Q agrees, where it is defined, with the monotone query that sends J to the union of all Q(I) with I ⊆ J and Q(I) defined, and that query is defined everywhere. Proposition 5.7 below fails for such queries too, since "coordination-free" also asks about inputs on which Q is undefined. The first is an extra condition, so it is the owner's decision.

**Queries inside a transducer** should be defined everywhere. [J] says that "every transducer network has a fair run for every input" (p. 7), which fails if a local query can be undefined. [A] (p. 3) lets a transition exist only if "every query of Π is defined" on its input.

**Oblivious, without a language.** "Does not read" is about syntax. For queries that are plain functions it has to say that the results do not change when the facts of `Id` and `All` do.

**The network has a node.** The papers do not say so, but a network without nodes has no transitions, so it has no run, and then no transducer would be coordination-free.

### Where the two versions differ

| | [A], arXiv 2010 | [J], journal version |
| --- | --- | --- |
| Main statement | Corollary 13, any query | Theorem 5.9, any query expressible in L |
| Output | Union of what the transitions output (p. 4) | Output relations, part of the state (p. 9) |
| Delivery | A single fact at a time (p. 4) | Any submultiset of the buffer (p. 6) |
| Fair | "every node does a heartbeat transition infinitely often, and every fact in every message buffer is eventually taken out by a delivery transition" (p. 5) | Item 16 above |
| Coordination-free | Only for network-topology independent transducers (p. 7) | For any transducer (p. 15) |
| Monotone | Defined (p. 2) | Not defined |

## CALM: the proof

**(3) ⇒ (2), Theorem 4.10** ([J] p. 14; Theorem 6(2) in [A] p. 6). By Lemma 4.7 (p. 12) there is an oblivious transducer that floods: every node sends its input, forwards what it receives and stores everything, so in any fair run every node ends up with all of I in its memory. In every step the node also applies Q to what it has. Since Q is monotone, nothing wrong is ever output.

**(2) ⇒ (1), Proposition 5.7** ([J] p. 18; Proposition 11 in [A] p. 7): "Every network-independent, oblivious L-transducer is coordination-free."

1. On a network with one node, that node has all of I and no message ever arrives, so Q(I) is output after heartbeats only.
2. On any other network, give every node all of I and let them make heartbeats only. An oblivious node cannot tell this from being alone, so it outputs Q(I) as well.
3. Since Π is network-independent, nothing more is output later.

**(1) ⇒ (3), Theorem 5.8** ([J] pp. 19–20; Theorem 12 in [A] p. 8): "Every query that is distributedly computed by a coordination-free L-transducer is monotone."

1. Let I ⊆ J and f ∈ Q(I). Take a network with at least two nodes.
2. Coordination-freeness gives a partition H of I and a run in which Q(I) is output after heartbeats only. Let x be a node that outputs f, and n the number of heartbeats that x needed.
3. Let y be another node. Partition J by H′(x) = H(x) and H′(y) = H(y) ∪ (J \ I).
4. On H′, begin with n heartbeats of x. Transitions are deterministic and x has the same input as before, so f is output.
5. "The prefix can be extended to a full fair run" (p. 20).
6. All fair runs on J have the same output, so f ∈ Q(J).

**Reading only `All`, Theorem 5.11** ([J] pp. 21–23; Theorem 16 in [A] p. 9): such a query is monotone. The proof runs Π on a ring of at least four nodes with I at every node, all in step. It then adds one edge that lets the ring bypass a node z, and hides J \ I at z. The other nodes see no difference, because `All` is the same and the edges are not visible. This is harder than Theorem 5.9 and is not needed for it.

**Remark: extending a finite run to a fair one** is needed in step 5, and is one of the open questions of the map (#23). In the model of [J] it is easy: the nodes take turns, and each takes its whole buffer. In the model of [A], where one fact is delivered at a time, the schedule has to work through the buffers like a queue.

**Remark: excluded middle** can enter in two places. Both can be avoided by taking the wording of [A]:

- **Proposition 4.1** says that a growing sequence of subsets of a finite set becomes constant. Read constructively, that decides whether a yes-or-no sequence ever says yes. If the output of a run is defined as all facts output at some step, as in [A] p. 4, neither the proposition nor quiescence is needed.
- **Fairness (ii) of [J]** gives the delivery of every sent fact only by contradiction. The fairness of [A] states it directly.

With those two choices each step above looks constructive for queries defined everywhere. This has not been checked in AnTT.

## CALM: how the library differs

**Added on 2026-12-23.** This section describes the library before spec [#43](https://github.com/zeroae/antt-distributed/issues/43): the CALM theorem is now in `src/Impossibility/Calm.antt`, over the definitions in `src/Impossibility/TransducerNetwork.antt`, and the facts on monotone predicates have moved to `src/Algebra/Semilattice.antt`.

The library's side is `src/Impossibility/Calm.antt`.

| In the paper | In the library today |
| --- | --- |
| Monotone is a property of a query: I ⊆ J gives Q(I) ⊆ Q(J) | `MonotonePred` is a property of a predicate on the states of one semilattice; it is the case of a yes-or-no query, if the states are instances ordered by ⊆ |
| Transducer, network, configuration, run, fair run | None |
| Consistent, computes, network-independent | None |
| Coordination-free, oblivious | None |
| (3) ⇒ (1) and (2): a monotone query can be computed without coordination | `monotone_pred_holds_of_larger_fold` is a step of it: an answer from part of the input stays right |
| (1) ⇒ (3): what is computed without coordination is monotone | `conflict_refutes_monotonicity` only says that a predicate with a conflict is not monotone; it concludes nothing about coordination |

## What this changes for the triage notes and issue #8

- **The CALM sentence of issue #8** is not a theorem of either paper. The triage notes already show that it is false as worded. CALM speaks of a query on a fixed input, of all fair runs on all partitions, and of the existence of a transducer.
- **Eventual delivery: "assumed or derived?"** Theorem 1 assumes it. The proof in [RR] p. 6 derives it from the channels, and [SSS] p. 4 also says "Given our communication assumptions, we can conclude that, in a state-based object, every update is eventually delivered to all replicas". Taking it as a hypothesis is faithful to the theorem as stated.
- **SEC is close to the prototype.** The notes are right that the prototype proves strong convergence only. Under the assumptions of Theorem 1, the rest of SEC follows from it in one line. What is missing is the infinite run in which to state it.
- **Correct replicas.** The notes recommend a predicate for the correct replicas. That is a reading: the paper's own definition is about a moment (see the remark above).
- **Equality of states.** The prototype concludes that values are equal. The paper concludes `≡`. Equality is stronger, and implies the paper's conclusion for any query method.
- **"Does an update know its replica?"** In the paper it does not. The notes recommend that it should, which would go beyond the paper.
