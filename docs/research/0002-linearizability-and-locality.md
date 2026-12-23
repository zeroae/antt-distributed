# What Herlihy and Wing state about pending operations and locality

Research for [What Herlihy and Wing state about pending operations and locality](https://github.com/zeroae/antt-distributed/issues/26), read on 2026-12-22.

## Sources

- **[HW]** Maurice P. Herlihy and Jeannette M. Wing, "Linearizability: A Correctness Condition for Concurrent Objects", ACM TOPLAS 12(3), July 1990, pages 463–492. Read in full (pages 463–490; the rest is the reference list) from [Carnegie Mellon](https://www.cs.cmu.edu/~wing/publications/HerlihyWing90.pdf); [Brown](https://cs.brown.edu/~mph/HerlihyW90/p463-herlihy.pdf) serves the same file. It is a scan with a text layer. The quotations from pages 466–472 and 485 were checked against the page images; those from pages 463–465 and 476 are from the text layer.
- **[SHP]** Gal Sela, Maurice Herlihy and Erez Petrank, "Linearizability: A Typo", [arXiv:2105.06737v2](https://arxiv.org/abs/2105.06737), 29 July 2021. Its page numbers are those of the arXiv version. The short version (PODC 2021) was not read.

Page numbers without a source are those of [HW]. Subscripts are written `<_H`. Paragraphs marked **Remark** are this note's reading, not the paper's words.

## Summary

- **A history is finite.** It "is a finite sequence of operation invocation and response events" (p. 467, section 2.1). No definition and no theorem in the paper speaks of an infinite history. Theorem 1 is about finite histories only.
- **Pending invocations are allowed,** in the definitions and in Theorem 1. An added response is appended, so it comes after every event of the history (p. 469, section 2.2).
- **Linearizability is defined by an order.** Some extension of the history, without its remaining pending invocations, is equivalent to a legal sequential history whose order contains real-time precedence (L1 and L2, p. 469). The term "linearization point" does not occur in the paper. That an operation takes effect "at some point between its invocation and its response" is said only informally (pp. 463, 485).
- **Theorem 1** (p. 470, section 3.1): "H is linearizable if and only if, for each object x, H | x is linearizable." It states no condition on objects, on points or on pending invocations. All histories in the paper are assumed to be well-formed (p. 467).
- **The definition has a typo, and with it Theorem 1 is false.** L2 is printed `<_H ⊆ <_S`. It should have a prime: `<_H′ ⊆ <_S`. Herlihy is an author of the correction [SHP], which gives a history that refutes locality as printed. The typo matters only when something is pending. A spec has to use the corrected L2, and to say so.

## The definitions, word for word

### History, matching, pending, complete(H) — p. 467, section 2.1

> Formally, an execution of a concurrent system is modeled by a *history*, which is a finite sequence of operation *invocation* and *response events*. A *subhistory* of a history H is a subsequence of the events of H. An operation invocation is written as ⟨x op(args\*) A⟩, where x is an object name, op is an operation name, args\* denotes a sequence of argument values, and A is a process name. The response to an operation invocation is written as ⟨x term(res\*) A⟩, where term is a termination condition, and res\* is a sequence of results. We use "Ok" for normal termination. A response *matches* an invocation if their object names agree and their process names agree. An invocation is *pending* in a history if no matching response follows the invocation. If H is a history, *complete(H)* is the maximal subsequence of H consisting only of invocations and matching responses.

The example on p. 468: "The subhistory, complete (H₁), is H₁ with the last (pending) invocation of Enq removed."

### Sequential — p. 467, section 2.1

> A history H is *sequential* if:
>
> (1) The first event of H is an invocation.
>
> (2) Each invocation, except possibly the last, is immediately followed by a matching response. Each response is immediately followed by a matching invocation.
>
> A history that is not sequential is *concurrent*.

**Remark.** This cannot be copied as it stands:

- The last sentence of (2) fails for a history that ends in a response. It also fails where a response is followed by an invocation of another process or object, since "matching" asks for the same object and process. The paper's own examples do both: in the "sequential history" H₁′ (p. 469), `q Ok( ) A` is followed by `q Enq(y) B`, and in H₈ (p. 472), which has to be well-formed, process A goes from object p to object q.
- By (1), the empty history is not sequential, but it has to be: otherwise a history would not be well-formed for a process that does nothing in it.

[SHP] (p. 3) words it without these faults: "A history H is sequential if it comprises a sequence of pairs of an invocation and a matching response, except possibly the last invocation, which might be the last event in the history, not accompanied by a matching response."

### Process and object subhistories, equivalent, well-formed — p. 467, section 2.1

> A *process subhistory*, H | P (H at P), of a history H is the subsequence of all events in H whose process names are P. An object subhistory H | x is similarly defined for an object x. Two histories H and H′ are *equivalent* if for every process P, H | P = H′ | P. A history H is *well-formed* if each process subhistory H | P of H is sequential. All histories considered in this paper are assumed to be well-formed. Notice that whereas process subhistories of a well-formed history are necessarily sequential, object subhistories are not.

**Remark.** So a process has at most one pending invocation, and it is the last event of that process.

### Operation — p. 468, section 2.1

> An *operation*, e, in a history is a pair consisting of an invocation, *inv(e)*, and the next matching response, *res(e)*.

**Remark.** Two consequences:

- A pending invocation is not an operation. This is why the typo in L2 matters.
- An operation has to be an occurrence in the history, not a pair of values. A process may do the same thing twice, and `<_H` would not be irreflexive on values. L2 compares operations of H with operations of S. The paper does not say how they correspond. Equivalence gives the answer: the n-th operation of P in one is the n-th operation of P in the other.

### Sequential specification, legal — p. 468, section 2.1

> A set S of histories is *prefix-closed* if, whenever H is in S, every prefix of H is also in S. A *single-object* history is one in which all events are associated with the same object. A *sequential specification* for an object is a prefix-closed set of single-object sequential histories for that object. A sequential history H is *legal* if each object subhistory H | x belongs to the sequential specification for x.

### The order `<_H` — pp. 468–469, section 2.2

> A history H induces an irreflexive partial order <_H on operations:
>
> e₀ <_H e₁ if res(e₀) precedes inv(e₁) in H.
>
> (Where appropriate, subscripts on partial orders are omitted). Informally, <_H captures the "real-time" precedence ordering of operations in H. Operations unrelated by <_H are said to be *concurrent*. If H is sequential, <_H is a total order.

### Linearizable — p. 469, section 2.2

> A history H is *linearizable* if it can be extended (by appending zero or more response events) to some history H′ such that:
>
> **L1**: complete(H′) is equivalent to some legal sequential history S, and
>
> **L2**: <_H ⊆ <_S.
>
> Informally, extending H to H′ captures the notion that some pending invocations may have taken effect even though their responses have not yet been returned to the caller (as in the pending Enq in history H₃ in Figure 1). Restricting attention to complete(H′) captures the notion that the remaining pending invocations have not yet had an effect. L1 states that processes act as if they were interleaved at the granularity of complete operations. L2 states that this apparent sequential interleaving respects the real-time precedence ordering of operations.
>
> We call S a *linearization* of H. Nondeterminism is inherent in the notion of linearizability: (1) For each H, there may be more than one extension H′ satisfying the two conditions, L1 and L2, and (2) for each extension H′, there may be more than one linearization S. A *linearizable object* is one whose concurrent histories are linearizable with respect to some sequential specification.

The proof of Theorem 2 (p. 471) adds that "linearizations, by definition, include no pending invocations".

**Remark: when an added response takes place.** At the end, after every event of H, so it precedes no invocation and adds nothing to the left side of `<_H′`. The order of the added responses among themselves makes no difference: each process has at most one, so neither H′ | P nor `<_H′` changes. That each added response answers a pending invocation follows only from H′ being well-formed. The definition does not say it. [SHP] (p. 3) does: "An extension of H is a history constructed by appending to the end of H responses to zero or more pending invocations of H."

## The typo in L2

The correction is Definition 4.1 of [SHP] (p. 6):

> A well-formed history H is *linearizable* if it has an extension H′ such that:
>
> **L1**: There exists a legal sequential history S, to which complete(H′) is equivalent.
>
> **L2**: <_complete(H′) ⊆ <_S.
>
> L2 is equivalent to <_H′ ⊆ <_S because complete(H′) and H′ differ only in pending invocations […] This missing prime is the typo in the original definition.

- **What goes wrong.** An operation needs a response, so an invocation pending in H is not in `<_H`, even when H′ gives it a response. As printed, L2 lets it take effect before operations that returned before it was invoked. `x Read( ) A · x Ok(1) A · x Write(1) B` is then linearizable: the read returns a value whose write has not been invoked yet ([SHP], section 3.1).
- **Locality fails.** With registers x and y, initially 0, take this order of the events of [SHP]'s Figure 3 (p. 6):

  ```text
  x Read( ) A
  y Read( ) B
  x Ok(1) A
  y Ok(1) B
  y Write(1) A    (pending)
  x Write(1) B    (pending)
  ```

  H | x and H | y are linearizable as printed, by putting each write before the read. H is not. Both writes are needed for the reads to return 1. By L1, each process reads before it writes; and each read must come after the other process's write. That is a cycle. Under the corrected L2, neither H | x nor H | y is linearizable. Only the "if" direction of Theorem 1 fails.
- **Theorem 2 fails too** ([SHP], section 3.3).
- **Counting a pending invocation as an operation does not repair it.** `<_S` would then have to contain invocations that S drops ([SHP], section 6, pp. 9–10).
- **How the authors see it.** "It is clear that the flaw in the definition is a typo, not a conceptual error, and the authors' intended meaning is clear in context" ([SHP], p. 2).
- **Nothing pending.** Then no response can be added, H′ = H, and the two versions agree.

**Remark: checked by brute force.** A throwaway script, not in the repository, took all 174,821 well-formed histories of two processes with at most two operations each, reads of 0 or 1 and writes of 1 on two registers, the last operation of each process possibly pending. As printed, the "if" direction fails in 616 of them. Corrected, it fails in none. "Only if" never fails in either version. The corrected version accepts no history that the printed one refuses, and refuses 2,308 that it accepts.

## Theorem 1 and its proof

**Statement** (p. 470, section 3.1):

> A property P of a concurrent system is said to be *local* if the system as a whole satisfies P whenever each individual object satisfies P. Linearizability is a *local* property:
>
> THEOREM 1. *H is linearizable if and only if, for each object x, H | x is linearizable.*

**Scope.** Finite histories, with or without pending invocations. The only condition is the standing one, that H is well-formed. The paper sets no bound on the number of objects. Only finitely many occur in H, since H is finite.

**Proof** (pp. 470–471). The words in quotation marks are the paper's. `<_H` is as printed; with the correction, read `<_complete(H′)` in every place ([SHP], p. 8).

1. "The 'only if' part is obvious."
2. "For each x, pick a linearization of H | x. Let Rₓ be the set of responses appended to H | x to construct that linearization, and let <ₓ be the corresponding linearization order. Let H′ be the history constructed by appending to H each response in Rₓ."
3. "We will construct a partial order < on the operations of complete(H′) such that: (1) For each x, <ₓ ⊆ <, and (2) <_H ⊆ <. Let S be the sequential history constructed by ordering the operations of complete(H′) in any total order that extends <. Condition (1) implies that S is legal, hence that L1 is satisfied, and Condition (2) implies that L2 is satisfied."
4. "Let < be the transitive closure of the union of all <ₓ with <_H. It is immediate from the construction that < satisfies Conditions (1) and (2), but it remains to be shown that < is a partial order. We argue by contradiction. If not, then there exists a set of operations e₁, …, eₙ, such that e₁ < e₂ < ⋯ < eₙ, eₙ < e₁, and each pair is directly related by some <ₓ or by <_H. Choose a cycle whose length is minimal."
5. **One object.** "Suppose all operations are associated with the same object x. Since <ₓ is a total order, there must exist two operations eᵢ₋₁ and eᵢ such that eᵢ₋₁ <_H eᵢ and eᵢ <ₓ eᵢ₋₁, contradicting the linearizability of x."
6. **Two or more objects.** "The cycle must therefore include operations of at least two objects. By reindexing if necessary, let e₁ and e₂ be operations of distinct objects. Let x be the object associated with e₁. We claim that none of e₂, …, eₙ can be an operation of x. The claim holds for e₂ by construction. Let eᵢ be the first operation in e₃, …, eₙ associated with x. Since eᵢ₋₁ and eᵢ are unrelated by <ₓ, they must be related by <_H; hence the response of eᵢ₋₁ precedes the invocation of eᵢ. The invocation of e₂ precedes the response of eᵢ₋₁, since otherwise eᵢ₋₁ <_H e₂, yielding the shorter cycle e₂, …, eᵢ₋₁. Finally, the response of e₁ precedes the invocation of e₂, since e₁ <_H e₂ by construction. It follows that the response to e₁ precedes the invocation of eᵢ, hence e₁ <_H eᵢ, yielding the shorter cycle e₁, eᵢ, …, eₙ."
7. **Closing the cycle.** "Since eₙ is not an operation of x, but eₙ < e₁, it follows that eₙ <_H e₁. But e₁ <_H e₂ by construction, and because <_H is transitive, eₙ <_H e₂, yielding the shorter cycle e₂, …, eₙ, the final contradiction."

**Where the printed proof breaks.** In step 3, L1 needs more than legality: S also has to keep the order of each process. That comes from Condition (2), and only when Condition (2) is about H′ ([SHP], p. 8). The paper does not mention that step.

**Remark: what the proof leaves to the reader.**

- H′ is well-formed, and H′ | x extends H | x by the responses in Rₓ. Both hold because a process has at most one pending invocation in all of H.
- For "only if": (complete(H′)) | x = complete(H′ | x), restriction to x keeps equivalence and real-time order, and S | x is legal.
- A finite partial order extends to a total one.
- Step 6 uses that events are totally ordered. If e does not precede f in the sense of `<_H`, then the invocation of f comes before the response of e. This is what lets the cycle shrink. In step 7 with n = 2, the contradiction is e₂ `<_H` e₂.

**Remark: excluded middle.** Forming H | x, H | P, pending invocations and complete(H) as lists needs a decision whether two object names, or two process names, are equal. Given that, every set and order in the proof is finite and decidable, and the argument by contradiction proves a negation (there is no cycle). I found no step that needs excluded middle. This was not checked in AnTT.

## Infinite behaviour

The paper has no theorem on it. These are the only places that come near:

- "The uncompleted enqueue of z by A illustrates that we are interested in behaviors in which processes are continually executing operations, perhaps forever." (p. 466, section 1.2)
- "Like serializability, linearizability is a safety property; it states that certain interleavings cannot occur, but makes no guarantees about what must occur. Other techniques, such as temporal logic [32, 34, 39], must be used to reason about liveness properties such as fairness or priority." (p. 485, section 6.2)

The paper defines "prefix-closed" for sequential specifications only (p. 468). It does not state that a prefix of a linearizable history is linearizable, and it does not extend the definition to infinite histories by prefixes or limits.

## Linearization points

- "Linearizability provides the illusion that each operation applied by concurrent processes takes effect instantaneously at some point between its invocation and its response" (p. 463, abstract; nearly the same on p. 485, section 6.2).
- "First, each operation should appear to 'take effect' instantaneously, and second, the order of nonconcurrent operations should be preserved." (pp. 464–465, section 1.2)
- On abstraction functions for which "each abstract operation 'takes effect' instantaneously at some step in its execution": "Surprisingly, perhaps, this technique fails to work for our queue implementation." (p. 476, section 4.2) This is about a proof technique, not about the definition.

The paper gives no definition by points and no theorem that relates the two. [SHP] does. Its Definition 7.1 (p. 11) asks for distinct points: one between the invocation and the response of each operation, and one after the invocation of each pending invocation that is kept. Claim 1 (pp. 11–12) proves this equivalent to the corrected definition. It is not equivalent to the printed one. "This point was later denoted a linearization point" (p. 10).

## How the library differs

`src/Consistency/History.antt` and `src/Consistency/Linearizability.antt`, at e56907d.

- **History.** `History` is a family of operations with times in ℕ, over an index type that may be infinite; the paper's is a finite sequence of events.
- **Simultaneous events.** Two events may have the same time in the library; in a sequence, one always comes first.
- **Pending.** Every `OpEvent` has a response and a return time, so a pending invocation cannot be written down.
- **complete(H).** The library has none, and needs none while nothing can be pending.
- **Well-formed.** `History.one_at_a_time` says the same for complete operations, except that a response and the next invocation of its process need different times.
- **Sequential specification.** `SeqSpec` is a state machine over operations and responses, which always accepts the empty run; the paper's is any prefix-closed set of sequential histories, whose events also carry process names.
- **Sequential, legal, equivalent.** There is no history S; a numbering of the operations stands for it, and `ObjOrderValid` states legality for each object.
- **The order `<_H`.** `RealTimeBefore` is the paper's order on complete operations.
- **Linearizable.** `Linearizable` asks for points inside the intervals and a numbering that respects them; the paper asks for an order that contains real-time precedence. The library proves that points give the order (`linearizable_respects_rt`), and not the converse.
- **Theorem 1.** `locality_with_distinct_points` is the "if" direction alone, for complete operations, with distinct points on each object and a bounded numbering of the objects; the paper has none of these conditions.
- **Theorem numbers.** The comment "Theorem 1 (Herlihy & Wing 1990)" is on `linearizable_implies_sc`. In the paper that is a sentence in the text (p. 472, section 3.3: "Sequential consistency is weaker than linearizability, because it does not require the original history's precedence ordering to be preserved"). The paper's Theorem 1 is locality, which the library calls Theorem 2, and its Theorem 2 is the nonblocking property. The module's header does say that its numbers are not the papers'.

## The triage notes, checked

On [A history cannot hold an operation that never returned](https://github.com/zeroae/antt-distributed/issues/20):

- "The paper's history is a finite sequence of invocations and responses": right (p. 467).
- "The paper asks for a sequential history that keeps real-time precedence": right in intent. As printed, it keeps the precedence of operations complete in H only.
- "The paper adds the missing responses at the end of the history": right (p. 469).
- The issue's own wording, that some pending invocations get responses, "the others dropped, and the completed history linearized", is the corrected definition, not the printed one. So is the sketch's `OpenLinearizable`, since a point may not come before the invocation.
- "Pending operation" is not a term of the paper's definitions. They say "pending invocation", and an operation has a response.

On [Locality of linearizability is proved without the distinct-points restriction](https://github.com/zeroae/antt-distributed/issues/7):

- The quotation "a finite sequence of operation invocation and response events" is right (p. 467).
- "The paper's Theorem 1 also covers pending invocations": right. The proof uses the added responses (Rₓ, p. 470).
- The equivalence, "with no condition on the points and no bound on the number of objects", is the paper's Theorem 1 for finite histories. With pending invocations, it is true only under the corrected L2. Neither issue mentions this.

## For the specs

1. Which L2? The specs should use the corrected one, cite [SHP] beside [HW], and say that the printed one makes Theorem 1 false. This departs from the letter of the paper, so the owner should confirm it.
2. Only finite histories are needed for the original theorem. A version for infinite histories would be the library's own.
3. "Sequential" has to be worded as in [SHP], p. 3, and the empty history has to count as sequential.
