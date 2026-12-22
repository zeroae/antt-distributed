# What Lynch and Tuttle, Lamport, and Gilbert and Lynch state about runs

Research for [What the papers on runs state: Lynch and Tuttle, Lamport, Gilbert and Lynch](https://github.com/zeroae/antt-distributed/issues/25), read on 2026-12-22.

## Sources

- **[LT89]** Nancy A. Lynch and Mark R. Tuttle, "An Introduction to Input/Output Automata", CWI Quarterly 2(3), September 1989, pages 219–246. Read from [CWI's scan](https://ir.cwi.nl/pub/18164/18164A.pdf), whose journal page numbers are used here. The quotations were checked against the page images. The authors' [retyped version](https://groups.csail.mit.edu/tds/papers/Lynch/CWI89.pdf) (also MIT/LCS/TM-373) and their [2026 republication](http://groups.csail.mit.edu/tds/papers/Lynch/I0Automata.pdf) state Propositions 1 to 7 in the same words, apart from typing errors; the republication numbers them 3.1 to 3.7.
- **[TR387]** "Hierarchical Correctness Proofs for Distributed Algorithms", MIT/LCS/TR-387, April 1987. Read from [MIT's scan](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-387.pdf) as page images: sections 2.1 and 2.2, pages 17–41, in full. Its title page names Mark R. Tuttle only (it is a master's thesis, supervised by Lynch); [LT89] cites it as Lynch and Tuttle.
- **[LT87]** Nancy A. Lynch and Mark R. Tuttle, the short version with the same title, PODC 1987, pages 137–151. Read from [MIT](https://groups.csail.mit.edu/tds/papers/Lynch/podc87.pdf), section 2 against the page images. Section 2 has the definitions but states the results in passing, without numbers or proofs.
- **[L94]** Leslie Lamport, "The Temporal Logic of Actions", ACM TOPLAS 16(3), May 1994, pages 872–923. Read from [Lamport's site](https://lamport.azurewebsites.net/pubs/lamport-actions.pdf). That file is the camera-ready copy, with pages numbered 1–52, and those are the numbers used here. The published article also has 52 pages, so page *n* should be published page 871 + *n*; this was not compared.
- **[GL]** Seth Gilbert and Nancy Lynch, "Brewer's Conjecture and the Feasibility of Consistent, Available, Partition-Tolerant Web Services", ACM SIGACT News, 2002. Read from [the author's copy](https://www.comp.nus.edu.sg/~gilbert/pubs/BrewersConjecture-SigAct.pdf). It has 12 pages without printed numbers; "p. 4" means the fourth page of that file. The published pages were not compared.

Not read: Lynch's book "Distributed Algorithms" (1996), which [GL] cites for its network model, and Abadi and Lamport's "An Old-Fashioned Recipe for Real Time", which [L94] cites for machine closure.

Lamport's script letters for actions are written A and N. Paragraphs marked **Remark** are this note's reading, not the papers' words.

## Summary

**What is a run, and what is a run that stops?** The papers disagree.

| | Lynch and Tuttle | Lamport |
|---|---|---|
| A run | A finite or infinite sequence that alternates states and actions ([LT89] p. 223) | An infinite sequence of states, with no action names ([L94] p. 7) |
| A run that stops | A finite execution | An infinite behavior "in which eventually all of the program's variables stop changing" ([L94] p. 15) |
| A step that leaves the state unchanged | An event of its action like any other | Not an execution of the action ([L94] p. 13) |
| Fairness is owed to | Each class of a partition of the output and internal actions, never to an input | Each action for which the specification says WF or SF |
| A stopped run is fair when | No output or internal action is enabled in its last state | From some point on the action is not enabled (SF), or is disabled infinitely often (WF); for a state that no longer changes, both say that `⟨A⟩_f` is not enabled there |

**Lynch and Tuttle: which results hold for which traces, and for how many components?**

- The word for an external trace is **behavior**. A behavior may be finite or infinite.
- The pasting theorem is Proposition 7 of [LT89] (p. 233), in one line: `Behs(A) = ∏ Behs(Aᵢ)` and `Fairbehs(A) = ∏ Fairbehs(Aᵢ)`. Unfolded, a sequence of external actions of the composition is a behavior of it if and only if its projection on each component is a behavior of that component; the same holds for fair behaviors. Propositions 1 and 3 give the two directions, 4 and 6 the fair ones.
- It covers finite, infinite and fair behaviors. A fair behavior may itself be finite, and a prefix of a fair behavior need not be fair ([LT89] p. 221).
- It covers any **countable** family of components, not two. In [LT89] the family has to be *strongly* compatible: outputs disjoint, internal actions private, and no action in infinitely many components. The third condition says nothing about a finite family.
- [TR387] states the same under the first two conditions only, for a family of any size (Lemma 9, p. 26) and, for fair behaviors, for a countable one (Lemma 20, p. 34). For infinitely many components both are false (see the counterexample below). Use the version of [LT89].

**Lamport: weak and strong fairness, WF1 and SF1.**

- `WF_f(A) ≜ (□◇⟨A⟩_f) ∨ (□◇¬Enabled ⟨A⟩_f)` and `SF_f(A) ≜ (□◇⟨A⟩_f) ∨ (◇□¬Enabled ⟨A⟩_f)` ([L94] p. 13, formulas 17 and 18).
- **A step that leaves the variables unchanged does not count as taking the action**, and it does not count for being enabled either. `⟨A⟩_f` is `A ∧ (f′ ≠ f)` (p. 12, formula 15), and both halves of the definition speak of `⟨A⟩_f`.
- WF1 and SF1 (p. 17, Fig. 5) conclude `P ⇝ Q` over infinite behaviors. There is no finite form.

**Gilbert and Lynch: Theorem 1 and its corollary.**

- Theorem 1 (p. 4) asks for availability and atomic consistency "in all fair executions (including those in which messages are lost)". Corollary 1.1 (p. 5) keeps availability in all fair executions, but asks for atomic consistency only "in fair executions in which *no* messages are lost".
- "Available" is one sentence: "every request received by a non-failing node in the system must result in a response" (p. 3).
- **The paper defines neither "fair execution" nor the network model.** It takes the model from Lynch's book.

**Does every finite run extend to a fair one?** Yes for I/O automata: Lemma 18 of [TR387] (p. 33). The added actions are all output or internal, so no new input arrives. The fair execution may be finite. The proof uses that the partition has countably many classes, and at each step it decides whether an action of a class is enabled. The proofs of [GL] need such an extension; one of them says so.

## Lynch and Tuttle

### Action signature and automaton — [LT89] pp. 222–223, section 3.1

> Formally, an *action signature* S is a partition of a set *acts(S)* of *actions* into three disjoint sets *in(S)*, *out(S)*, and *int(S)* of *input actions*, *output actions*, and *internal actions*, respectively. We denote by *ext(S) = in(S) ∪ out(S)* the set of *external actions* […] We denote by *local(S) = out(S) ∪ int(S)* the set of *locally-controlled actions*, those actions under the local control of any automaton having S as its action signature.

> An *input/output automaton* A (also called an *I/O automaton* or simply an *automaton*) consists of five components:
>
> - an action signature *sig(A)*,
> - a set *states(A)* of *states*,
> - a nonempty set *start(A) ⊆ states(A)* of *start states*,
> - a transition relation *steps(A) ⊆ states(A) × acts(A) × states(A)* with the property that for every state s′ and input action π there is a transition (s′, π, s) in *steps(A)*, and
> - an equivalence relation *part(A)* partitioning the set *local(A)* into at most a countable number of equivalence classes.

"If (s′,π,s) is a step of A, then π is said to be *enabled* in s′."

[TR387] (pp. 17–18) differs in two points: the set of start states may be empty, and *part(A)* is any equivalence relation. On p. 31 it adds the countability, for everything from section 2.2 on:

> In particular, we restrict our attention to countable compositions, and to automata A for which *part(A)* partitions A's locally-controlled actions into a countable number of equivalence classes. This restriction becomes relevant in the following section where we define the notion of fair computation.

### Execution, schedule, behavior — [LT89] p. 223, section 3.1

> An *execution fragment* of A is a finite sequence s₀, π₁, s₁, π₂, …, πₙ, sₙ or an infinite sequence s₀, π₁, s₁, π₂, … of alternating states and actions of A such that (sᵢ, πᵢ₊₁, sᵢ₊₁) is a step of A for every i. An *execution* is an execution fragment beginning with a start state. We denote the set of executions of A by *execs(A)*, and the set of finite executions of A by *finexecs(A)*. We say that a state is *reachable* if it is the final state of a finite execution.

> The *schedule* of an execution fragment α is the subsequence of α consisting of the actions appearing in α, and is denoted by *sched(α)*. We say that β is a *schedule* of an automaton A if β is the schedule of an execution of A. We denote the set of schedules of A by *scheds(A)*, and the set of finite schedules of A by *finscheds(A)*. The *behavior* of an execution or schedule α of A is the subsequence of α consisting of *external* actions, and is denoted by *beh(α)*. […] We say that β is a *behavior* of A if β is the behavior of an execution of A. We denote the set of behaviors of A by *behs(A)* and the set of finite behaviors of A by *finbehs(A)*.

**Remark.** An infinite execution can have a finite behavior, when all its actions from some point on are internal. That finite behavior is also the behavior of a finite execution, the prefix up to the last external action. For a *fair* behavior this fails: the prefix need not be fair.

### Compatibility and composition — [LT89] pp. 227–228, section 3.2

> A countable collection {Sᵢ}ᵢ∈I of action signatures is said to be *strongly compatible*† if for all i, j ∈ I satisfying i ≠ j we have
>
> 1. *out(Sᵢ) ∩ out(Sⱼ) = ∅*,
> 2. *int(Sᵢ) ∩ acts(Sⱼ) = ∅*, and
> 3. no action is contained in infinitely many sets *acts(Sᵢ)*.

> † Such a collection is said to be *compatible* if it satisfies the first two of the three properties listed. Some of the results below follow simply from compatibility, while others require strong compatibility. Here, we simplify matters by considering the stronger definition only. The consequences of the two definitions are described more carefully in [26].

> The *composition* S = ∏ᵢ∈I Sᵢ of a countable collection of strongly compatible action signatures {Sᵢ}ᵢ∈I is defined to be the action signature with
>
> - *in(S) = ∪ᵢ∈I in(Sᵢ) − ∪ᵢ∈I out(Sᵢ)*,
> - *out(S) = ∪ᵢ∈I out(Sᵢ)* and
> - *int(S) = ∪ᵢ∈I int(Sᵢ)*.
>
> The *composition* A = ∏ᵢ∈I Aᵢ of a countable collection of strongly compatible automata {Aᵢ}ᵢ∈I is the automaton defined as follows:
>
> - *sig(A) = ∏ᵢ∈I sig(Aᵢ)*,
> - *states(A) = ∏ᵢ∈I states(Aᵢ)*,
> - *start(A) = ∏ᵢ∈I start(Aᵢ)*,
> - *steps(A)* is the set of triples (**s₁**, π, **s₂**) such that, for all i ∈ I, if π ∈ *acts(Aᵢ)* then (**s₁**[i], π, **s₂**[i]) ∈ *steps(Aᵢ)*, and if π ∉ *acts(Aᵢ)* then **s₁**[i] = **s₂**[i], and
> - *part(A) = ∪ᵢ∈I part(Aᵢ)*.

Three things to know:

- [26] is [TR387]. The scan of April 1987 says "compatible" throughout pages 17–41 and has no third condition, so the comparison that the footnote promises is not in those pages.
- [TR387] (p. 21) and [LT87] (p. 141) write "for all i, j ∈ I" without "i ≠ j", which read literally would forbid every output. The proof of Lemma 7 in [TR387] (p. 25) has the "i ≠ j".
- Composition does not hide shared actions: an output of one component that is an input of another is an output of the composition. Hiding is a separate operation, *hide* ([LT89] p. 229).

### Projection — [LT89] p. 228, section 3.2

> Given an execution α = **s₀**π₁**s₁**… of A, let α|Aᵢ be the sequence obtained by deleting πⱼ**sⱼ** when πⱼ is not an action of Aᵢ and replacing the remaining **sⱼ** by **sⱼ**[i].

> PROPOSITION 1. *Let {Aᵢ}ᵢ∈I be a strongly compatible collection of automata and let A = ∏ᵢ∈I Aᵢ. If α ∈ execs(A) then α|Aᵢ ∈ execs(Aᵢ) for every i ∈ I. Moreover, the same result holds if execs is replaced by finexecs, scheds, finscheds, behs, or finbehs.*

[LT89] does not define β|Aᵢ for a sequence β of actions. [TR387] does (pp. 19 and 23): it is the subsequence of the actions that are in *acts(Aᵢ)*.

**Remark.** The projection of an infinite execution may be finite: a component may take part in finitely many of its steps. The proof of Lemma 19 in [TR387] (p. 34) says so: "However, x|Aᵢ may be finite." So a pasting theorem over infinite runs needs a type of runs that holds finite ones too, or steps in which a component does nothing.

### Pasting — [LT89] p. 229, section 3.2

> PROPOSITION 2. *Let {Aᵢ}ᵢ∈I be a strongly compatible collection of automata and let A = ∏ᵢ∈I Aᵢ. Suppose αᵢ is an execution of Aᵢ for every i ∈ I, and suppose β is a sequence of actions in acts(A) such that β|Aᵢ = sched(αᵢ) for every i ∈ I. Then there is an execution α of A such that β = sched(α) and αᵢ = α|Aᵢ for every i ∈ I. Moreover, the same result holds when acts and sched are replaced by ext and beh, respectively.*

> PROPOSITION 3. *Let {Aᵢ}ᵢ∈I be a strongly compatible collection of automata and let A = ∏ᵢ∈I Aᵢ. Let β be a sequence of actions in acts(A). If β|Aᵢ ∈ scheds(Aᵢ) for every i ∈ I, then β ∈ scheds(A). Moreover, the same result holds when acts and scheds are replaced by ext and behs, respectively.*

- **Runs covered:** finite and infinite. The paper does not name the finite case of Proposition 3. It follows: if β is finite and is in *behs(A)*, it is in *finbehs(A)*.
- **Conditions:** strong compatibility, and β must consist of actions of the composition (external ones, in the second form). Without that, an action that belongs to no component would vanish from every projection.
- **Proposition 2 is stronger than 3.** It gives an execution whose projections are the very executions one started from, internal steps included.
- [LT89] gives no proofs.

### Fair execution — [LT89] p. 230, section 3.3

> A *fair execution* of an automaton A is defined to be an execution α of A such that the following conditions hold for each class C of *part(A)*:
>
> 1. If α is finite, then no action of C is enabled in the final state of α.
> 2. If α is infinite, then either α contains infinitely many events from C, or α contains infinitely many occurrences of states in which no action of C is enabled.

> We denote the set of fair executions of A by *fairexecs(A)*. We say that β is a *fair schedule* of A if β is the schedule of a fair execution of A, and we denote the set of fair schedules of A by *fairscheds(A)*. We say that β is a *fair behavior* of A if β is the behavior of a fair execution of A, and we denote the set of fair behaviors of A by *fairbehs(A)*.

[TR387] (p. 32) and [LT87] (p. 142) have the same definition in slightly different words. [TR387] adds (p. 32):

> Notice that this definition of fairness is essentially what is called *weak fairness* in the literature (see [Fra86], for example). As mentioned in the introduction, however, our definition is different in an important way in that it takes into consideration the notion of one process controlling the performance of an action. In particular, it is possible for an (input) action to be continuously enabled, and yet never be performed. We note in passing that our notion of fairness defines the notion of a *finite* fair computation without the usual requirement that finite computations be extended in some trivial way to infinite computations.

**Remark: steps that leave the state unchanged.** Nothing in the definitions sets them apart. Such a step makes its action enabled, and it is an event of its class. [TR387] relies on this: the proof of Lemma 24 (p. 39) builds a fair execution that ends in infinitely many steps (a, ε) →π (a, ε), with π "enabled" and occurring "infinitely often".

### Projection and pasting of fair runs — [LT89] p. 231, section 3.3

> PROPOSITION 4. *Let {Aᵢ}ᵢ∈I be a strongly compatible collection of automata and let A = ∏ᵢ∈I Aᵢ. If α ∈ fairexecs(A) then α|Aᵢ ∈ fairexecs(Aᵢ) for every i ∈ I. Moreover, the same result holds if fairexecs is replaced by fairscheds or fairbehs.*

(The scan prints "fairexecs(A)ᵢ" for "fairexecs(Aᵢ)", a misprint; the other two versions have it right.)

> PROPOSITION 5. *Let {Aᵢ}ᵢ∈I be a strongly compatible collection of automata and let A = ∏ᵢ∈I Aᵢ. Suppose αᵢ is a fair execution of Aᵢ for every i ∈ I, and suppose β is a sequence of actions in acts(A) such that β|Aᵢ = sched(αᵢ) for every i ∈ I. Then there is a fair execution α of A such that β = sched(α) and αᵢ = α|Aᵢ for every i ∈ I. Moreover, the same result holds when acts and sched are replaced by ext and beh, respectively.*

> PROPOSITION 6. *Let {Aᵢ}ᵢ∈I be a strongly compatible collection of automata and let A = ∏ᵢ∈I Aᵢ. Let β be a sequence of actions in acts(A). If β|Aᵢ ∈ fairscheds(Aᵢ) for every i ∈ I, then β ∈ fairscheds(A). Moreover, the same result holds when acts and fairscheds are replaced by ext and fairbehs, respectively.*

> The proofs of these propositions are nearly identical to the proofs of Propositions 1-3. The one additional key fact needed is the fact that a component automaton determines by itself when one of its locally-controlled actions may be performed.

### The pasting theorem in one line — [LT89] pp. 232–233, section 3.4

A *schedule module* is an action signature with a set of finite or infinite sequences of its actions (p. 232). For an automaton A, *Behs(A)* and *Fairbehs(A)* are the modules with the external signature of A and the sets *behs(A)* and *fairbehs(A)*. In the composition of modules Hᵢ,

> *scheds(H)* is the set of sequences β of actions of H such that β|Hᵢ is a schedule of Hᵢ for every i ∈ I.

> PROPOSITION 7. *Let {Aᵢ}ᵢ∈I be a strongly compatible collection of automata and let A = ∏ᵢ∈I Aᵢ. Then Scheds(A) = ∏ᵢ∈I Scheds(Aᵢ), Fairscheds(A) = ∏ᵢ∈I Fairscheds(Aᵢ), Behs(A) = ∏ᵢ∈I Behs(Aᵢ) and Fairbehs(A) = ∏ᵢ∈I Fairbehs(Aᵢ).*

### The 1987 statements

[TR387] calls the external traces *unfair behavior*, *Ubeh*, and the external traces of fair executions *fair behavior*, *Fbeh*. An *object* is an automaton or a set of executions or schedules with a signature. This report has the proofs.

| [TR387] | Statement | In [LT89] |
|---|---|---|
| Lemma 1, p. 22 | "If x ∈ *execs*(∏ᵢ∈I Aᵢ), then x\|Aᵢ ∈ *execs(Aᵢ)* for all i ∈ I." | Proposition 1, executions |
| Lemma 2, p. 23 | "Let {Aᵢ : i ∈ I} be a collection of compatible automata. Let xᵢ be an execution of Aᵢ for every i ∈ I, and let y be a sequence of actions from the Aᵢ. If y\|Aᵢ = *sched(xᵢ)* for every i ∈ I, then there is an execution x of ∏ᵢ∈I Aᵢ such that y = *sched(x)*, and xᵢ = x\|Aᵢ for every i ∈ I." | Proposition 2, all actions |
| Lemma 7, p. 25 | "For all compatible schedule modules {Sᵢ : i ∈ I}, *External*(∏ᵢ∈I Sᵢ) = ∏ᵢ∈I *External(Sᵢ)*." | The step that hides internal actions |
| Lemma 9, p. 26 | "*Ubeh*(∏ᵢ∈I Oᵢ) = ∏ᵢ∈I *Ubeh(Oᵢ)* for all compatible objects {Oᵢ : i ∈ I}." | Proposition 7, *Behs* |
| Lemma 18, p. 33 | See below | Not stated |
| Lemma 19, p. 33 | "*Fair*(∏ᵢ∈I Aᵢ) = ∏ᵢ∈I *Fair(Aᵢ)* for all compatible automata {Aᵢ : i ∈ I}." | Propositions 4 and 5, all actions |
| Lemma 20, p. 34 | "*Fbeh*(∏ᵢ∈I Oᵢ) = ∏ᵢ∈I *Fbeh(Oᵢ)* for compatible objects {Oᵢ : i ∈ I}." | Proposition 7, *Fairbehs* |

[LT87] states only two of these, both on p. 142 and both for executions, not external traces: "the execution module of a composition of automata is the composition of the execution modules of the automata", and "the fair executions of a composition are the composition of the fair executions of the components: that is, *Fair*(∏ᵢ Aᵢ) = ∏ᵢ *Fair(Aᵢ)*."

**Which condition each proof uses.** The proof of Lemma 7 names one condition, that internal actions are private. The proof of Lemma 19 (p. 33) starts from both: "since the Aᵢ are compatible, their locally-controlled actions are disjoint", and each Aᵢ is input-enabled, so that "If π is a locally-controlled action of Aᵢ and a is a state of A, then π is enabled from a in A iff π is enabled from a|Aᵢ in Aᵢ."

**Remark: disjoint outputs matter for fair traces only.** Let π be an output of both A and B, enabled in A for ever and never in B. The composition never enables π, so it may stop. Its projection on A is not fair, since π is still enabled there. Lemma 19 fails for this pair, and it is the disjointness of outputs that rules the pair out.

**Remark: Lemmas 7, 9 and 20 of [TR387] are false for infinitely many components.** This counterexample is this note's own; it was not checked in AnTT.

- For each natural number i, the automaton Aᵢ has the shared input π, an internal action τᵢ and an output σᵢ of its own. It starts in state 0. Its steps are 0 →τᵢ 1, 1 →π 2, 2 →σᵢ 3, and π leads from any other state to a dead state. The automata are compatible.
- Let y = π σ₀ σ₁ σ₂ …. Its projection on Aᵢ is π σᵢ, the behavior of the execution τᵢ π σᵢ, which is fair because nothing but π is enabled in state 3.
- In the composition, σᵢ can occur only if τᵢ came before π. This holds for every i, but only finitely many steps come before π. So y is not a behavior of the composition.
- The proof of Lemma 7 (p. 26) goes wrong where it puts "an arbitrary interleaving" of the internal actions of all components before π₁: with infinitely many components that interleaving can be infinite. The third condition of [LT89] excludes the example, since π is in every *acts(Aᵢ)*.

### Every finite execution extends to a fair one — [TR387] p. 33, section 2.2.1

> **Lemma 18:** If x is a finite execution of an automaton A, then x can be extended to a fair execution xπ₁a₁… of A (in which every πᵢ is a locally-controlled action of A).
>
> **Proof:** Let f be a function mapping the natural numbers to the classes of *part(A)*, with the property that every class of *part(A)* appears in the range of f infinitely often. There is an execution x′ = xπ₁a₁… of A with the property that πᵢ is an action from the class f(i) if such and [sic] action is enabled from aᵢ₋₁, and an arbitrary locally-controlled action of A otherwise. (If from some state aᵢ₋₁ no locally-controlled action of A is enabled, then x′ is a finite execution ending in state aᵢ₋₁.) The execution x′ is a fair execution of A.

[LT89] states only a consequence, without proof (p. 221): "our definitions imply that every automaton has a nonempty set of fair behaviors."

**Remark.** The result may be a finite execution, so this is not "every finite run extends to an infinite fair run". The proof takes for granted that one can tell whether an action of a class is enabled, and whether any locally-controlled action is, and that one can pick a step. The first two are where a constructive proof needs a hypothesis or excluded middle.

## Lamport

### Behavior — [L94] p. 7, section 3.1

> The semantics of temporal logic is based on *behaviors*, where a behavior is an infinite sequence of states. Think of a behavior as the sequence of states that a computing device might go through when executing an algorithm. (It might seem that a terminating execution would be represented by a finite sequence of states, but we will see in Section 5.5 why infinite sequences are enough.)

"Eventually" is defined by negation: `◇F ≜ ¬□¬F` (p. 7, formula 7). `F ⇝ G` is `□(F ⇒ ◇G)`: "any time F is true, G is true then or at some later time" (p. 8, section 3.2.3).

### A run that stops — [L94] p. 15, section 5.5

> The observation that a single behavior can represent an execution of two or more noninteracting programs explains why we represent terminating as well as nonterminating executions by infinite behaviors. Termination of a program means that it has stopped; it does not mean that the entire universe has come to a halt. A terminating execution is represented by a behavior in which eventually all of the program's variables stop changing.

### Action, step, enabled — [L94] pp. 4–6, sections 2.3 and 2.7

> An action represents a relation between old states and new states, where the unprimed variables refer to the old state and the primed variables refer to the new state.

> The pair of states s, t is called an "A step" iff s⟦A⟧t equals true.

> For any action A, we define *Enabled A* to be the predicate that is true for a state iff it is possible to take an A step starting in that state. Semantically, *Enabled A* is defined by
>
> s⟦*Enabled A*⟧ ≜ ∃ t ∈ **St** : s⟦A⟧t

(Page 4 for the first sentence, 5 for the second, 6 for the rest.)

**Remark.** An action has no name that the run records. One pair of states can be a step of two actions at once, and then it counts for both.

### Steps that change nothing — [L94] pp. 11–13, sections 5.1 to 5.3

- `[A]_f ≜ A ∨ (f′ = f)` (p. 11, formula 11): an A step, or a step that leaves f unchanged.
- `⟨A⟩_f ≜ A ∧ (f′ ≠ f)` (p. 12, formula 15): an A step that changes f.

> In general, "◇ executed" will be expressed as ◇⟨A⟩_f, where A is the action that corresponds to an execution of the operation, and f is an n-tuple of relevant variables. Recall that an ⟨A⟩_f step is an A step that changes the value of f. Steps that do not change the values of any relevant variables might as well not have occurred, so there is no need to consider them as representing operation executions.
>
> We now define "impossible". Executing an operation means taking an ⟨A⟩_f step for some action A and state function f. It is possible to take such a step iff *Enabled ⟨A⟩_f* is true. Thus, *Enabled ⟨A⟩_f* asserts that it is possible to execute the operation represented by the action ⟨A⟩_f, so "impossible" is ¬*Enabled ⟨A⟩_f*.

(p. 13, section 5.3)

### Weak and strong fairness — [L94] pp. 12–13, section 5.3

First informally (p. 12):

> Weak fairness asserts that an operation must be executed if it remains possible to do so for a long enough time. "Long enough" means until the operation is executed, so weak fairness asserts that eventually the operation must either be executed or become impossible to execute—perhaps only briefly.

> Strong fairness asserts that the operation must be executed if it is often enough possible to do so. Interpreting "often enough" to mean infinitely often, strong fairness asserts that either the operation is eventually executed, or its execution is not infinitely often possible.

Then "at all times" (p. 12):

> *weak fairness*: □((◇ executed) ∨ (◇ impossible))
>
> *strong fairness*: □((◇ executed) ∨ (◇□ impossible))

"Temporal logic reasoning […] shows that these conditions are equivalent to" (p. 13):

> *weak fairness*: (□◇ executed) ∨ (□◇ impossible)
>
> *strong fairness*: (□◇ executed) ∨ (◇□ impossible)

and the definitions (p. 13):

> WF_f(A) ≜ (□◇⟨A⟩_f) ∨ (□◇¬*Enabled* ⟨A⟩_f)  (17)
>
> SF_f(A) ≜ (□◇⟨A⟩_f) ∨ (◇□¬*Enabled* ⟨A⟩_f)  (18)
>
> Since ◇□F implies □◇F for any F, the strong fairness condition SF_f(A) implies the weak fairness condition WF_f(A).

The implication "if enabled for ever from some point, then executed infinitely often" is not the definition. The paper uses it when it explains WF2 (p. 18), as an equivalent form reached through `◇ equals ¬□¬`.

**Remark: three forms of weak fairness, apart without excluded middle.** Formula (17) implies the p. 12 form, and the p. 12 form implies the implication. By hand, both steps are constructive. The way back uses classical logic in the paper, and this note found no constructive proof of it. The strong forms are ordered the same way. A progress rule is stronger the weaker the form it assumes.

### Fair runs exist — [L94] p. 13, section 5.3

> The pair of formulas *Init* ∧ □[N]_v, F is said to be *machine closed* if conjoining F to *Init* ∧ □[N]_v introduces no additional safety properties. […] It can be shown that if F is the conjunction of fairness conditions of the form WF_f(A) and/or SF_f(A), where each ⟨A⟩_f implies N, then *Init* ∧ □[N]_v ∧ F is machine closed [Abadi and Lamport 1992].

The paper gives no proof and does not say how many conditions the conjunction may have.

**Remark.** This is the counterpart of Lemma 18 above: a finite run that obeys *Init* ∧ □[N]_v can be continued so that F holds.

### WF1 and SF1 — [L94] p. 17, Fig. 5

Each rule says that if the formulas above the line are provable, so is the one below. P and Q are predicates, A and N actions, f a state function, F a TLA formula.

```
WF1.   P ∧ [N]_f      ⇒ (P′ ∨ Q′)
       P ∧ ⟨N ∧ A⟩_f  ⇒ Q′
       P              ⇒ Enabled ⟨A⟩_f
       ─────────────────────────────────
       □[N]_f ∧ WF_f(A) ⇒ (P ⇝ Q)

SF1.   P ∧ [N]_f      ⇒ (P′ ∨ Q′)
       P ∧ ⟨N ∧ A⟩_f  ⇒ Q′
       □P ∧ □[N]_f ∧ □F ⇒ ◇Enabled ⟨A⟩_f
       ─────────────────────────────────
       □[N]_f ∧ SF_f(A) ∧ □F ⇒ (P ⇝ Q)
```

- **Runs covered:** infinite behaviors only, where a run that stops is one that changes nothing from some point on.
- **Scope of the premises:** the first two of each rule, and the third of WF1, are about single states and steps, for all states and not only reachable ones. The third premise of SF1 is about whole behaviors.
- **An invariant** enters by rule INV2 on the same page, which allows N to be replaced by `N ∧ I ∧ I′`.
- **`□[N]_f` in the conclusion** has no initial condition. The rules hold of any behavior whose steps are all N steps or leave f unchanged.

The argument for WF1 (p. 18) is by contradiction:

> To prove the validity of the conclusion, we assume that every step is a [N]_f step and that WF_f(A) holds, and we prove P ⇝ Q. It suffices to derive a contradiction by assuming that P is true at some time n and Q is false then and at all later times. Since every step is a [N]_f step and Q is false from time n on, the first hypothesis implies that P is true from time n on. The third hypothesis then implies that *Enabled* ⟨A⟩_f is true from time n on. Hence, WF_f(A) implies that infinitely many A steps occur. Any such step occurring after time n starts with P true, and the second hypothesis implies that the step makes Q true. This contradicts the assumption that Q remains false after time n, proving the validity of the rule.

For SF1 and SF2: "We omit their justifications, which are similar to those of WF1 and WF2" (p. 18).

## Gilbert and Lynch

### The definitions — [GL] pp. 2–4, section 2

**Atomic** (pp. 2–3, section 2.1):

> Atomic [5], or linearizable [4], consistency is the condition expected by most web services today. Under this consistency guarantee, there must exist a total order on all operations such that each operation looks as if it were completed at a single instant. This is equivalent to requiring requests of the distributed shared memory to act as if they were executing on a single node, responding to operations one at a time. One important property of an atomic read/write shared memory is that any read operation that begins after a write operation completes must return that value, or the result of a later write operation. […] See [6] for a more complete definition of atomic consistency.

[4] is Herlihy and Wing, and [6] is Lynch's book. The paper does not say what atomic means when a request has no response yet.

**Available** (p. 3, section 2.2):

> For a distributed system to be continuously available, every request received by a non-failing node in the system must result in a response. That is, any algorithm used by the service must eventually terminate. In some ways this is a weak definition of availability: it puts no bound on how long the algorithm may run before terminating, and therefore allows unbounded computation. On the other hand, when qualified by the need for partition tolerance, this can be seen as a strong definition of availability: even when severe network failures occur, every request must terminate.

Footnote 4 there: "Brewer originally only required *almost all* requests to receive a response. As allowing probabilistic availability does not change the result when arbitrary failures occur, for simplicity we are requiring 100% availability." Node failures are left out: "In this note we will not consider stopping failures" (p. 2).

**Partition tolerance** (pp. 3–4, section 2.3):

> In order to model partition tolerance, the network will be allowed to lose arbitrarily many messages sent from one node to another. When a network is partitioned, all messages sent from nodes in one component of the partition to nodes in another component are lost. (And any pattern of message loss can be modeled as a temporary partition separating the communicating nodes at the exact instant the message is lost.) The atomicity requirement (§2.1) therefore implies that every response will be atomic, even though arbitrary messages sent as part of the algorithm might not be delivered. The availability requirement (§2.2) implies that every node receiving a request from a client must respond, even though arbitrary messages that are sent may be lost.

**The network model** (p. 4, section 3.1) is only named:

> In proving this conjecture, we will use the asynchronous network model, as formalized by Lynch in [7]. In the asynchronous model, there is no clock, and nodes must make decisions based only on the messages received and local computation.

[7] is "Distributed Algorithms", pages 199–231. **"Fair execution" is used and never defined**; the reader has to take it from there too. This note did not read the book.

### Theorem 1 — [GL] p. 4, section 3.1

> **Theorem 1** *It is impossible in the asynchronous network model to implement a read/write data object that guarantees the following properties:*
>
> - *Availability*
> - *Atomic consistency*
>
> *in all fair executions (including those in which messages are lost).*

- **Runs covered:** all fair executions. The paper does not say whether these may be finite. With the fairness of Lynch and Tuttle they may.
- **Conditions:** the proof assumes "that the network consists of at least two nodes" (p. 4), and a write "of a value not equal to v₀", so the object has at least two values (p. 5). It assumes nothing else of the algorithm, and it does not discuss nondeterministic nodes.

The proof (pp. 4–5) splits the nodes into "two disjoint, non-empty sets: {G₁, G₂}", and goes on:

> More formally, let v₀ be the initial value of the atomic object. Let α₁ be the prefix of an execution of A in which a single *write* of a value not equal to v₀ occurs in G₁, ending with the termination of the *write* operation. Assume that no other client requests occur in either G₁ or G₂. Further, assume that no messages from G₁ are received in G₂, and no messages from G₂ are received in G₁. We know that this *write* completes, by the availability requirement. Similarly, let α₂ be the prefix of an execution in which a single *read* occurs in G₂, and no other client requests occur, ending with the termination of the *read* operation. During α₂ no messages from G₂ are received in G₁, and no messages from G₁ are received in G₂. Again we know that the *read* returns a value by the availability requirement. The value returned by this execution must be v₀, as no *write* operation has occurred in α₂.
>
> Let α be an execution beginning with α₁ and continuing with α₂. To the nodes in G₂, α is indistinguishable from α₂, as all the messages from G₁ to G₂ are lost (in both α₁ and α₂, which together make up α), and α₁ does not include any client requests to nodes in G₂. Therefore in the α execution, the *read* request (from α₂) must still return v₀. However the *read* request does not begin until after the *write* request (from α₁) has completed. This therefore contradicts the atomicity property, proving that no such algorithm exists.

**Remark: what the proof leaves unsaid.** Availability and atomicity are assumed of *fair* executions only, so three fair executions are needed:

1. One with the write as its only request, where no message crosses. α₁ is its prefix up to the response.
2. The same with the read, for α₂.
3. One that extends α, to which atomicity is applied.

The paper mentions none of them. For I/O automata, Lemma 18 of [TR387] gives a fair extension with no new request, since requests are inputs. That no message crosses in it has to come from the model of the network: losing messages must be something a fair execution can do.

### Corollary 1.1 — [GL] p. 5, section 3.1

> **Corollary 1.1** *It is impossible in the asynchronous network model to implement a read/write data object that guarantees the following properties:*
>
> - *Availability, in all fair executions,*
> - *Atomic consistency, in fair executions in which* no *messages are lost.*

The formal half of its proof (pp. 5–6):

> More formally, assume for the sake of contradiction that there exists an algorithm A that always terminates, and guarantees atomic consistency in fair executions in which all messages are delivered. Further, Theorem 1 implies that A does not guarantee atomic consistency in all fair executions, so there exists some fair execution α of A in which some response is not atomic. At some finite point in execution α, the algorithm A returns a response that is not atomic. Let α′ be the prefix of α ending with the invalid response. Next, extend α′ to a fair execution α″, in which all messages are delivered. The execution α″ is now a fair execution in which all messages are delivered. However this execution is not atomic. Therefore no such algorithm A exists.

**Remark.** Two conditions on the model follow. A message not delivered in α′ must still be deliverable afterwards, so loss cannot be a step that removes the message for good; the paper puts it as "an algorithm has no way of determining whether a message has been lost, or has been arbitrarily delayed in the transmission channel" (p. 5). And atomicity must fail at a finite point and stay failed in every extension.

### The converse examples — [GL] pp. 6–7, section 3.2

- **Atomic, not available** (3.2.1): "The trivial system that ignores all requests meets these requirements." The stronger example is the "simple centralized algorithm": "a single designated node maintains the value of an object. A node receiving a request forwards the request to the designated node, which sends a response." It is available "if all the messages in an execution are delivered".
- **Available, not atomic** (3.2.3): "If there are no consistency requirements, the service can trivially return v₀, the initial value, in response to every request."

## How the library differs today

At [b72009a](https://github.com/zeroae/antt-distributed/tree/b72009a), one line each.

| Library | Paper | Difference |
|---|---|---|
| `Exec` | [LT89] execution fragment | Finite only. |
| `Trace` | [LT89] *finscheds* | All actions, internal ones included, so it is a finite schedule and not a behavior. |
| `ObsTrace` | [LT89] *finbehs* | Finite only. It gives *finbehs* when it observes exactly the external actions; no definition does that yet. |
| `Behavior` | [L94] behavior | The same: an infinite sequence of states. Lynch and Tuttle use the word for an external trace. |
| `StutterRun` | [L94] `Init ∧ □[N]_f` | It also records, for each step, one action or "no change"; TLA sees states only. It is infinite only, so it is not an execution of [LT89]. |
| `IOA` | [LT89] automaton | It has no partition *part(A)*, so fairness cannot be stated. A start state is not required. |
| `compose` | [LT89] composition | Two components only. The signature and the steps agree. |
| `Compatible` | [LT89] strongly compatible | Conditions 1 and 2, for two components, where condition 3 always holds. |
| `restrict_trace` | [TR387] y\|Aᵢ | The same, on finite lists. |
| `project_left_refinement`, `project_right_refinement` | [LT89] Proposition 1 | They give the cases *finexecs* and *finscheds*, two components; not *behs*, not infinite runs. |
| `compose_exec_pasting` | [LT89] Proposition 2 | The first half (all actions), finite, two components. It fixes the two end states and does not say that the projections are the given executions. |
| No counterpart | [LT89] Propositions 3 to 7 | External traces, fair executions and their pasting are missing. |
| No counterpart | [TR387] Lemma 18 | Extension to a fair run is missing. |
| `Eventually` | [L94] ◇ | It gives the step at which the formula holds; the paper's is ¬□¬. |
| `StateWeakFairness`, `StateStrongFairness` | [L94] WF, SF | Two free state predicates instead of steps of one action and its *Enabled*; an implication instead of a disjunction. |
| `wf_refutes_forever` | [L94] WF1 | It concludes that P does not hold for ever, not `P ⇝ Q`. |
| No counterpart | [L94] SF1 | Missing. |
| `cap_two_history_lemma` | [GL] Theorem 1 | Two fixed histories of a register. No nodes, messages, executions, fairness or availability. |

## Against the issues and their triage notes

- **#5 should cite [LT89].** It gives the "if and only if" on external traces to "Lynch and Tuttle 1987". The PODC paper of that year does not state it. The report [TR387] does, as Lemma 9, in a form that is false for infinitely many components. The sound statement is Proposition 7 of [LT89].
- **#5 and its notes are narrower than the theorem.** They cover finite traces of two components. The theorem covers finite, infinite and fair behaviors of a countable family.
- **The notes on #5 are right that disjoint outputs are not needed** for finite traces: the proof of Lemma 7 does not use them. Fair traces do need them.
- **#6 defines "enabled" and "taken" as Lynch and Tuttle do, not as Lamport does.** The notes say that "taken" differs from TLA for a step that changes nothing. "Enabled" differs in the same way.
- **`WeakFairNow` in the notes on #6 is Lamport's own.** The notes present it as a second notion beside "the ordinary definition". Apart from what counts as taken and enabled, it is his formula on p. 12, `□((◇ executed) ∨ (◇ impossible))`. The notes' `WeakFair` is the form he does not take as the definition.
- **The notes on #3 quote Theorem 1 correctly,** and their readings of "available", "atomic" and the two example protocols agree with the text.
- **#3 says "available on each side".** The paper's availability is not about sides: every request received by a non-failing node gets a response, in every fair execution.
- **The extension lemma in the notes on #3** is, without the clause on crossing messages, Lemma 18 of [TR387]. The notes are right that deciding what is enabled is the delicate step.
