# `antt-distributed`

Foundational mathematics of distributed systems in AnTT, built directly on AnTT's bundled `std`, `native` and `reals` libraries. The main library, `distributed`, has **zero axioms** (`"native-extensions": ["nat"]` only). It covers transition systems and simulations, I/O automata, channels, clocks and leases, consistent cuts, linearizability, the CAP theorem, axiomatic consistency, optimistic concurrency control, strong eventual consistency of replicated data types, join-semilattices, PCMs, network calculus, the asynchronous auction and weighted matching. A second library in the same package, `distributed_classical`, holds theorems that need excluded middle. It accepts that axiom and no other: see [The classical library](#the-classical-library).

Follows the library layout and conventions of AnTT's standard libraries (`antt/lib`, `antt/lib/reals`, `antt/lib/reals-classical`, `antt/lib/solver` in `anthropics/rattle`): one project file for each library (`antt-project.json` for `distributed`, [`distributed-classical/antt-project.json`](distributed-classical/antt-project.json) for `distributed_classical`), a master theorem index at [`src/Theorems.antt`](src/Theorems.antt), worked consumer examples in [`examples/`](https://github.com/zeroae/antt-distributed/blob/main/examples/src/Lib.antt), and machine-checked negative controls in [`negative-control/`](https://github.com/zeroae/antt-distributed/blob/main/negative-control/src/Lib.antt).

Read [`src/Theorems.antt`](src/Theorems.antt) first for the exact statement of every headline theorem of `distributed`. The classical library has [its own index](distributed-classical/src/Theorems.antt).

## Checking

```sh
./check.sh
```

Or run AnTT directly:

```sh
npx -y @zeroae/antt check --no-cache src
(cd distributed-classical && npx -y @zeroae/antt check --no-cache src)
(cd examples && npx -y @zeroae/antt check --no-cache src)
```

Every module in `src/` and `examples/src/` is admitted in full with zero holes, zero warnings, and zero axioms. Every module in `distributed-classical/src/` is admitted in full with zero holes and zero warnings, and that library rests on one axiom, excluded middle (`Prim.Axiom.lem`). `./check.sh` itself lists the axioms that each project has to rest on. One axiom more fails, and so does one fewer, whatever the project file accepts. Every module in `negative-control/src/False*.antt` must be refused with the error its first line names (`-- expect: reject [<Kind>] <declaration>`) and no other. A control shows that the checker refuses one wrong proof of a false claim; it does not show that the claim has no proof.

## Mounting from another AnTT project

### Via npm (`@zeroae/antt-distributed`)

Install alongside `@zeroae/antt` (declared as a `peerDependency` so both packages resolve cleanly in npm, yarn, bun, and pnpm with zero writes into `node_modules/`):

```sh
npm install --save-dev @zeroae/antt @zeroae/antt-distributed
```

**Direct `node_modules` mount (works today with `@zeroae/antt`):**

```json
{
  "name": "my_protocol",
  "mounts": {
    "std": "node_modules/@zeroae/antt/lib",
    "native": "node_modules/@zeroae/antt/lib/native",
    "distributed": "node_modules/@zeroae/antt-distributed"
  },
  "native-extensions": ["nat"]
}
```

**Portable `.antt/pkg/<name>` mount (proposed, not available yet):** see [`docs/npm-packaging.md`](https://github.com/zeroae/antt-distributed/blob/main/docs/npm-packaging.md) for what the `@zeroae/antt` launcher still lacks.

```json
{
  "name": "my_protocol",
  "mounts": {
    "std": ".antt/lib",
    "native": ".antt/lib/native",
    "distributed": ".antt/pkg/distributed"
  },
  "native-extensions": ["nat"]
}
```

See [`docs/npm-packaging.md`](https://github.com/zeroae/antt-distributed/blob/main/docs/npm-packaging.md) for the full `1 + 2` `.antt/pkg` specification, staging (`npm run build:npm`), and end-to-end verification (`npm run test:npm`).

### Local checkout mount

```json
{
  "name": "my_protocol",
  "mounts": {
    "std": ".antt/lib",
    "native": ".antt/lib/native",
    "distributed": "../antt-distributed"
  },
  "native-extensions": ["nat"]
}
```

Then import directly, e.g.:

```antt
from distributed.Algebra.Semilattice use JoinSemilattice, fold_join, fold_join_same_elements
from distributed.Consistency.Axiomatic use
    AbstractExec, StrictSerializable, ser_implies_si, strict_ser_implies_ser
from distributed.Transition.IOA use Compatible, IOA, compose, compose_invariant
```

To write real-valued weights and inequalities as in [the matching example](https://github.com/zeroae/antt-distributed/blob/main/examples/src/Matching.antt), mount `reals` beside `native` using `"reals": "node_modules/@zeroae/antt/lib/reals"` or `"reals": ".antt/lib/reals"`.

To move a project from 0.2, see [Upgrading from 0.2](#upgrading-from-02). To move one from 0.1, follow [Upgrading from 0.1](#upgrading-from-01) first, and then the 0.2 section.

## The classical library

`distributed_classical` holds the theorems that need excluded middle. It is the folder [`distributed-classical/`](distributed-classical/src/Lib.antt) of the same npm package, under the same version. It builds on `distributed` and accepts one axiom, `Prim.Axiom.lem`: every proposition is true or false. Nothing in `distributed` uses or assumes that axiom.

To use it, mount it beside `distributed`, and accept the axiom in your own project file:

```json
{
  "name": "my_protocol",
  "mounts": {
    "std": "node_modules/@zeroae/antt/lib",
    "native": "node_modules/@zeroae/antt/lib/native",
    "distributed": "node_modules/@zeroae/antt-distributed",
    "distributed_classical": "node_modules/@zeroae/antt-distributed/distributed-classical"
  },
  "native-extensions": ["nat"],
  "axioms": ["Prim.Axiom.lem"]
}
```

With the portable mount, its path is `.antt/pkg/distributed_classical`. From a local checkout, it is `../antt-distributed/distributed-classical`.

AnTT asks only the project that it checks which axioms it accepts, not the libraries that the project mounts. So it refuses a project that uses a classical theorem, with the error `AxiomNotAccepted`, until the file of that project has the line `"axioms"`. A project that uses only `distributed` needs no such line, also when it mounts both libraries.

The index [`distributed-classical/src/Theorems.antt`](distributed-classical/src/Theorems.antt) gives the exact statement of each theorem and the name of its proof:

- `unpaused_run` — Every run gives an unpaused run, with the same start and the same actions in order. An unpaused run has no pause before its last action, which is the form of run that the papers use. The new run is weakly fair, and strongly fair, to every set of transitions to which the old one is. What holds of each transition of the old run holds of each one of the new run. The proof is in `distributed_classical.UnpausedRun`.
- `weak_fair_implies_lamport_weak` — Weak fairness of a run to a set of transitions implies Lamport's formula 17: transitions of the set are taken again and again, or the set is again and again not enabled. The proof is in `distributed_classical.PrintedFairness`, like the next two.
- `strong_fair_implies_lamport_strong` — Strong fairness implies his formula 18: transitions of the set are taken again and again, or the set is not enabled from some position on.
- `weak_fair_implies_lynch_tuttle` — Weak fairness implies what a fair execution of Lynch and Tuttle owes a class: a finite run ends in a state where the class is not enabled, and an infinite one meets formula 17.
- `lamport_sf1` — Lamport's rule SF1 for strong fairness, with the premises and conclusion that he prints, his temporal formula `F` included. As in the main library, "or" is a choice, "eventually" gives the position, and "Enabled" gives the new state. The proof is in `distributed_classical.StrongFairness`.
- `strong_fair_extension` — Every finite execution extends to a run that is strongly fair to every one of a countable family of sets of transitions, so SF1 is about something. The one condition is that in each state each set names one of its allowed transitions or shows that it has none. The proof is in `distributed_classical.FairExtension`, like the next two.
- `choice_gives_lynch_tuttle_extension` — Lemma 18 of Lynch and Tuttle's 1987 report: every finite execution extends to a fair execution, as their 1989 paper defines it. The run begins with the given execution itself, with its actions and each of its states. Each action after it is in one of the countably many classes, and there is no pause before its end. No class has to say whether it is enabled. Dependent choice (`DependentChoice`) is an assumption of this theorem, not an axiom of the library: if a step leads on from every point of a set, then from every point a sequence of steps goes on for ever. The report does not say that it uses it. States, actions and transitions have to be sets, and the theorem says that such a run exists, without naming one.
- `choice_gives_fair_runs` — Dependent choice, again as an assumption, gives fair runs for all systems. The converse is in `distributed`: fair runs for all systems give excluded middle and dependent choice.
- `proposition1`, `proposition2`, `proposition4`, `proposition5` — Propositions 1, 2, 4 and 5 of Lynch and Tuttle (1989), on runs that never pause before their end. The projection of a run of a composition on a component (`projection`) leaves out the steps in which the component takes no part. It is an unpaused run of the component, finite when the run is, and it shows the component's share of what the run shows (Proposition 1). Given an unpaused run of each component, and a sequence whose share for each is what its run shows, there is an unpaused run of the composition that shows the sequence, and its projections are the runs given: the same states and the same actions at each position (`EqualRun`, Proposition 2). A run is fair exactly when its projections are (Proposition 4 and its converse), so fair runs give a fair run (Proposition 5). Fair is the paper's own definition, and the family is as in `proposition7`. Nothing else is assumed. The proofs are in `distributed_classical.Pasting`.
- `proposition7` — Proposition 7 of Lynch and Tuttle (1989) as they print it: a sequence of external actions is an external trace of a composition exactly when its share for each component is an external trace of that component, and the same holds for schedules, for fair external traces and for fair schedules. The runs have no pause before their end, and fair is the paper's own definition. The family is countable, given as an injection into the natural numbers, and meets the paper's three conditions, of which the third is that no action is in infinitely many components. Nothing else is assumed. The proof is in `distributed_classical.Pasting`, with the composition that the theorem is about (`composition`) and its fairness classes (`composition_classes`).
- `lem_gives_countable` — An injection of a family into the natural numbers gives a list of the family with a place for each member. Give it to a theorem of `distributed` that asks for `Countable`. The proof is in `distributed_classical.Pasting`.
- `lem_gives_lpo` — The limited principle of omniscience: every sequence of marks has a mark somewhere, or has none. Give it to a theorem of `distributed` that assumes the principle (`LPO`). The proof is in `distributed_classical.Omniscience`.
- `lem_gives_markov` — Markov's principle: a sequence of marks that is not without a mark has one somewhere. Give it to a theorem of `distributed` that assumes the principle (`Markov`). The proof is in `distributed_classical.Omniscience`.
- `lem_compares` — The elements of any set can be compared: excluded middle decides equality in every set. The proof is in `distributed_classical.Comparable`.
- `linearizable_iff_points` — Claim 1 of Sela, Herlihy & Petrank (2021) for any set of object names: a history is linearizable exactly when it has linearization points. The proof is in `distributed_classical.LinearizationPoints`. That module also has the two definitions in the claim, a linearizable history (`Linearizable`) and a history with its points (`Pointed`). They are those of `distributed`, but they take a proof that the names form a set where those take a comparison of the names. So here the definition of Herlihy and Wing, with condition L2 as corrected in 2021, has no condition on the names but that one.
- `locality_for_any_names` — Theorem 1 of Herlihy & Wing (1990) for any set of object names: a well-formed history is linearizable exactly when its part on each object is. The one hypothesis on the names is that they form a set. The proof is in `distributed_classical.LinearizationPoints`.
- `lem_gives_calm` — The CALM theorem for every query: a coordination-free transducer computes the query exactly when it is monotone, and so does an oblivious one. This is Corollary 13 of the arXiv version of Ameloot, Neven & Van den Bussche, but over the transducer networks of the journal version. The query may be undefined on some inputs. The data values form an infinite set, as in the paper, and nothing else is assumed. "Monotone" is the definition of `distributed`, since with the one that the arXiv version prints the theorem is false. The proof is in `distributed_classical.Calm`.
- `cap_corollary_1_1`, `cap_theorem_1` — Corollary 1.1 and Theorem 1 of Gilbert & Lynch (2002), the CAP theorem, over the runs of Lynch and Tuttle: they have no pause before their end, and fair is the definition that those authors print. No algorithm for a register is available in all fair runs and linearizable in the fair runs in which no message is lost, and so none is both in all fair runs. The register holds values of any set with two different ones, and the nodes are any countable set with at least two. Nothing else is assumed. The definitions are those of `distributed`, with its condition on the tasks of a node. The proofs are in `distributed_classical.Cap`.
- `hoepman_half` — For arbitrary positive real edge weights, every reliable run of Hoepman's protocol ends with an agreed matching worth at least half the optimum. `distributed_classical.Hoepman.ranked` uses excluded middle to compare the weights and breaks ties by endpoint IDs.

What this library still lacks is under [Not yet](#not-yet).

## Module inventory

The modules of `distributed` are organized into layers, in dependency order. A name says what is stated. Where a statement is only a part of a known result, [What the theorems say, and what they do not](#what-the-theorems-say-and-what-they-do-not) says what is missing.

Values and theorems have names in snake case. Apart from the modules, a capitalized name is always a type, a record, a proposition or a database schema. Schemas (`Both`, `System`, `Reads`, the fields `Msg` and `Mem`) are capitalized since they are used as types are. (A few relations are in snake case too: `le`, `vc_le`, `vc_lt`, `vc_incomparable`, and fields of some records.)

### `Theorems`

The index of the headline theorems of `distributed`. Each entry gives the exact statement and the name of its proof (mirroring `reals.Theorems` in `anthropics/rattle`). The classical library has [an index of its own](distributed-classical/src/Theorems.antt).

### Layer 1 — `Transition`: Operational Semantics, Composition & Refinement

- `Transition.LTS` — Labeled transition systems (`LTS`), finite executions (`Exec`), reachability (`Reachable`), prefix closure of finite traces (`Trace`, `trace_prefix_closed`), inductive invariants (`InductiveInvariant`, `invariant_sound`), relative induction (`invariant_strengthen`), and Abadi–Lamport history-variable augmentation (`history_lts`, `history_invariant`). After Keller (1976), Lynch (1996), and Abadi & Lamport (1991).
- `Transition.Reduction` — Lipton’s [Theorem 1 (1975, p. 719)](https://scispace.com/pdf/reduction-a-method-of-proving-properties-of-parallel-3xbpg9s91h.pdf#page=3). In a PV program, P on an integer semaphore moves right and V moves left (`lipton_theorem_1`). Only P and V can access the semaphores. A right mover can trade places with the next statement of another process after any executable prefix. A left mover can trade places with the preceding one. Both exchanges preserve every variable and each process’s control position, so the rest of the execution still fits. The mover laws apply to any `Program`. A statement is named by process and position, and its effect can choose the next position. Process names and semaphore names have decidable equality, as they do for the finite lists in the paper.
  - [D-reduction, (5) and Theorem 2 (p. 720)](https://scispace.com/pdf/reduction-a-method-of-proving-properties-of-parallel-3xbpg9s91h.pdf#page=4) apply to any `Program`. A `Block` selects a nonempty sequence in one process. In `reduce M B` the entry executes all of it without interleaving or contributes no step. For a `DReduction`, choose a pivot anywhere in the sequence. Earlier statements must move right and later ones left. The pivot has no mover requirement. Only the first statement may block, even when the pivot comes later.
  - A finite execution halts when no statement is enabled. For each valuation of all the variables, `lipton_final_values` proves it can occur at a halt in the original program if and only if it can occur at a halt in the reduced program. Taking existence of such a valuation gives `lipton_theorem_2`. Neither proof uses fairness.
- `Transition.Simulation` — Forward simulations against an observation of each system's actions (`ForwardSim`, `observe`): each step of the first system is matched by an execution of the second that shows exactly what the step shows, which is nothing or one observation. A simulation gives execution lifting (`forward_sim_exec`), inclusion of observable traces (`ObsTrace`, `forward_sim_trace`), and transfer of reachability and of invariants (`forward_sim_reachable`, `forward_sim_invariant`). Simulations have an identity and compose (`sim_id`, `sim_comp`). There are two special cases. In a refinement map (`RefinementMap`, `refinement_to_sim`) every action is observed and no two actions are merged. In a stutter refinement (`StutterRefinement`, `stutter_to_sim`, `stutter_invariant_transfer`) the type names the projection that erases actions. After Lynch & Vaandrager (1995) and Abadi & Lamport (1991).
- `Transition.IOA` — Input/output automata (`IOA`) with input-enabledness, and the composition (`compose`) of a countable family of them. The family has to be compatible (`Compatible`), by the paper's three conditions: no two components share an output, internal actions are private, and no action belongs to infinitely many components. The third is given as a number for each action, from which on no component has it. A finite family meets it whatever its automata are (`finite_family`), and two automata are a family over `Bool` (`bools`, `bools_end`). In a step, every component that has the action takes it, and the others keep their state. The signature is the paper's (`role_internal`, `role_output`, `role_input`): an action is internal to the composition exactly when it is internal to a component, an output exactly when it is an output of one, and an input exactly when it is an input of one and an output of none. The composition refines each component, where the actions that the component has are observed (`project_refinement`), so an invariant of any component holds in the composition (`compose_invariant`). After Lynch & Tuttle (1987, 1989).
- `Transition.Temporal` — Infinite behaviors (`Behavior`) and the operators `Always`, `Eventually`, `LeadsTo`, `InfinitelyOften` and `EventuallyAlways`; `Always` of a state predicate is the predicate at every step (`always_lift_iff`). Transitivity of leads-to (`leads_to_trans`) and Floyd / Manna–Pnueli well-founded progress (`leads_to_variant`). A run (`Run`) is an infinite sequence of states that starts in an initial state, where each step is an action or a pause that keeps the state, and it records which (`StepOrPause`). A run from any state is a `Fragment`. A finite run only pauses from some position on (`EndsAt`), an infinite one always acts again (`ActsForever`), and a finite execution gives a finite run (`exec_to_fragment`). Every beginning of a run is an `Exec` over the actions taken so far (`run_prefix`), and an inductive invariant holds at every position (`run_invariant`). A trace of a run (`RunTrace`) is the sequence (`Seq`) of what is observed of its actions. Two sequences are the same (`Same`) when they have the same finite beginnings (`items`), pauses left out, and a list is a trace of a run exactly when it is an `ObsTrace` (`finite_trace_iff`). Observing two sequences that are the same gives two that are the same (`same_observe`), and observing a list as a sequence is the same as `observe` (`of_list_observe`). A run is weakly or strongly fair (`WeakFair`, `StrongFair`) to a set of transitions of its system: old state, action, new state. "Enabled" (`Enabled`) and "taken" (`Takes`) are read off the set and the run, and a pause never counts as taken. Each triple of the set should be a transition of the system, which no definition checks: a triple that is none can enable the set, but no run can take it, so there may be no fair run at all, and then a theorem that assumes fairness is about nothing. Every triple is a step in `ByClass C`, and in `Changing f K` when every triple of `K` is one. Lynch and Tuttle's set is every step by a class of actions (`ByClass`), and Lamport's is the transitions that change a state function (`Changing`); they disagree on a step that changes nothing, and a comment there says how. Strong fairness implies weak fairness (`strong_fair_implies_weak`). For a run that ends, each says that no transition of the set is enabled in the last state (`weak_fair_finite_iff`, `strong_fair_finite_iff`). A run that is fair as the papers print it is fair here: Lamport's formulas 17 and 18 (`LamportWeakFair`, `LamportStrongFair`) imply weak and strong fairness (`lamport_weak_implies_weak_fair`, `lamport_strong_implies_strong_fair`), and Lynch and Tuttle's fair execution (`LynchTuttleFair`) implies weak fairness (`lynch_tuttle_implies_weak_fair`). After Lamport (1994), Manna & Pnueli (1995) and, for runs and fairness, Lynch & Tuttle (1989).
- `Transition.Progress` — Lamport's rules WF1 and SF1, which prove "`P` leads to `Q`" from fairness. WF1 has three premises about single steps, and asks for weak fairness. It is there on a run of a transition system (`weak_leads_to`), and with the premises and conclusion that Lamport prints (`lamport_wf1`), in his terms: `[N]_f` (`Square`), `⟨A⟩_f` (`Angle`) and `WF_f(A)` (`WF`). Neither has a premise that he does not. As in the rest of the library, "or" is a choice, "eventually" gives the position, and "Enabled" gives the new state, so a proof of a premise gives more than the paper asks; this holds for SF1 too. SF1 asks for strong fairness, and is for a set of transitions that is enabled again and again but not all the time. It has three forms. The first assumes nothing: its third premise gives, from each position with `P`, a later one where the set is enabled or `Q` holds (`strong_leads_to`). The other two are SF1 on a run (`markov_gives_strong_leads_to`) and SF1 as Lamport prints it, with `SF_f(A)` (`SF`) and his temporal formula `F` (`markov_gives_lamport_sf1`). Both are proved from Markov's principle (`Markov`): a sequence of marks that is not without a mark has one somewhere. They take that principle as an assumption, which the paper does not have. The limited principle of omniscience gives it (`lpo_gives_markov`), and the classical library has SF1 as printed without the principle (`lamport_sf1`). The walk along a run is there for further rules: from a position with `P`, each later position still has `P`, or `Q` was reached (`walk`). On a run that is weakly fair to a set, a predicate that implies that the set is enabled, and that no transition of the set keeps, cannot hold at every position (`weak_fair_refutes_forever`). After Lamport (1994), Fig. 5.
- `Transition.Unpaused` — From our runs, which may pause, to those of Lynch & Tuttle (1989), which never do. A sequence is unpaused (`Unpaused`) when only pauses follow a pause, so an unpaused run has no pause before its last action. Every run gives an unpaused run, with the same start and the same actions in order, and the new run is weakly fair, and strongly fair, to every set of transitions to which the old one is (`lpo_gives_unpaused_run`). What holds of each transition of the old run holds of each one of the new run. This is proved from the limited principle of omniscience (`LPO`): every sequence of marks has a mark somewhere, or has none. The theorem takes that principle as an assumption, which the paper does not have. The classical library proves the principle from excluded middle, and has the theorem with no assumption (`unpaused_run`). The module also has the next item of a sequence from a position on (`NextItem`): any item from there on gives one (`next_item`), at one position only (`next_item_unique`). A choice gives a mark (`mark`), and the mark gives back the side that was chosen (`marked`, `unmarked`), so a principle on marks can search a sequence of choices. Given what lies ahead of each position (`Ahead`), a run without its pauses needs no principle: the run itself (`unpaused`), the old position of each new one (`pos`), that no action is left out (`reached`), that what the old run takes again and again the new one does too (`unpaused_taken_often`), that the new run is finite when the old one is (`unpaused_ends`), and that the old run is weakly fair when the new one is (`paused_weak_fair`).
- `Transition.PrintedFairness` — From our fairness to the forms that the papers print, which first say which of two cases holds for the whole run. Weak fairness gives Lamport's formula 17 (`lpo_gives_lamport_weak_fair`), strong fairness gives his formula 18 (`lpo_gives_lamport_strong_fair`), and weak fairness gives Lynch and Tuttle's fair execution (`lpo_gives_lynch_tuttle_fair`). They are proved from the limited principle of omniscience, which each takes as an assumption, and so is the step they share: a sequence has items again and again, or only pauses from some position on (`again_or_never`). The classical library has the three with no assumption. The other direction needs none and is in `Transition.Temporal`. After Lamport (1994) and Lynch & Tuttle (1989).
- `Transition.FairExtension` — Every finite execution has a fair extension (`extends_fairly`): it goes on as a run that is weakly fair to every one of a countable family of sets of transitions, so a theorem about fair runs is about something. The run begins with the given execution itself: it takes the same actions and has the same state at each position, up to the last state of the execution, whose position the theorem gives (`Begins`). So what you know about that execution still holds. From there on, each of its transitions belongs to a set of the family and is one that you allow (`OnlyFrom`), for example none that is a new request. The same run takes again and again each set that is enabled again and again (`StrongIf`). The one condition is that in each state each set names one of its allowed transitions or shows that it has none (`Offers`). The papers do not state this condition; nothing else is assumed. The sets stand in a queue and are served in turn, and a round in which no set can move is a pause. "Countable" (`Countable`) is a list of the family, which may have gaps, with a place in it for each member. The place names the member (`name`, `name_inj`), so members can be compared (`same_member`), and the pairs (`pairs`) and the sums (`sums`) of two countable families are countable. Three parts are there for further theorems: the fair extension of a single state (`fair_from`), one transition put in front of a run (`front`), which then begins with the longer execution (`front_begins`), and a whole finite execution put in front of any run that starts in its last state (`exec_then`). Two theorems are proved from the limited principle of omniscience, which they take as an assumption. The extension is strongly fair to every set (`lpo_gives_strong_fair_extension`), since each set says in each state whether it is enabled (`lpo_gives_strong_fair`). And Lemma 18 of Lynch and Tuttle: every finite execution extends to a fair execution as they define it, with no pause before its end, whose added actions are all in the classes (`lpo_gives_lynch_tuttle_extension`). It has the condition that each class says in each state whether it is enabled, which the paper does not have. The classical library has the first without the principle (`strong_fair_extension`), and Lemma 18 without the condition, from dependent choice (`choice_gives_lynch_tuttle_extension`). After Lynch & Tuttle (1987), MIT/LCS/TR-387, Lemma 18; a fair execution is that of Lynch & Tuttle (1989).
- `Transition.Pasting` — The pasting theorem for input/output automata: Proposition 7 of Lynch and Tuttle (1989), for a countable compatible family. A sequence of external actions of the composition is an external trace of it (`ExternalTrace`, which the paper calls a behavior) exactly when its share for each component (`share`) is an external trace of that component (`external_traces_paste`). So components can be verified apart. The sequence may be finite or infinite, and the internal actions are hidden and interleaved by the proof. The same holds for schedules (`Schedule`, `schedules_paste`), which have the internal actions too, for fair external traces (`fair_external_traces_paste`) and for fair schedules (`fair_schedules_paste`). For finite external traces and finite schedules it is also there with `ObsTrace` (`finite_external_traces_paste`, `finite_schedules_paste`). Behind these is a theorem on runs (`runs_paste`, Propositions 2 and 5). Given are a run of each component and a sequence whose share for each is what its run shows. Then a run of the composition shows the sequence, and its projection on each component (`project`) is the run given, states included, up to pauses (`SameRun`), and fair to all that the given run is fair to. The fairness classes of an automaton, the paper's `part(A)`, are a record of their own (`FairnessClasses`), which only the theorems on fairness take. The classes of a composition are those of all its components (`compose_classes`). A run is fair (`FairRun`) when it is weakly fair to each class, and a run of a composition is fair exactly when each of its projections is (`fair_run_iff`). No axiom is needed, because a run may pause: the components and the trace take turns, and a turn in which nothing can happen is a pause. The propositions as the paper prints them, over runs that never pause, are in `Transition.PrintedPasting`. After Lynch & Tuttle (1989), Propositions 1 to 7.
- `Transition.PrintedPasting` — Propositions 1, 2, 4, 5 and 7 of Lynch and Tuttle as they print them. Proposition 7 has its four equations in one theorem (`lpo_gives_proposition7`). The runs have no pause before their end (`UnpausedTrace`), and a fair one is fair to each class by the paper's own definition (`UnpausedFairTrace`, with `LynchTuttleFair`). The family is compatible in the paper's words (`LynchTuttleCompatible`): the third condition is that no action is in infinitely many components, and you give no number. That gives the number that `Compatible` asks for (`lpo_gives_compatible`). The family still comes with its list (`Countable`). The other four are about the runs themselves. The paper's projection of a run on a component (`lpo_gives_projection`) leaves out the steps in which the component takes no part, and is an unpaused run of the component (`lpo_gives_proposition1`). Unpaused runs of the components paste into an unpaused run of the composition whose projections are the runs given (`lpo_gives_proposition2`), with the same state and the same action or pause at each position (`EqualRun`). A run is fair by the paper's definition (`LynchTuttleFairRun`) exactly when its projections are (`lpo_gives_proposition4`), and so fair runs paste into a fair run (`lpo_gives_proposition5`). Behind them is a fact that needs no principle: two unpaused runs that are the same up to pauses are the same at each position (`unpaused_same_run`). All five are proved from the limited principle of omniscience (`LPO`), which they take as an assumption and the paper does not have. The classical library has them without it (`proposition1` and so on). After Lynch & Tuttle (1989), pp. 228 to 233.
- `Transition.DependentChoice` — What fair runs for all systems take for granted. Fair runs for all systems (`FairRunsExist`) means that from each state of each system there is a run that is weakly fair to each of countably many sets of transitions. This gives excluded middle (`fair_runs_give_lem`) and dependent choice (`fair_runs_give_choice`). Lemma 18 is about classes of actions, not any sets of transitions, and what it needs is not proved here. Dependent choice (`DependentChoice`) says that if a step leads on from every point of a set, then from every point a sequence of steps goes on for ever. Both theorems are proved with no axiom. The classical library proves the converse (`choice_gives_fair_runs`).

### Layer 2 — `Network`: Channels, Algorithms, Failures & Ambiguous RPCs

- `Network.Channel` — List membership (`InList`), removal of one occurrence (`Remove`), and element inclusion (`ListSubset`, which does not count how often an element occurs). Four channel models with the actions send, deliver and drop: `fifo_channel`, `reorder_channel`, `lossy_channel`, and `async_channel` (loss, duplication and reordering, no forgery). Each step of the chain `fifo_channel → reorder_channel → lossy_channel → async_channel`, and the whole chain, is a forward simulation where both sides observe every action (`fifo_refines_reorder`, `reorder_refines_lossy`, `lossy_refines_async`, `fifo_refines_async`), so every trace of a channel is a trace of the next one. Given one message, the async channel does not refine the FIFO channel (`async_not_refines_fifo`). When only messages that satisfy a predicate may be sent (`valid_async_channel`), only such messages are ever in the channel (`async_no_forgery`). After Lynch (1996) Ch. 14 and Wilcox et al. (Verdi, PLDI 2015).
- `Network.Algorithm` — The asynchronous network, whose nodes all run one algorithm. An algorithm (`Algorithm`) gives the states, messages and tasks of a node, and what a node does on a request, on a message and in a step of one of its tasks, in which it may send messages and may respond. It refuses no request and no message. In the network (`network`) there is a queue of messages from each node to each node, so messages between two nodes arrive in the order in which they were sent, and losing the first message of a queue is a step of its own. A client waits for the response before it asks the same node again. The nodes are any countable set. A run is fair (`Fair`) when it is weakly fair to each task of each node and to each queue; losing a message counts as the queue's turn, and nothing is owed to requests. It is available (`Available`) when each request is later followed by a response of the same node. It loses nothing (`NothingLost`) when no step loses a message. Every finite run goes on as a fair run with no new request, in which from then on exactly the messages of the queues that you pick are lost (`goes_on_fairly`), so a theorem on fair runs is about something. For the runs of Lynch and Tuttle, with no pause before their end and fair by the definition that they print (`PrintedFair`), the same is proved from the limited principle of omniscience, which it takes as an assumption (`lpo_goes_on_printed_fairly`). One condition is ours: in each state each task names a step that it can take, or shows that it has none. Nodes, requests with responses, node states, messages, tasks and the relations of an algorithm may each be in a universe of their own. After Gilbert & Lynch (SIGACT News 2002), who name the model and do not define it. The queues, tasks and turns are from the slides of Lynch's course on her book, which was not read, and loss as a step is our addition.
- `Network.Delivery` — In a fair run of a network in which no message is lost, every message is delivered (`all_delivered`), however many others are before it in its queue.
- `Network.Crash` — A crash-stop wrapper (`crash_stop_lts`, `crashed_cannot_step`). Crash-recovery nodes with durable and volatile state, whose boot counter never decreases (`recovery_lts`, `boot_monotone`). Fenced storage over an adversarial asynchronous network (`fenced_lts`): the granted tokens are 1 up to the number issued (`Granted`), and only a granted token can enqueue a write, commit one or become the fence. The fence never decreases (`fence_monotone`). In every reachable state each write in flight carries a granted token, and so does the last write committed (`fenced_invariant`, `fenced_writes_granted`). Nothing is committed before the first grant (`nothing_committed_before_grant`). **Monotonic Fencing Exclusion Theorem** (`stale_token_excluded`): once the fence has reached a token, no write with a smaller token commits again. After Lynch (1996) and Kleppmann (2016).
- `Network.Rpc` — Request/response semantics that separate the effect on the server (`ServerEffect`: `committed`, `rejected`, `not_executed`) from what the client observes (`ClientObs`: `ack`, `nack`, `timeout`) across five outcomes (`RpcOutcome`). Proves `ack_certifies_commit`, `nack_certifies_unchanged`, `timeout_is_ambiguous`, and `no_client_commit_oracle`: the lost-reply ambiguity of Gray (1978).

### Layer 3 — `Time`: Logical Time, Physical Uncertainty & Leases

- `Time.HappensBefore` — Abstract event systems (`EventSystem`), happens-before (`HappensBefore`), and concurrency of two different events (`Concurrent`, `concurrent_sym`, `concurrent_irrefl`). **Lamport's Clock Theorem** (`lamport_clock_theorem`): the two local clock rules (`LocalClockRules`) imply the clock condition (`ClockCondition`), and under that condition happens-before is irreflexive and asymmetric (`hb_irreflexive`, `hb_asymmetric`). Lamport's tie-broken order (`LamportTotal`) is a strict order (`lamport_total_irrefl`, `lamport_total_trans`), and for a clock that satisfies the clock condition it extends happens-before (`lamport_total_extends_hb`). It relates any two distinct events (`lamport_total_is_total`), for a clock that satisfies the local rules, when any two distinct events of one process are locally ordered. After Lamport (1978).
- `Time.Computation` — The events of a message-passing system (`Computation`): each process has a finite or infinite sequence of events, and an event that receives a message names the event that sent it. One event may both receive and send, and may send any number of messages. There may be any number of processes. A computation gives an `EventSystem` (`causal`), so happens-before and Lamport's theorem apply to it. `Independent` is Mattern's relation, neither event before the other, which holds between an event and itself. The theorems on clocks ask that no event happens before itself (`Acyclic`) and that each event has a finite causal past (`FinitePast`). With `n` processes (`Processes`) the second follows from the first (`processes_finite_past`). After Mattern (1989).
- `Time.VectorClock` — Vector clocks (`VC`, which is `ℕ → ℕ`), `vc_tick`, `vc_join`, the order entry by entry (`vc_le`) and the strict one, `u ≤ v` and `u ≠ v` (`vc_lt`), the join-semilattice laws (`vc_join_lub`, `vc_join_comm`, `vc_join_assoc`, `vc_join_idem`), and strict advance on a local tick and on the receipt of a message (`vc_tick_lt`, `vc_receive_dom_local`, `vc_receive_dom_msg`). Mattern's rule for the clocks of a computation (`AdvanceRule`): an event joins the clock of the event before it in its process with the clock of its sender, and advances its own entry by a whole number, which the theorems take above zero. With `vc_tick` that number is 1 (`tick_rule_iff`). The clock of each event is computed (`advance_clock`), and it is the only one that follows the rule (`advance_rule_iff_clock`). Advancing first and merging afterwards gives the same clocks (`advance_first_iff`). **Theorem 10**: an event happens before another exactly when its clock is smaller, and two events are independent exactly when neither clock is smaller (`mattern_theorem_10`). **Theorem 11**: for two different events, one entry is enough (`mattern_theorem_11`). Both are for any number of processes, and also in the paper's own terms, with `n` of them (`mattern_theorem_10_n_processes`, `mattern_theorem_11_n_processes`). The strictly smaller entry of two clocks is that of the later event's process (`clock_lt_entry`). After Mattern (1989).
- `Time.FromRun` — From a run, finite or infinite, to a computation (`from_run`). It takes what each position of the run is (`Numbered`): an event of a process or none, and for a receive the earlier position that sent it. A pause is no event, and there may be any number of processes. The order of the run is kept within each process only (`run_process_order`), each receive has its send (`run_sender`), and an event that receives nothing has no sender (`run_no_sender`). The place of an event in its process is the number of events of the process before it (`count`, with the equations `count_zero`, `count_own` and `count_other`). No event of such a computation happens before itself, and each has a finite causal past (`from_run_acyclic`, `from_run_finite_past`), so Theorems 10 and 11 apply. Happens-before implies the order of the run (`before_run_order`), and the converse fails. **Clocks on `async_channel`** (`channel_run_clocks`): in every run, given the sender and receiver of each message, one event happens before another exactly when its clock is smaller. The events are the sends and deliveries. A lost message is no event, and one that is delivered twice gives two. Every delivery has an earlier send of the same message as its sender (`delivery_sender`), and a send has none (`send_no_sender`). If the message was sent more than once, the definition (`origin`) takes the send that put it at the place in the pool that the step names; no theorem states that. After Mattern (1989).
- `Time.BoundedClock` — Closed physical intervals (`Interval`), the order of instants in two disjoint intervals, which is the clock step of TrueTime's external consistency (`truetime_order_sound`), drift-bounded local calibrations (`Calibration`, `radius`, `lower`, `upper`, `ValidSample`, `sample_interval`, `sample_sound`), two-sample commit certification (`certify_commit`, `certify_window`, `certified_interval`), and the **commit-interval width bound** `upper₂ - lower₁ ≤ (t_obs - t_sub) + 2 r₁ + 2 r₂` (`certified_width_bound`). The bound is tight: an example meets it with equality (`certified_width_bound_attained`). After Marzullo & Owicki (1983), Corbett et al. (Spanner TrueTime, OSDI 2012), and Kaynar et al. (Timed I/O Automata).
- `Time.Lease` — Leases that are never empty (`Lease`, with `start < expiry`) and guards that check both ends of a lease against a bounded clock (`LeaseGuard`). A guard that passes on a valid sample means that the lease is valid at that instant (`lease_guard_sound`, `LeaseValidAt`). **Lease mutual exclusion** (`lease_mutual_exclusion`): when the intervals of two leases do not overlap, both guards cannot pass on samples valid at one instant. Also a model of TTL with delayed deletion (`TtlStep`, `ttl_safe_before_expiry`, `ttl_ambiguous_after_expiry`, `bounded_idempotency_protected`). After Gray & Cheriton (1989).

### Layer 4 — `Consistency`: Histories, Linearizability, Isolation, Optimistic Validation & Replicas

- `Consistency.History` — Sequential specifications of objects (`SeqSpec`) and their executions (`SeqExec`), which are prefix-closed (`seq_exec_prefix`). After Herlihy & Wing (1990).
- `Consistency.Linearizability` — Histories and two consistency conditions on them, as Herlihy and Wing define them. A history (`History`) is a finite list of invocations and responses (`Event`), each by one process on one object. An invocation that no matching response follows is pending. The parts of a history on one process (`at`) and on one object (`on`) are histories too, and a history is well formed (`WellFormed`) when its part on each process is sequential (`Sequential`), so a process with a pending invocation invokes nothing after it. An operation is an invocation with its response, and is named by its process and its number in that process. One comes before another (`Before`) when its response precedes the other's invocation. A history is sequentially consistent (`SeqConsistent`) when responses can be added at its end so that the result is well formed and, without the invocations that are still pending (`complete`), equivalent to a legal sequential history: one where the operations on each object are an execution of its specification (`Legal`). So each pending invocation may be answered or left out. That is condition L1 of the paper. For sequential consistency the rule on pending invocations is ours, since the paper is silent on it. A history is linearizable (`Linearizable`) when the sequential history also keeps the order of the operations, which is condition L2, in the form corrected in 2021: as printed in 1990, it lets a read return a value whose write was not yet invoked. Every linearizable history is sequentially consistent (`linearizable_implies_sc`). With nothing pending, both conditions are the paper's sentences on the history itself, with no added responses: it is equivalent to a legal sequential history (`sc_with_nothing_pending`), which for linearizability also keeps its order (`linearizable_with_nothing_pending`). A linearizable run (`RunLinearizable`) is a finite or infinite sequence of events and pauses in which each finite beginning, with the pauses left out, is a linearizable history. The sequence can be what any system's run shows of its actions (`observe_seq` of `Transition.Temporal`). In the paper the specification of an object is a prefix-closed set of sequential histories on it, and such a history may end in a pending invocation (`SpecSet`). Each such set is given by a `PendingSpec`: a `SeqSpec`, and for each of its states the invocations that may be left pending there. The members of the set are exactly its histories (`HistoryOf`), those that end in a pending invocation included (`prefix_closed_histories_are_spec`), and the histories of each `PendingSpec` are such a set (`histories_of_spec_are_prefix_closed`). `SpecSet` also asks that the set holds the empty history. The paper does not say so, but that leaves out only the set with no history at all, for which no history would be legal. The `SeqSpec` alone gives the members with nothing pending (`history_is_execution`), and linearizability needs no more: a history is linearizable with the paper's sets (`LinearizableBySets`) exactly when it is `Linearizable` with the `SeqSpec` of each (`linearizable_by_sets`). For sets of lists of operations there is `prefix_closed_set_is_spec`. A specification is given the process and the operation, and `any_process` turns one that ignores the process into one of these. The definitions ask that object names can be compared, which the paper does not: see [What the theorems say, and what they do not](#what-the-theorems-say-and-what-they-do-not). After Herlihy & Wing (1990) and Sela, Herlihy & Petrank (2021).
- `Consistency.HistoryParts` — Lemmas for proofs about histories: which events the parts of a history hold (`in_keep_if`, `in_of_at`, `at_of_in`, `in_of_complete`, `res_in_complete`), how often a process was called and returned (`returned_of_res`, `res_of_returned`, `not_called`, `returned_before_call`), that the part on a process and `complete` keep the number of responses (`returned_at`, `returned_complete`), and where the operations of the sequential history come from: each was invoked in the history (`invoked_in`), each response of the history is the response of one (`responded_in`), and each process has as many of them as it has responses in the history with the added ones (`returned_in_order`), and no more than it has invocations in the history (`order_was_called`).
- `Consistency.LinearizationPoints` — A second way to prove that a history is linearizable: give one linearization point for each operation. A point is a step of its own (`Step`), written into the history between two events, so it needs no number. A history with its points (`Pointed`) has the events of the history in their order (`acts`). Each operation has one point, between its invocation and its response, and a pending invocation has one after it, or none (`Turns`). So a write that never returned can take effect. The operations in the order of their points (`points`) are legal. **Claim 1** of the 2021 paper (`linearizable_iff_points`): a history is linearizable exactly when it has linearization points. The classical library has the claim for any set of object names. After Sela, Herlihy & Petrank (2021).
- `Consistency.Locality` — Linearizability is local. **Theorem 1** of Herlihy and Wing (`locality`): a well-formed history is linearizable exactly when, for each object, its part on that object is. So objects can be verified one at a time, each against its own specification. The history may have pending invocations, and there may be any number of objects. The theorem rests on condition L2 as corrected in 2021, and with L2 as printed in 1990 it is false. The classical library has it for any set of object names. Two more theorems are ours and not the paper's. Every beginning of a linearizable history is linearizable (`linearizable_prefix`). A finite or infinite run whose every beginning is well formed is a linearizable run exactly when its part on each object is (`run_locality`), and in that part the events on other objects are pauses (`event_on`). After Herlihy & Wing (1990) and Sela, Herlihy & Petrank (2021).
- `Consistency.Axiomatic` — Abstract executions (`AbstractExec` with `so`, `vis`, `ar`, `rt`, `conflict`) and a machine-checked hierarchy of implications between constraints on those relations:
  `StrictSerializable ⇒ Serializable ⇒ SnapshotIsolation ⇒ Causal` (`strict_ser_implies_ser`, `ser_implies_si`, `si_implies_causal`), and from `Causal` each of `ReadYourWrites`, `MonotonicReads` and `VisWithinAr`, which says that visibility lies within arbitration (`causal_implies_ryw`, `causal_implies_mr`, `causal_implies_vis_within_ar`).
  After Burckhardt (2014) and Cerone, Bernardi & Gotsman (CONCUR 2015).
- `Consistency.Optimistic` — **Serial equivalence** under [Kung and Robinson (1981), §3, equation (1) and §3.1](https://people.csail.mit.edu/tdanford/6830papers/kung-optimistic-methods.pdf#page=6). For a finite `Exec` of `optimistic`, `serial_equivalence` proves that the final shared database equals `replay` from the same initial database. Replay applies each successful transaction’s `run` once to the current serial database.
  `Id` names exactly the finitely many attempts in this trace. Give each retry a fresh ID. Attempt and object names need decidable equality. Steps start at zero and phase endpoints are inclusive. Every attempt finishes reading and reaches a validation decision (`Completed`). This excludes mid-read aborts.
  A shared `read` must name an object in the read set. The staged objects form the write set. After `stage`, the attempt reads its private value with `read_copy`. For every attempt, even one that fails validation, `ConsistentEffects` requires that on **any** database agreeing with its shared reads, `run` gives the staged values on the write set and leaves other objects unchanged.
  Only successful attempts can `publish`, one object at a time. Each must publish every staged object and finish its write phase. A read-only success still needs a write phase, which can be a final `idle`.
  `Completed` checks that the supplied list contains exactly the successes. `Ordered` requires a `ValidInOrder` witness for each pair in the list, with strictly increasing integer transaction numbers and any one of these cases.
  1. The earlier write phase finishes before the later read phase starts.
  2. The earlier write phase finishes before the later write phase starts, and the earlier write set is disjoint from the later read set.
  3. The earlier read phase finishes first, and the earlier write set is disjoint from both later sets. The later attempt can finish writing first.
- `Consistency.Store` — Versioned key-value histories (`StoreHistory`) and what a read may return: `StrongRead`, `StaleRead` (any version up to the return, with no bound on the staleness), `SnapshotPairRead`, `BatchPairRead`, `LaggingRead`. Inclusions (`strong_implies_stale`, `snapshot_implies_batch`, `stale_implies_lagging`), freshness (`strong_read_observes_committed`), and separation witnesses (`batch_read_fractured_witness`, `lagging_absence_does_not_exclude`).
- `Consistency.Replicas` — Strong eventual consistency of the replicas of a state-based object. An object (`Object`) has states, a start state, reads with their answers, updates and a merge. An update is given the process that makes it, which the paper's is not, and an object may ignore it. Two states are equivalent (`Equivalent`) when every read gives the same answer on both. The monotonic semilattice property (`MonotonicSemilattice`) asks for an order in which a merge is the least upper bound and no update goes down. It asks for no least state, and two states that are each at most the other need only be equivalent. One transition system (`replica_lts`) has a replica at each process and every state that was sent. A process reads, updates, sends its state, merges a state that was sent, crashes, or recovers with its memory intact. A sent state may arrive many times, in any order, or never. Beside each state stands its causal history, the updates that it rests on, and no step depends on it. An update is one event, named by its process and its number there (`Update`), and is delivered at a replica when it is in the causal history there (`Delivered`). **Theorem 1** of the paper (`delivery_gives_strong_eventual_consistency`): every run with eventual delivery (`EventualDelivery`), finite or infinite, of an object with the monotonic semilattice property is strongly eventually consistent (`StrongEventualConsistency`). Termination is proved, not assumed. A replica is correct (`Correct`) when it is not crashed for ever, where the paper prints "non-crashed". Strong convergence holds of every run, for crashed replicas too (`strong_convergence`): replicas with the same updates give the same answer to every read. A replica that has all the updates that another one had, at any two moments, has a state at least as large (`more_updates_more_state`), and an update that is delivered at a replica stays delivered there (`delivered_stays_delivered`). Channels that work as section 2.1 of the paper says (`FairChannels`) give eventual delivery (`fair_channels_give_eventual_delivery`), so Theorem 1 then holds with nothing assumed about delivery (`fair_channels_give_strong_eventual_consistency`). In their exact form: for two different correct replicas, from every position on, the second later merges a state that the first has at that position or later. Two theorems are about a predicate that stays true as the state grows (`MonotoneAnswer`), such as "the count is at least 10". When it holds at one replica, it holds at every replica that has at least the same updates, at any two moments (`monotone_answer_holds`). With eventual delivery, when it holds at one correct replica, it holds at every correct replica from some later position on, and stays true there (`monotone_answer_spreads`). These two are not in the paper, and they are not the CALM theorem, which is about queries on a transducer network (`Impossibility.Calm`). After Shapiro, Preguiça, Baquero & Zawirski (SSS 2011).
- `Consistency.BoundedCounter` — The bounded counter of [Balegas et al. (SRDS 2015, Figure 1)](https://asc.di.fct.unl.pt/~nmp/pubs/srds-2015.pdf#page=3). Give `bounded_counter P K` a finite population (each process listed once) and an integer bound. The counter starts at `K` with zero rights. Each replica refuses a decrement or transfer that exceeds its rights, leaving the payload unchanged. Figure 1 omits an explicit check that sender and recipient differ. We refuse self-transfers because increasing the diagonal would create rights and raise the counter value. A merge takes the maximum of each entry. The componentwise order gives the monotonic semilattice property (`counter_semilattice`). In every run, replicas with the same causal history agree on `value` and on `rights i` for the same `i` (`counter_strong_convergence`). Eventual delivery (`counter_strong_eventual_consistency`) or fair channels (`counter_with_fair_channels`) give strong eventual consistency.
  The [local and global lower bounds (§II)](https://asc.di.fct.unl.pt/~nmp/pubs/srds-2015.pdf#page=2) hold at every position without fairness or delivery. Each writer knows its own row and consumption, and no replica or sent state is ahead of it (`writer_latest`). Missing incoming transfers can only lower the writer’s estimate of its rights (`conservative_rights`).
  At position `n`, `origins P K r n` lists each writer’s updates with the decision made at the originating step. The portion delivered at replica `p` (`delivered_events P K r n p`) contains exactly the events in its causal history (`delivered_exact`). Method numbers distinguish identical requests, and repeated deliveries count once (`counted_once`). For the delivered events (`local_safety`) and for all updates, even those of crashed writers (`global_safety`), the amount successfully decremented is at most the amount incremented. The local read and global value therefore both stay at or above `K`.
- `Consistency.NetworkHistory` — What the clients of a network see (`seen`): requests as invocations and responses as responses, where the place of a node in the list of nodes names its process. A run of the network is linearizable (`LinearizableRun`) when that history is, in each finite beginning of the run, for the sequential specification that you give. Gilbert & Lynch (2002) call it atomic.
- `Consistency.ReplicaRounds` — Every finite execution of the replicas of `Consistency.Replicas` goes on as a strongly eventually consistent run, whoever has crashed (`every_finite_run_goes_on`). So no history makes convergence impossible. The run begins with the given execution itself (`Begins` of `Transition.FairExtension`), and the theorem gives the position of its last state. It asks for an object with the monotonic semilattice property, a list of all processes, and at least one process. The paper's set of processes {p₀, …, pₙ₋₁} meets the last two. From there on the pairs of processes take turns: one sends its state and the other merges it. The paper does not state this theorem.

### Layer 5 — `Algebra`: Semilattices, Cuts, Ownership, Load Balancing, Deduplication & Rate

- `Algebra.Semilattice` — Bounded join-semilattices (`JoinSemilattice`), the induced partial order (`le`), and the join of a list (`fold_join`), which is the least upper bound of its elements (`fold_join_mem`, `fold_join_lub`). Two lists with the same elements, in any order and with any duplication, have the same join (`fold_join_same_elements`): a fact about folds. A monotone predicate (`MonotonePred`) that holds of the join of some updates holds of the join of any list with at least the same elements (`monotone_pred_holds_of_larger_fold`), and a predicate with a conflict witness (`NonMonotoneConflict`) is not monotone (`conflict_refutes_monotonicity`). Replicas and their convergence are in `Consistency.Replicas`, whose order asks for less than a `JoinSemilattice` does. A lattice (`MeetLattice`) is a `JoinSemilattice` with a meet, the greatest lower bound in the same order `le`. It need not have a greatest element. Two lattices are isomorphic (`MeetLatticeIso`) when a one-to-one map from one onto the other keeps the least element, the join and the meet. One that keeps the order both ways does (`iso_of_order`).
- `Algebra.Cut` — The cuts of a computation (`Cut`): finite sets of events that have, with each event, all earlier ones of its process. A consistent cut (`ConsistentCut`) has, with each event, everything that happened before it. Either may have no event of some process, so no initial event is assumed. Two cuts with the same events are equal (`closed_set_path`). **Theorems 1 and 2**: the cuts form a lattice with union and intersection (`cut_lattice`, `mattern_theorem_1`), and so do the consistent cuts, with the same operations (`consistent_cut_lattice`, `mattern_theorem_2`). The order of both is inclusion (`closed_set_le_iff`). The time of a cut (`time`) is the least upper bound of the clocks of its events (`time_is_sup`), and zero if it has none (`time_empty`). **Definition 5**: with `n` processes it is the bound of the clocks of the last events of the processes (`mattern_definition_5`). **Theorem 6**: a cut is consistent exactly when each entry of its time is the own entry of the last event of that process in the cut, or zero if there is none (`mattern_theorem_6`). It is for any number of processes, and also in the paper's own terms, with `n` of them (`mattern_theorem_6_n_processes`). **Theorem 7**: the vectors form a lattice with the larger and the smaller of each entry (`vector_lattice`, `mattern_theorem_7`). The paper does not define a "possible" time vector. Here (`Possible`) each entry is a value that the process's own clock shows at some moment, or zero, no message is received before it is sent, and only finitely many entries are above zero, which with `n` processes follows from the rest (`possible_n_processes`). The definition does not mention cuts. **Theorem 8**: the possible vectors form a lattice with the same operations (`possible_lattice`, `mattern_theorem_8`). The order of both is entry by entry (`vector_le_iff`, `possible_le_iff`). A vector is possible exactly when it is the time of a consistent cut (`possible_iff_time`). **Theorem 9**, the paper's main theorem: the lattice of consistent cuts is isomorphic to that of possible time vectors, by the map from a cut to its time (`mattern_theorem_9`). It holds for any number of processes, any whole increments above zero, and finite and infinite computations, and is also stated in the paper's own terms (`mattern_theorem_9_n_processes`). After Mattern (1989).
- `Algebra.PCM` — Partial commutative monoids (`PCM`), compatibility (`Compat`), frame-preserving updates (`FramePreserving`), exclusive ownership (`excl_pcm`, `excl_no_double_ownership`, `excl_update_fpu`), and escrow / bounded-counter conservation laws (`EscrowState`, `Conserved`, `escrow_local_spend_conserved`, `escrow_settle_conserved`). After Calcagno, O'Hearn & Yang (LICS 2007), O'Neil (1986), and Balegas et al. (EuroSys 2015).
- `Algebra.LoadBalancing` — On a finite undirected graph, `dec_eligible` checks whether neighbors can transfer a positive integer `k` from `u` to `v`. The sender needs at least `2k` more units than the recipient. Only those two loads change (`transfer_loads`), and the total stays fixed (`transfer_conserves`). The sum of squares falls by exactly `2k(x(u) − x(v) − k)`, at least `2k²` (`transfer_drop`). The sum of squared deviations from the mean falls by the same amount, even when the mean is fractional (`centered_identity`, `transfer_centered_drop`). After [Dinitz, Dolev & Kumar, Lemma 1](https://arxiv.org/pdf/2010.02486#page=9) for [discrete loads](https://arxiv.org/pdf/2010.02486#page=12).
  For [Feuilloley, Hirvonen & Suomela’s sequential algorithm (§§1.1–1.2)](https://arxiv.org/pdf/1502.04511#page=2), `find_move` finds a neighbor at least two units lower or certifies that no such pair remains. `balance` returns a terminal execution. Whichever eligible edge you choose, each unit move lowers the sum of squares by at least two (`unit_drop`), so even a run with pauses cannot make infinitely many moves (`no_infinite_moves`). At every prefix, loads stay in the input range `[0,L]` (`loads_bounded`) and equal their initial values plus signed net inflow along edges (`flow_step`, `flow_accounts`, `flow_on_edges`). When no move remains, adjacent loads differ by at most one (`terminal_balance`). Under the [topmost-token rule (§1.3)](https://arxiv.org/pdf/1502.04511#page=3), each token loses height whenever it moves (`top_falls`) and moves at most `L` times (`token_bound`).
- `Algebra.Idempotency` — Idempotent operations (`IsIdempotent`, `idempotent_iterate`) and a deduplication wrapper in the style of Verdi (`dedup_lts`, `dedup_seen_monotone`, `dedup_replay_noop`). **At-Most-Once Execution Theorem** (`dedup_at_most_once`): in any execution each request identifier takes effect at most once. `count_effects` counts the effects, and a user module can unfold it to compute the count of a concrete execution. After Wilcox et al. (Verdi, PLDI 2015).
- `Algebra.NetworkCalculus` — Discrete deterministic network calculus: cumulative flows (`Flow`), arrival curves (`HasArrivalCurve`), min-plus service curves (`HasServiceCurve`), **Backlog Bound Theorem** (`backlog_bound`), and the **Rate-Latency Token-Bucket Backlog Formula** `A(t) - D(t) ≤ b + r * T` (`rate_latency_backlog`). A discrete token bucket (`bucket_step`) spends a cost that the refilled tokens cover (`bucket_step_covered`) and refuses one that they do not (`bucket_step_refused`); every step preserves its invariant (`BucketInv`, `bucket_step_preserves`). After Le Boudec & Thiran (2001).
  - **Virtual delay** ([Le Boudec & Thiran, Theorem 1.4.2](https://leboudec.github.io/netcal/latex/netCalBook.pdf#page=41)). For nondecreasing arrival and service curves, any whole-slot bound `HorizontalDeviation α β d` gives `A(t) ≤ D(t + d)` (`delay_bound`), equivalently `A(u - d) ≤ D(u)` for `u ≥ d` (`delay_bound_at_output`). These bounds concern cumulative counts in a lossless system and require no FIFO assumption.
  - **Tandem service** ([Le Boudec & Thiran, Theorem 1.4.6](https://leboudec.github.io/netcal/latex/netCalBook.pdf#page=46)). When the output of one system feeds the next, `service_curve_concatenation` combines their service guarantees without an arrival constraint. The min-plus `convolution` takes the minimum over every split of a whole number of slots, including both endpoints. For rate-latency servers, `rate_latency_convolution` gives the smaller rate and the sum of the latencies.
  - **Pay Bursts Only Once** ([Le Boudec & Thiran, §1.4.3](https://leboudec.github.io/netcal/latex/netCalBook.pdf#page=47)). When the input rate satisfies `r < R₁` and `r < R₂`, `tandem_delay_bound` bounds virtual delay by `T + ⌈b/R⌉` whole slots. This rounds up the book’s `T + b/R` with `T = T₁ + T₂` and `R = min(R₁, R₂)`. The burst allowance `burst_slots b R` is the least `q` with `b ≤ R * q`, though a smaller total shift can suffice. The [book’s curve](https://leboudec.github.io/netcal/latex/netCalBook.pdf#page=124) (`gamma_curve`) starts at zero. It constrains exactly the same arrivals as `token_bucket_curve` (`token_bucket_iff_gamma`) because zero-length intervals carry no arrivals. Their horizontal deviations can differ.

### Layer 6 — `Impossibility`: Impossibility & Separation Results

- `Impossibility.OneSide` — The step of the CAP proof that Gilbert and Lynch call indistinguishable. The nodes stand on two sides, and the messages that cross are lost (`cut_off`). Then one side can take its part of a run (`part`) again in any network that looks the same to it (`replay`), whatever the other side is and did. With it, what clients see of that part, and how a stretch of a run becomes a finite execution (`stretch`).
- `Impossibility.Cap` — The **CAP** theorem, and the register that it is about. **Theorem 1** (`cap_theorem_1`): no algorithm for a register is both available and linearizable in all fair runs, those in which messages are lost included. **Corollary 1.1** (`cap_corollary_1_1`): none is available in all fair runs and linearizable in those in which no message is lost. Both are for any algorithm of `Network.Algorithm`, any countable set of nodes with at least two, and a register over any set with two different values. That last condition is needed: with a single value the theorem fails (`Impossibility.SingleValue`). Under them is a finite theorem with no fairness in it, for any split of the nodes in two sides (`cap_finite`): if each side answers while it is cut off from the other, the executions that lose no message are not all linearizable. As in the paper, no partition is in the two statements: the proof picks two sides and loses the messages that cross. The corollary comes first here, and the theorem follows from it. The same two over the runs of Lynch and Tuttle are proved from the limited principle of omniscience, which they take as an assumption (`lpo_gives_cap_corollary_1_1`, `lpo_gives_cap_theorem_1`); the classical library has them without it. The module also has the sequential specification of a read/write register (`atomic_reg_spec`), which holds values of any set and has any initial value, and what a linearizable history of registers says of its reads. A value that was read is the initial one, or some process asked to write it on that register, even if the write never returned (`linearizable_read_returns_initial_or_written`; sequential consistency is enough, `sc_read_returns_initial_or_written`). Every read of a register that nobody asks to write returns the initial value (`read_alone`). A read that is invoked after another process's write returned, with no other invocation, returns what was written (`read_after_write`). After Gilbert & Lynch (SIGACT News 2002).
- `Impossibility.SingleValue` — Why the CAP theorem asks for two different values. If every value of a register is equal to the initial one, some algorithm is available in every fair run and linearizable in every run, whatever the network loses, for any countable set of nodes (`single_value_available_and_linearizable`). It is available in the runs that are fair as Lynch and Tuttle print it too. Each node answers each request by itself, a read with the initial value (`eager`), and sends no message, so there is none to lose. For any set of values this algorithm is available (`eager_available`), and only linearizability needs the single value (`eager_linearizable`). Gilbert and Lynch name the algorithm (section 3.2.3); that a register with a single value escapes their theorem is not in the paper.
- `Impossibility.Ambiguity` — A lagging read that returns `none` does not certify that the store holds nothing for the key (`lagging_read_cannot_certify_absence`).
- `Impossibility.FiniteSet` — Finite sets as lists. Two lists stand for one set when they have the same elements (`SameElements`). Facts about the elements of a union, an image and a difference, and the list of all subsets, for the modules below.
- `Impossibility.Query` — Relational databases and queries: schemas (`Schema`), facts (`Fact`) and finite instances (`Instance`), which are lists of facts. A query (`Query`) says on which instances it is defined, gives the same answer on two lists with the same facts, and treats all data values alike: on a permuted instance it is defined and has the permuted answer. It is monotone (`Monotone`) when its answer only grows as its input grows, between any two inputs on which it is defined. A union of conjunctive queries (`UCQ`) is a list of rules, and `Expresses` says that it expresses a query. A query language (`Language`) is a class of queries that contains each query that such a union expresses, and in which a query may read its relations under other names inside a larger schema (`Renaming`). The paper needs the second condition and does not state it: the output query of its flooding transducer reads the input relations in the memory. After Ameloot, Neven & Van den Bussche (J. ACM 2013), as are the modules below.
- `Impossibility.TransducerRun` — The steps of a transducer network (`transducer_lts`). A node takes any part of its buffer in a step, so messages arrive in any order, and none is lost. A run is fair (`Fair`) when every node acts again and again, and a fact that is in a node's buffer again and again is delivered there again and again. Every finite execution goes on as a fair run, given a list of the nodes (`fair_extension`).
- `Impossibility.TransducerNetwork` — Transducers (`Transducer`): four queries, defined everywhere, that say what a node outputs, stores, forgets and sends. A transducer is of a query language (`Uses`) when its four queries are in it. Networks (`Network`): finite connected graphs with at least one node, in which no node is linked to itself. All nodes run the same transducer. A spread (`Spread`) says which facts of the input each node starts with, and a fact may be at several nodes. The output of a run is what all nodes together have output once nothing changes any more (`Outputs`). A transducer computes a query (`DistributedlyComputes`) when on every transducer network, every spread and every fair run the output is the query's answer. It is coordination-free (`CoordinationFree`) when on every transducer network and every input some spread and some fair run reach the final output before any message is read, and oblivious (`Oblivious`) when it reads neither the name of its own node nor the names of the others. Every finite execution of a transducer network goes on as a fair run (`every_finite_execution_goes_on`).
- `Impossibility.Heartbeats` — What a node outputs before it gets any message. It depends only on the node's input and the names it can read (`beats_of_run`), and on a transducer network with a second node all of it is in the answer on every larger input (`heartbeats_sound`). An oblivious node cannot tell by heartbeats which transducer network it is in (`beats_ignore`).
- `Impossibility.Gathering` — Two queries on what a flooding node reads. One collects all the input facts that the node has, from its own input, its messages and its memory (`gather`), and is a union of conjunctive queries (`gather_expressed`). The other gives those in its memory alone (`remembered`), and reads the input relations under the names of the memory relations (`remembered_reads`).
- `Impossibility.Flooding` — The flooding transducer (`flood`) of a query that is defined everywhere. Each time a node acts, it sends and stores all the input facts that it has, and outputs the query's answer on those that were in its memory before. For a monotone query it computes the query on every transducer network (`flood_computes`, **Theorem 4.10** of the paper) and is coordination-free (`flood_coordination_free`, **Proposition 5.2**). For every query it is oblivious (`flood_oblivious`), and its queries are in each language that has the query (`flood_uses`).
- `Impossibility.Calm` — The **CALM** theorem (`calm`, **Theorem 5.9** of the paper), with a condition that the paper lacks. For every query language and every query, which may be undefined on some inputs, these are equivalent (`Equivalent`): a coordination-free transducer of the language computes the query, an oblivious one does, and the query is monotone. The condition (`HasMonotoneExtension`): if the query is monotone, the language also has a monotone query that is defined everywhere and agrees with it where it is defined. It holds by itself for a query of the language that is defined everywhere (`calm_total`). It also does for any query when the language is all queries, if each input says whether the query is defined on it (`calm_decided`). That is **Corollary 13** of the arXiv version, over the journal version's transducer networks and with the library's `Monotone`. The arXiv version's definition of "monotone" also asks that the query is defined on the larger input (`MonotoneAsPrinted`), and with it the theorem is false (`printed_definition_fails`). One direction is stated on its own, for a transducer in no particular language: the query that a coordination-free transducer computes is monotone (`coordination_free_monotone`, **Theorem 5.8**), and so is the query that an oblivious one computes (`oblivious_monotone`). All ask that data values can be compared and that there are infinitely many (`Infinite`). The definition of `Language` has a closure condition that the paper needs and does not state.
- `Impossibility.PrintedRuns` — The same definitions over the paper's runs, which never pause (`PrintedRun`). A transducer computes a query over them exactly when it does over the library's runs (`computes_iff_printed`), and the same holds for coordination-free (`coordination_free_iff_printed`). Neither assumes anything: in a fair run each node acts again and again, so a next action always comes and the pauses can be taken out.

### `Auction` — Asynchronous assignment

[`Auction`](src/Auction.antt) models the square assignment problem of [Bertsekas and Castañon (1991), §§2–3](https://web.mit.edu/dimitrib/www/Parauction.pdf#page=7). Each person has at least two admissible objects. In an `AuctionRun`, a ready bidder chooses an object using one set of price observations and values the best alternative using a second, possibly newer set. A batch counts as an action even if the current prices rule out every bid.

From any valid partial assignment satisfying ε-complementary slackness, `safe_at` proves both properties at every position and `prices_mono` proves prices never fall. These results need no feasible complete assignment or progress hypothesis. Independently of any run, `benefit_bound` compares a complete assignment satisfying ε-CS with any complete competitor. The loss is at most nε. Integer benefits give exact optimality when nε < 1 (`integer_optimal`), or in the original units after scaling by n + 1 with ε = 1 (`scaled_optimal`).

For a feasible problem, `terminates` proves [§3, Proposition 1](https://web.mit.edu/dimitrib/www/Parauction.pdf#page=9) under the two progress assumptions. Whenever someone is unassigned, someone must be ready at that position or later (`EventuallyReady`). For each bidder and object, the first read time must eventually stay above any given cutoff (`Fresh`). The second read inherits this property (`alternatives_fresh`). Delays can be unbounded. With current reads and every unassigned bidder ready, `synchronous` derives the same result for any nonempty subset of submitting bidders.

The result `Termination` gives the first complete position, the assignment held there, an unassigned person at each earlier position and the nε bound against every complete competitor. Use `integer_at_termination` for nε < 1 or `scaled_at_termination` for the scaled run. The proof is constructive. It bounds the sum of capped price increases and shows that, while the auction remains incomplete, sufficiently recent observations force that sum to grow by at least ε.

For a consumer that names real numbers and their operations directly, mount `reals` alongside `native` using the same path with the last directory changed to `reals`. See [the examples project](https://github.com/zeroae/antt-distributed/blob/main/examples/antt-project.json).

### Layer 7 — `Matching`

- `Matching.Sequential` — On a finite simple undirected graph with positive real edge weights, select any edge at least as heavy as every remaining edge sharing either endpoint. Remove the chosen edge and every edge touching it. When no edges remain, the choices form a matching worth at least half the weight of **any** matching on the original graph (`locally_heaviest_half`). Global greedy selection satisfies the same bound (`greedy_half`). Both theorems certify a given sequence, allow ties and require no optimizer. See [Preis, Definition 9 and Figure 5.8](https://digital.ub.uni-paderborn.de/hsmig/download/pdf/2296#page=91), [Lemma 11](https://digital.ub.uni-paderborn.de/hsmig/download/pdf/2296#page=96) and [Hoepman, Protocol 2.1 and Lemma 2.1](https://arxiv.org/pdf/cs/0410047#page=2).
- `Matching.Hoepman` — In [Protocol 2.2](https://arxiv.org/pdf/cs/0410047#page=3), nodes request their best remaining neighbor, remember requests and send drops when they pair. Equal weights favor the lexicographically larger sorted endpoint pair. Supply a comparison (`Order`) or use `distributed_classical.Hoepman.ranked` for arbitrary real weights. Each start and directed receipt gets weak fairness (`Reliable`). Mail waits until the recipient starts. Delivery includes processing and occurs exactly once per message in any order (`delivery`). Every node finishes (`hoepman_terminates`). The first commitment records each pair once, including a commitment triggered by a drop. The endpoints agree and these events form a complete locally heaviest selection (`hoepman_half`). The weight bound uses the original weights and the direction of [Lemma 2.1](https://arxiv.org/pdf/cs/0410047#page=3). [Theorem 2.7](https://arxiv.org/pdf/cs/0410047#page=5) prints the inequality backwards.

## What the theorems say, and what they do not

These notes explain where the checked theorems differ from the original results. Arguments marked “by hand” have not been checked in AnTT.

- **CAP.** `cap_theorem_1` and `cap_corollary_1_1` are Theorem 1 and Corollary 1.1 of Gilbert and Lynch with a condition on the algorithm that the paper does not state: in each state each task of a node names a step that it can take, or shows that it has none (the field `does` of `Algorithm`). With it every finite run goes on as a fair one with no axiom. The paper defines neither its network nor "fair". Here a queue keeps the order of its messages, the loss of its first message is a step, and that step counts as the queue's turn. A client waits for the response before it asks the same node again. "Atomic" is linearizable in each finite beginning of the run. By hand, the paper's "atomic" implies that, so the theorems assume no more than the paper does; this is not checked in AnTT. Fair is weakly fair to each task and each queue. Over the runs and the printed fairness of Lynch and Tuttle, both are in [the classical library](#the-classical-library), and here from the limited principle of omniscience, an assumption that the paper does not have.
- **CALM.** `calm` is Theorem 5.9 of Ameloot, Neven and Van den Bussche with a condition that the paper does not have: if the query is monotone, the language also has a monotone query that is defined everywhere and agrees with it where it is defined. A transducer network gives an output on every input, so what it computes is defined everywhere. The computable queries hold a monotone query with no such extension among them, and the printed theorem is false for that language: no transducer whose queries are computable computes that query. This counterexample is an argument by hand and is not checked in AnTT. The condition disappears in two cases. One is a query of the language that is defined everywhere (`calm_total`). The other is all queries, in no particular language: [the classical library](#the-classical-library) has it for every query and any infinite set of data values (`lem_gives_calm`), and `distributed` has it when each input says whether the query is defined on it (`calm_decided`). Two more things are asked that the paper does not state. `calm`, `calm_total` and `calm_decided` ask that data values can be compared. And a query of the language may read its relations under other names inside a larger schema (`Language`), which the paper's own proof needs.
- **Lipton reduction.** Lipton’s [mover laws (p. 719)](https://scispace.com/pdf/reduction-a-method-of-proving-properties-of-parallel-3xbpg9s91h.pdf#page=3) compare the values of all program variables after a swap. Here `Exchange` also requires each process to reach the same control position in both orders so that the same continuation can execute. This is stronger than equality of valuations alone.
  - A counterexample by hand shows why control matters. Start with `x = y = 0`. Process A executes `x := 1` then `x := 0`, with the second assignment as pivot. Process B tests `x = 1` and branches to `y := 1` if true or `y := 0` otherwise. In either order A’s first assignment and B’s test leave `x = 1` and `y = 0`, but B’s next assignment differs. If B tests between A’s assignments, the program can halt with `y = 1`. Making A’s assignments indivisible leaves only `y = 0` at a halt.
  - Lipton sets aside jumps to simplify the proof before [Lemmas 1 and 2](https://scispace.com/pdf/reduction-a-method-of-proving-properties-of-parallel-3xbpg9s91h.pdf#page=4). Here each statement in the selected sequence has one entry and one exit. Its effect records a completed execution, which may use jumps internally. The surrounding program may branch or loop back for another visit. Within the sequence each exit leads to the next entry. Arbitrary jumps between statements could repeat the pivot. The control facts (`lipton_lemma_1`, `lipton_lemma_2`) identify the preceding and following statements of the same process through any interleaving. At a halt every visit is complete because an interior statement would still be enabled. The result concerns final values only. EX4 below shows why intermediate values can differ.
- **Pasting runs.** Over the paper's runs, which never pause, and with its definition of fair, Propositions 1, 2, 4, 5 and 7 of Lynch and Tuttle are in [the classical library](#the-classical-library) (`proposition1`, `proposition2`, `proposition4`, `proposition5`, `proposition7`), and nothing is assumed that the paper does not assume. Here they take the limited principle of omniscience as an assumption (`lpo_gives_proposition1` and so on). With no assumption, `project` (Proposition 1), `runs_paste` (Propositions 2 and 5) and `fair_run_iff` (Proposition 4 and its converse) are about runs that may pause. The projections of the run that `runs_paste` gives back are then the runs given only up to pauses, and fair is weakly fair to each class. The paper's definition implies that (`lynch_tuttle_implies_weak_fair`), and it implies the paper's with the same principle (`lpo_gives_lynch_tuttle_fair`).
- **Object names.** `SeqConsistent`, `Linearizable` and `LinearizableBySets` take a comparison of the object names, `same : Discrete Obj`. The paper has no such condition. Here a history is a list, and without the comparison neither its events on one object nor the response that matches an invocation can be picked out. For names that are numbers it is `ℕ_discrete`, from `native.Decide`. Excluded middle gives it for the names of any set (`lem_compares`), so for names that cannot be compared use [the classical library](#the-classical-library): its module `LinearizationPoints` defines a linearizable history for any set of names, and proves Claim 1 and Theorem 1 (`locality_for_any_names`) for it. For another theorem on histories, give `lem_compares` as the comparison to the theorem of `distributed`.
- **Process names.** The system of replicas takes a comparison of the process names, `same : Discrete Proc`. A step changes the replica at one process and keeps the others, so the state after it depends on whether a process is the one that acted. The paper has a finite set of processes {p₀, …, pₙ₋₁}, whose names can always be compared. Here the set need not be finite. For names that are numbers the comparison is `ℕ_discrete`, from `native.Decide`.
- **Optimistic validation.** A private copy that preserves part of an object depends on the old contents. In [§2, pp. 216–217](https://people.csail.mit.edu/tdanford/6830papers/kung-optimistic-methods.pdf#page=4) the first `twrite` copies the object and adds it to the write set. Only `tread` explicitly records a read. Two attempts can copy a root at `(0,0)` without calling `tread`, then set different fields to 1. With empty read sets the [§4 check](https://people.csail.mit.edu/tdanford/6830papers/kung-optimistic-methods.pdf#page=9) misses the conflict. Publishing the whole copies `(1,0)` then `(0,1)` leaves `(0,1)`, while both serial orders give `(1,1)`. Recording the second copy as a shared read rules out this schedule. The theorem requires complete dependencies and concerns final states only. It makes no progress or client history guarantee.
- **Axiomatic models.** An `AbstractExec` has relations and no operations or return values, so each model is a constraint on the relations, not on what a client observes.
- **Weighted matching.** In the main library, `hoepman_terminates` and `hoepman_half` require a shared comparison (`Hoepman.Order G`). It must compare any two pairs of endpoint IDs by weight, including pairs that are not edges of the graph. Equal weights favor the lexicographically larger pair. Each node compares only its remaining incident edges. The termination proof compares the candidates of waiting nodes. For arbitrary real weights, [the classical library](#the-classical-library) supplies the comparison in `hoepman_half`. The sequential and greedy theorems need no comparison function.
- **Negative controls.** Each shows that the checker refuses one wrong proof of a false claim, not that the claim has no proof. The header of a control names the library theorem that refutes its claim, or says that there is none.

## Upgrading from 0.2

Version 0.3.0 replaces `StutterRun` with `Run`, which has the sequence of its actions, states fairness over the transitions of a run instead of two state predicates, and drops two hypotheses that the width bound does not need. It also replaces the histories with times by those of Herlihy and Wing, finite lists of invocations and responses, in which an invocation may be pending. The read/write register takes a set of values and an initial one, and the CAP theorem about it takes the place of the lemma on two histories. The model of one replica, which could merge a state that no replica ever had, gives way to a system of replicas and Theorem 1 of Shapiro et al. The conditions that were assumed of vector clocks give way to clocks that are computed, with Mattern's Theorems 10 and 11 proved for them. The composition of two automata gives way to that of a countable family, and the pasting of executions to the paper's theorem on traces, Proposition 7. The facts on monotone predicates move out of `Impossibility.Calm`, which now has the CALM theorem, with conditions that the paper lacks. The tables list every name that changed. "Changed" means that the name is the same and something else is not: what it states, what it takes, what it computes, or whether a module of yours can unfold it.

### `Transition.IOA`

`compose` now takes a family of automata. For two automata `A` and `B`, `compose A B C` becomes a family over `Bool`, with `A` at `true` and `B` at `false`. Your proofs in `C` go into the clauses about two different components: here `no_shared_output`, `internal_left_private` and `internal_right_private` stand for the three that you gave to the old record.

```antt
abbrev pub pair : Bool → IOA Act
pair true = A
pair false = B

abbrev pub pair_compatible : Compatible bools pair
pair_compatible = record {
  outputs_apart = outputs;
  internal_private = internals;
  finitely_many = finite_family bools pair 2 bools_end;
}
  where
    outputs : (i j : Bool) (a : Act) → i ≢ j → (pair i).role a ≡ output → (pair j).role a ≢ output
    outputs true false a ne h k = no_shared_output a h k
    outputs false true a ne h k = no_shared_output a k h
    outputs true true a ne h k = ne refl
    outputs false false a ne h k = ne refl

    internals :
        (i j : Bool) (a : Act) → i ≢ j → (pair i).role a ≡ internal → (pair j).role a ≡ absent
    internals true false a ne h = internal_left_private a h
    internals false true a ne h = internal_right_private a h
    internals true true a ne h = absurd (ne refl)
    internals false false a ne h = absurd (ne refl)
```

The composition is `compose bools pair pair_compatible`. If you had nested compositions to join more than two automata, take one family of all of them instead.

**One universe level.** The states of all components are now in one universe level, while the old `compose` allowed two. If `A` has its states in `Type 0` and `B` in `Type 1`, the family above is refused. Raise the lower one first, with `Lift` of `std.Logic`: `raise {0, 1, 0} A` below is `A` with its states in `Type 1`. The third level is that of the actions, here `Type 0`.

```antt
abbrev pub raise {ℓ ℓ' κ} : {Act : Type κ} → IOA {ℓ, κ} Act → IOA {ℓ ⊔ ℓ', κ} Act
raise A = record {
  State = Lift {ℓ, ℓ'} A.State;
  Init = λ s. Lift {ℓ, ℓ'} (A.Init s.lower);
  Step = λ s a t. Lift {ℓ, ℓ'} (A.Step s.lower a t.lower);
  role = A.role;
  input_enabled = λ s a e.
      let st = A.input_enabled s.lower a e in (record { lower = st.0 }, record { lower = st.1 });
  absent_blocked = λ s t a e h. A.absent_blocked s.lower t.lower a e h.lower;
}
```

**Pasting.** The old `compose_exec_pasting` took a list `tr` of all the actions, internal ones included, and an execution of each component over its share. `runs_paste` of `Transition.Pasting` takes them as runs. Below, `ex true` and `ex false` are the two executions, `init` says that they start in initial states, and `active` says that some component has each action of `tr`. The result is a run of the composition with all the actions of `tr`, a proof of that, and a proof that its projections are the two runs, with their states, up to pauses.

```antt
mod _ (tr : List Act) (s t : (i : Bool) → (pair i).State)
    (init : (i : Bool) → (pair i).Init (s i))
    (active : Only (compose bools pair pair_compatible) participates (of_list tr))
    (ex : (i : Bool)
      → Exec (to_lts (pair i)) (s i) (observe (restrict_act (pair i)) tr) (t i)) where
  runs : (i : Bool) → Run (to_lts (pair i))
  unfolding exec_to_fragment exec_states
  runs i = (exec_to_fragment (ex i), init i)

  shares : (i : Bool)
      → Same
          (observe_seq (seen participates (pair i)) (runs i).0.act)
          (share (pair i) (of_list tr))
  unfolding runs exec_to_fragment
  shares i =
      subst (λ α. Same α (share (pair i) (of_list tr)))
        (sym (schedule_shows_all (pair i) (runs i).0))
        (same_sym (of_list_observe (restrict_act (pair i)) tr))

  pasted :
      (R : Run (to_lts (compose bools pair pair_compatible))) × Same
        (observe_seq (seen participates (compose bools pair pair_compatible)) R.0.act)
        (of_list tr)
      × ((i : Bool) → SameRun (project bools pair pair_compatible R.0 i) (runs i).0)
  pasted =
      let R =
        runs_paste {_, _, _, 0} bools pair pair_compatible participates all_seen (of_list tr)
          active runs shares in
      (R.0, R.1, R.2)
```

If you know only the external actions, use `external_traces_paste`, or `finite_external_traces_paste` for a list. No interleaving is asked of you.

| 0.2 | 0.3 | What to do |
|---|---|---|
| `compose` | Changed | Give the list of the family, the family and the proof that it is compatible, as above. A state is a function of the component, not a pair: `p.0` becomes `s true` and `p.1` becomes `s false`, and the pair `(x, y)` becomes `elim [ true ↦ x \| false ↦ y ]`. A proof of `Init` changes in the same way. A step `h` still has the proof that some component has the action as `h.0`; the moves of the components are `h.1 true` and `h.1 false`, in place of `h.1` and `h.2`. |
| `Compatible` | Changed | Give the list of the family and the family. Its fields are now `outputs_apart`, `internal_private` and `finitely_many`. |
| `Compatible.no_shared_output` | `Compatible.outputs_apart` | It is about any two different components `i` and `j`, and takes the proof of `i ≢ j` after the action. |
| `Compatible.internal_left_private`, `Compatible.internal_right_private` | `Compatible.internal_private` | As for `no_shared_output`: one field for any two different components. |
| `project_left_refinement`, `project_right_refinement` | `project_refinement` | Give the list, the family, the proof `C` that it is compatible, and the component: `project_refinement bools pair C true` for the left one, and `false` for the right one. |
| `compose_invariant_left`, `compose_invariant_right` | `compose_invariant` | Give the list, the family, `C` and the component, `true` for the left one and `false` for the right one, and then the invariant as before. If the checker cannot find the predicate, name it: `{P = P}`. |
| `compose_exec_pasting` | `runs_paste` | It is in `Transition.Pasting`. Port it as above. It is about runs, so each component starts in an initial state. For an execution of the composition from one given state to another, whatever they are, prove it by induction on `tr`, as the old proof did: `exec_cons_inv` takes the first action off the execution of each component that has it, the execution of any other component stays as it is, and `step` puts the moves together. If you need only that `tr` is a schedule, use `finite_schedules_paste`. |
| `AllActive` | `Only` | It is in `Transition.Pasting`. `Only (compose N A C) participates (of_list tr)` says of each position that holds an action that some component has the action. In a step `h` of a composition, `h.0` says that some component has the action. |
| `restrict_trace` | Removed | Use `observe (restrict_act A)`, with `observe` from `Transition.Simulation`. It gives the same list. |

### `Transition.Temporal`

| 0.2 | 0.3 | What to do |
|---|---|---|
| `StutterRun` | `Run` | A run holds its states, so it takes no sequence `σ`. For `s : StutterRun M σ`, give the pair of a `Fragment M` and `s.init`. In the fragment, `state` is `σ`, and `act n` and `next n` come from `s.step n`. For `inl e`, a pause, they are `none` and `sym e`: the equation now goes from the old state to the new one. For `inr (a, h)` they are `some a` and `h`. |
| `StutterRun.init` | Removed | Write `r.1` for a run `r`. |
| `StutterRun.step` | Removed | For a run `r`, `r.0.act n` is the action taken at position `n`, or `none` for a pause, and `r.0.next n` is the step or the equation. |
| `stutter_run_invariant` | `run_invariant` | Give the invariant, the run `r` and a position `n`. It concludes `P (r.0.state n)`. For the old conclusion, `Always (LiftPred P) r.0.state`, write `(always_lift_iff P r.0.state).1 (run_invariant inv r)`. |
| `StateWeakFairness` | `WeakFair` | Fairness is now owed to a set of transitions, on a run. Give the `Fragment` and the set, `K : M.State → M.Action → M.State → Type α`. For a class `C` of actions, take `ByClass C`. To count only the transitions that change a state function `f`, take `Changing f K`. You no longer choose "enabled" and "taken": they are `Enabled K` and `Takes r K`. Each triple of `K` should be a transition of the system, or there may be no fair run at all. Every triple is one in `ByClass C`, and in `Changing f K` when every triple of `K` is one. Neither form follows from the other in general, so prove your hypothesis again for the set. |
| `StateStrongFairness` | `StrongFair` | As for `StateWeakFairness`. |
| `sf_implies_wf` | `strong_fair_implies_weak` | Give the run and the set first, then the proof of strong fairness. |
| `wf_refutes_forever` | `weak_fair_refutes_forever` | It is in `Transition.Progress`. Give the run, the set `K` and the predicate `P` first. In place of a proof that no state has both `P` and `Taken`, prove that no transition of `K` goes from a state with `P` to one with `P`. In place of `Always (LiftPred P) σ`, prove `P (r.state n)` for every `n`: `(always_lift_iff P r.state).0` gives it from the old form. To prove that something happens, use WF1 itself, `weak_leads_to`. |

### `Time.VectorClock`

`vc_lt` keeps its name and changes its meaning. It was `u ≤ v` with a strictly smaller entry, and it is now the paper's order, `u ≤ v` and `u ≢ v`. The theorems below are about a `Computation` `C` (`Time.Computation`). They take proofs that no event is before itself and that each has a finite causal past, the increments `d` with a proof that they are above zero, and clocks `V` with a proof that they follow the rule (`AdvanceRule C d V`).

| 0.2 | 0.3 | What to do |
|---|---|---|
| `vc_lt` | Changed | To prove it from a strictly smaller entry, as before, use `vc_lt_of_entry`. To read that entry out of it, use `clock_lt_entry`: for the clocks of two events it is the entry of the later event's process. For any two vectors nothing names the entry. |
| `vc_lt_irrefl`, `vc_lt_trans`, `vc_tick_lt`, `vc_receive_dom_local`, `vc_receive_dom_msg` | Changed | Call them as before. They are about the new `vc_lt`. Where you read the strictly smaller entry out of the last three, it is the entry of the process that ticks: use `vc_tick_at`, with `vc_join_left` or `vc_join_right` for a receipt. |
| `VectorClockRules` | `Computation`, `AdvanceRule` | Give the events, the process and place of each, and the sender of each receive. Then show that your clocks follow the rule, or use `advance_clock`, which does (`advance_clock_rule`). If they add 1 with `vc_tick`, use `tick_rule_iff`, and if they advance before they merge, `advance_first_iff`. `vc_past_complete` is now proved: `entry_le_before`. A `Computation` covers less than the old record: its events are in `Type 0`, those of each process form a sequence, and each event has at most one sender. |
| `vc_sound` | `mattern_theorem_10` | The proof is `(mattern_theorem_10 … a b).0.0`. |
| `vc_complete` | `mattern_theorem_10` | The proof is `(mattern_theorem_10 … a b).0.1`. |
| `vc_rules_characterize_hb` | `mattern_theorem_10` | The equivalence is `(mattern_theorem_10 … a b).0`. |
| `vc_incomparable_concurrent` | `mattern_theorem_10` | For `h`, the pair of the two proofs about the clocks, `(mattern_theorem_10 … a b).1.1 h` is `Independent C a b`. With the proof `neq` that the events differ, `Concurrent (causal C) a b` is `(neq, i.0, i.1)`, where `i` is that proof. |

### `Time.BoundedClock`

| 0.2 | 0.3 | What to do |
|---|---|---|
| `certified_width_bound` | Changed | Delete the last two arguments, the proofs of `t_sub ≤ t_obs` and `radius cal₁ a₁ ≤ display cal₁ a₁`. The conclusion is the same. The entry in `Theorems` changed in the same way. |
| `certified_width_bound_attained` | Changed | The component `radius … ≤ display …` is gone, so the two equations each move up one place: `.3` is now `.2`, and `.4` is now `.3`. |
| `sample_interval` | Changed | Nothing. A line `unfolding sample_interval` in your module now computes its ends. |

### Histories

`Consistency.History`, `Consistency.Linearizability` and `Impossibility.Cap` change together. To port a history with times:

1. **Write the events in a list.** An operation of process `p` on object `x` gives two events, `inv p x op` at `inv_t` and `res p x resp` at `ret_t`. Sort all of them by time. Where events have the same time, put the invocations before the responses, since an operation that returned at the instant when another was invoked did not precede it. You no longer need an index type, a proof of `one_at_a_time`, or invented times.
2. **Leave out what you invented.** If you gave an operation a response only because the old form asked for one, write its invocation alone.
3. **Give the comparison of object names,** `same : Discrete Obj`. For the one register it is `one_object`.
4. **Wrap each specification** that ignores the process in `any_process`. So `Linearizable H (λ _. atomic_reg_spec)` becomes `Linearizable one_object (λ _. any_process (atomic_reg_spec 0)) H`.
5. **Give the sequential history,** `order`, in place of a numbering or of points: the operations in the order of their numbers. Prove that the parts on each process agree (`equivalent`), that `order` is legal (`legal`), and for `Linearizable` that it keeps the order of the history (`l2`). `examples/src/RegisterCap.antt` has two such proofs. If nothing is pending, you can work without added responses: use `sc_with_nothing_pending` and `linearizable_with_nothing_pending`. If your proof gave a point for each operation, you can keep the points: write each into the list as a step, and use `linearizable_iff_points` of `Consistency.LinearizationPoints`. `examples/src/PendingWrite.antt` has such a proof.

A history is finite now, so a family of infinitely many operations has no counterpart as one history. Write its events as a sequence, and use `RunLinearizable`.

| 0.2 | 0.3 | What to do |
|---|---|---|
| `OpEvent` | Removed | Write two events, `inv` and `res`. An operation of the sequential history is a `Call`, which has `proc`, `obj`, `op` and `resp`, and no times. |
| `RealTimeBefore` | `Before` | It is about two operations of a history, each named by its process and its number in that process, counted from 0. Give a place in the list by which the first has returned and the second was not yet invoked, and a proof that the second has a response. |
| `ProgramBefore` | Removed | The order within a process is the order of the list, and `SeqConsistent.equivalent` keeps it. |
| `rt_irrefl`, `rt_trans`, `rt_asym` | Removed | Nothing replaces them. |
| `History` | Changed | It is `List (Event Obj Op Resp)`, with no index type. |
| `History.ev`, `History.one_at_a_time` | Removed | The list has the events. That a process has one operation at a time is `WellFormed`, which `SeqConsistent` and `Linearizable` ask of the history with the added responses. |
| `same_proc_same_instant_same_op` | Removed | There are no instants. |
| `SeqConsistent` | Changed | Give `same`, the specifications and then the history. Its fields are now `replies`, `well_formed`, `order`, `equivalent` and `legal`. |
| `SeqConsistent.num`, `SeqConsistent.num_inj`, `SeqConsistent.respects_prog`, `SeqConsistent.valid_obj` | Removed | `order` has the place of `num`, `equivalent` of `respects_prog`, and `legal` of `valid_obj`. |
| `Linearizable` | Changed | Give `same`, the specifications and then the history. Its fields are now `l1`, a `SeqConsistent`, and `l2`. |
| `Linearizable.pt`, `Linearizable.num`, `Linearizable.num_inj`, `Linearizable.in_interval`, `Linearizable.respects_pt`, `Linearizable.valid_obj` | Removed | `l1.order` has the place of `num`, `l1.legal` of `valid_obj`, and `l2` of the points. To give points, use `Pointed` and `linearizable_iff_points`. |
| `linearizable_implies_sc` | Changed | Call it as before. It is about the new definitions. |
| `linearizable_respects_rt` | Removed | It is now part of the definition: use the field `Linearizable.l2`. |
| `FirstOn`, `ImmediatelyBeforeOn`, `ObjOrderValid`, `obj_order_valid_congr` | Removed | Nothing is numbered. `Legal` says that the operations on each object are an execution of its specification. |
| `ObjRunUpTo`, `obj_order_valid_gives_run`, `Increasing` (`inc_nil`, `inc_cons`), `op_resp` | Removed | `SeqConsistent.legal` is the execution itself, over all operations on the object (`calls_on`). For the part before one operation, use `place` and `split_exec` of `Consistency.HistoryParts`. |
| `ObjLinearizable` | Removed | The part of `H` on `x` is `on same x H`, a history like any other. So write `Linearizable same specs (on same x H)`. |
| `locality_with_distinct_points` | `locality` | It is in `Consistency.Locality`. Give `same`, the specifications, the history and a proof that it is well formed. The second part, `.1`, takes a proof for each object that its part is linearizable, and concludes that the history is. The first, `.0`, is the converse. No points, and no numbers for the objects, are asked for. `examples/src/TwoRegisters.antt` has such a proof. |
| `linearizable_read_returns_initial_or_written` | Changed | Give the linearizable history and a proof that the response `res p x (read_val v)` is in it. It concludes that `v` is the initial value `v₀`, which is 0 for `atomic_reg_spec 0`, or that some process invoked a write of `v` on `x`. That write may be pending, and the theorem no longer says that it is ordered before the read. |
| `cap_two_history_lemma` | Removed | The CAP theorem itself takes its place: `cap_theorem_1` and `cap_corollary_1_1` of `Impossibility.Cap`, about an algorithm on a network. For a read after a write, use `read_after_write`. |
| `read_only_history`, `write_then_read_history`, `SoloIdx` (`ev_solo_read`), `TwoIdx` (`ev_write`, `ev_read`) | Removed | Write the list of events, as `read_of` and `write_one` in `examples/src/RegisterCap.antt` do. |
| `linearizable_read_only_returns_zero` | Removed | Use `read_alone`: nobody asks to write, so the response is `read_val v₀`, and `read_val_inj` gives that the value is `v₀`, here 0. |
| `linearizable_write_then_read_returns_one` | Removed | Use `read_after_write`, which is for any value, any initial value and any two processes. |

### The register

The register of `Impossibility.Cap` held natural numbers and started at 0. It now takes a set of values, in any universe, and an initial value. **To get the old register back,** write `RegOp ℕ`, `RegResp ℕ` and `atomic_reg_spec 0` for `RegOp`, `RegResp` and `atomic_reg_spec`. For a register of another type `V` that holds `v` at first, write `RegOp V`, `RegResp V` and `atomic_reg_spec v`.

A numeral takes its type from its place. Where AnTT reports that the numeral in `reg_write 1` or `read_val 1` "takes its meaning from the type expected here", name the type, as in `Sequential {Op = RegOp ℕ} {Resp = RegResp ℕ}`.

| 0.2 | 0.3 | What to do |
|---|---|---|
| `RegOp`, `RegResp` | Changed | Give the set of values: `RegOp ℕ` and `RegResp ℕ`. The constructors `reg_read`, `reg_write`, `read_val` and `write_ok` are written as before. |
| `RegStep` | Changed | Write it as before. The set of values is an implicit argument, which AnTT reads off the states. |
| `atomic_reg_spec` | Changed | Give the initial value: `atomic_reg_spec 0`. The set of values is that of the initial value. |
| `read_val_inj`, `read_result`, `write_result` | Changed | Call them as before. They hold for any set of values. |
| `SingleObj` | Changed | Write it as before. It is now in every universe, since the objects of a history are in the same universe as its values. |
| `linearizable_read_returns_initial_or_written` | Changed | It holds for any set of values and any initial value `v₀`, and says `v ≡ v₀` where it said `v ≡ 0`. See [Histories](#histories) for the rest. |

### Replicated data types

The model of one replica in `Algebra.Semilattice` is replaced by the module `Consistency.Replicas`. The semilattices and the facts on joins of lists stay. To port `spec : CvRdtSpec L Op`, write its two fields as definitions of your own, `pub apply : L.A → Op → L.A` and `inflationary : (s : L.A) (op : Op) → le {L = L} s (apply s op)`. Then choose what can be read from a state, `pub read : L.A → Read → Answer`. `object` below is `abbrev pub`, so other modules see the names in it. Write `pub` before each definition of yours that it names: `apply`, `read`, `L`, `Op`, `Read`, `Answer` and `Proc`, the type of the process names. `inflationary` may stay private, and so may a function that only the bodies of `apply` and `read` call. With `pub` alone, other modules cannot compute with a definition. Where they should, write `abbrev pub` before it and before each function of yours that it calls. A `data` or `record` type takes only `pub`. Then write the object and its proof:

```antt
abbrev pub object : Object Proc
object = record {
  State = L.A;
  Args = Op;
  Read = Read;
  Answer = Answer;
  start = L.bot;
  read = read;
  update = λ s p op. apply s op;
  merge = L.join;
}

pub object_semilattice : MonotonicSemilattice object
object_semilattice = record {
  le = le {L = L};
  refl_le = le_refl {L = L};
  trans_le = le_trans {L = L};
  antisym = λ h k x. ap (λ s. read s x) (le_antisymm {L = L} h k);
  merge_left = le_join_left {L = L};
  merge_right = le_join_right {L = L};
  merge_least = join_lub {L = L};
  update_grows = λ s p op. inflationary s op;
}
```

`p` is the process that makes the update. If your `Op` names the replica, use `p` in its place: when the caller names it, two replicas can raise the same entry of a counter, and a merge loses one of the two updates (`examples/src/GCounter.antt`). If you have no `JoinSemilattice`, give an order of your own: it needs no least state, and `antisym` asks only that all reads agree.

| 0.2 | 0.3 | What to do |
|---|---|---|
| `CvRdtSpec` | `Object`, `MonotonicSemilattice` | Port it as above. |
| `CvRdtSpec.apply` | `Object.update` | It is also given the process that makes the update, before the arguments. |
| `CvRdtSpec.inflationary` | `MonotonicSemilattice.update_grows` | It is also given the process, before the arguments. |
| `CvRdtAct` (`local_op`, `merge_remote`) | `ReplicaAct` | `update p op` for `local_op op`, and `merge p m` for `merge_remote`. Both name the process `p`, and `m` is a state with its causal history. The other actions are `read`, `send`, `crash` and `recover`. |
| `CvRdtStep` (`cv_local`, `cv_merge`) | `ReplicaStep` | `do_update` and `do_merge`. Both ask for a proof that the process is up, and `do_merge` for one that the state was sent. |
| `cvrdt_lts` | `replica_lts` | Give the comparison of the process names and the object. A state has a replica at every process, and a replica merges only a state that was sent. |
| `cvrdt_monotone` | `more_updates_more_state` | It is about a run and two positions `n` and `m`. For one replica, give it as both `i` and `j`, and for `n ≤ m` the proof that `delivered_stays_delivered` gives: each update delivered there at `n` is delivered there at `m`. |

### Monotone predicates

Four names moved from one module to another. Their names and statements are the same, so change the import and nothing else.

| Name | Module in 0.2 | Module now |
|---|---|---|
| `MonotonePred` | `Impossibility.Calm` | `Algebra.Semilattice` |
| `NonMonotoneConflict` | `Impossibility.Calm` | `Algebra.Semilattice` |
| `monotone_pred_holds_of_larger_fold` | `Impossibility.Calm` | `Algebra.Semilattice` |
| `conflict_refutes_monotonicity` | `Impossibility.Calm` | `Algebra.Semilattice` |

### `Theorems`

| 0.2 | 0.3 | What to do |
|---|---|---|
| `stutter_run_invariant` | `run_invariant` | See `Transition.Temporal`. |
| `wf_refutes_forever` | `weak_fair_refutes_forever` | See `Transition.Temporal`. |
| `ioa_exec_pasting` | `runs_paste` | See `Transition.IOA`. For external traces use `external_traces_paste`. |
| `linearizable_implies_sc`, `linearizable_read_returns_initial_or_written` | Changed | See [Histories](#histories) and [The register](#the-register). |
| `vc_sound`, `vc_rules_characterize_hb` | `mattern_theorem_10` | See `Time.VectorClock`. |
| `locality_with_distinct_points` | `locality` | See [Histories](#histories). |
| `obj_order_valid_gives_run`, `cap_two_history_lemma` | Removed | See [Histories](#histories). |

### Examples and negative controls

These are in the repository, not in the npm package.

| 0.2 | 0.3 | What to do |
|---|---|---|
| `concrete_window_width` | Changed | Delete the third argument, the proof of `t_sub ≤ t_obs`. |
| `write_then_read_one_is_linearizable`, `write_then_read_one_is_sc`, `read_only_zero_is_linearizable`, `stale_read_after_write_is_not_linearizable` | Changed | They are about histories that the example itself writes as lists: `write_one ++ read_of 1`, `read_of 0` and `write_one ++ read_of 0`. |
| `own_write_then_read_history` | `own_write_then_read` | It is a list of four events of process 1. |
| `own_write_then_read_returns_one` | Changed | It is about the list `own_write_then_read v`. Give a proof of `SeqConsistent one_object (λ _. any_process (atomic_reg_spec 0)) (own_write_then_read v)`. The conclusion is still `v ≡ 1`. |
| `own_write`, `touching_stale_read`, `no_history_has_own_write_and_touching_stale_read` | Removed | Histories have no times, so no two operations share an instant. |
| `bad_cap` | Changed | The claim is the same, about a history that the control itself writes as a list. |
| `gcounter_spec` | `gcounter`, `gcounter_semilattice` | The object and its proof of the monotonic semilattice property. A replica raises its own entry. For the counter whose caller names the entry, use `named_gcounter` and `named_gcounter_semilattice`. Its read adds only entries 0 and 1, so an update to any other entry is not counted. |
| `gcounter_lat` | Removed | The states of `gcounter` are ordered by `vc_le`. If you need the `JoinSemilattice`, build it from `vc_zero`, `vc_join` and the laws of `vc_join` in `Time.VectorClock`. |
| `gcounter_fold_join_same_elements` | Removed | For replicas, use `gcounter_strong_eventual_consistency`. For lists, use `fold_join_same_elements` from `Algebra.Semilattice`. |
| `gcounter_threshold_monotone` | `count_at_least_is_monotone` | It is about the count, the sum of the two entries, and not about one entry. For one entry and `h : vc_le x y`, `h p` is `x p ≤ y p`, so `k ≤ x p` gives `k ≤ y p`. |
| `gcounter_threshold_holds_of_larger_fold` | `gcounter_count_at_least_holds`, `gcounter_count_at_least_spreads` | They are about the count at the replicas of a run. The first is for a replica that has at least the same updates, the second for every correct replica when there is eventual delivery. For lists, use `monotone_pred_holds_of_larger_fold` from `Algebra.Semilattice`. |

## Upgrading from 0.1

Version 0.2.0 changes names and definitions. The tables list, module by module, every name that was renamed, removed or changed. They hold for 0.1.0 and 0.1.1, which have the same names. An empty last column means a plain rename.

- A name such as `Lease.non_empty` is a field of the record before the dot.
- "Changed" means that the name is the same and something else is not: what it states, what it takes, what it computes, or whether a module of yours can unfold it.
- A theorem that only follows a definition in the tables is not listed if you call it as before.
- The tables do not list universe levels. If you write them, compare them with the new declaration: `npx -y @zeroae/antt print <file> <name>` prints it, with the levels in braces after the name. `ForwardSim`, `sim_id`, `sim_comp` and the `forward_sim_…` theorems take the level of the observations, `ο`, as well, right after the levels of the systems. `Linearizable`, `SeqConsistent`, `ObjOrderValid`, `linearizable_implies_sc` and `linearizable_respects_rt` no longer take the level of an order, and `obj_order_valid_congr` no longer takes two. `ForwardSim` is now in `Type (ℓ₁ ⊔ κ₁ ⊔ ℓ₂ ⊔ κ₂ ⊔ ο ⊔ (μ + 1))`, and `History`, `Linearizable`, `SeqConsistent` and `ObjOrderValid` are now in `Type ℓ`.

### `Transition.LTS`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `HistoryLTS` | `history_lts` | |

### `Transition.Simulation`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `ForwardSim` | Changed | Give the observation of each system's actions, `obs₁` and `obs₂`, after the two systems. `some` observes every action. |
| `ForwardSim.map_act` | Removed | Return the matching actions of the second system from `sim_step`. |
| `ForwardSim.sim_step` | Changed | Return the list of actions first, and before the relation a proof that they show what the step shows. |
| `forward_sim_exec` | Changed | It returns the list of actions first, and before the relation a proof that both executions show the same. |
| `forward_sim_trace` | Changed | It takes and gives an `ObsTrace`, not a `Trace`. For `t : Trace M₁ xs`, give `(xs, t, refl)`, which shows `observe obs₁ xs`; where `obs₁` is `some`, `(xs, t, filter_map-some xs)` (from `std.List`) shows `xs` itself. Where `obs₂` is `some`, a result `r` gives back a `Trace M₂`: `subst (Trace M₂) (sym (filter_map-some r.0) ∙ r.2) r.1`. |
| `RefinementMap` | Changed | Give the map of actions, `act`, after the two systems, and a proof `act_inj` that it is injective. |
| `RefinementMap.map_act` | Removed | Give `act`. If the map erases or merges actions, use `StutterRefinement`; if it makes several actions of one, use `ForwardSim`. |
| `RefinementMap.ref_step` | Changed | Give one step labeled `act a`, not an execution. |
| `refinement_to_sim` | Changed | Call it as before. Its type now says that every action is observed. |
| `StutterRefinement` | Changed | Give the projection, `project`, after the two systems. |
| `StutterRefinement.project` | Removed | It is a parameter of the type. |
| `stutter_to_refinement` | `stutter_to_sim` | It gives the simulation itself: drop `refinement_to_sim` around it. |
| `stutter_act` | Removed | Write `observe project [ a ]` for one action, and `observe project xs` for a list. Where `project a` is `none` or `some b`, it computes under a line `unfolding filter_map` (from `std.List`). Where `project a` is unknown, the old proof by `refl` is refused: split on `project a` first. |
| `sim_id` | Changed | Give the observation after the system. |
| `sim_comp` | Changed | Call it as before. Both simulations must observe the middle system in the same way. |

### `Transition.IOA`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `Compose` | `compose` | |
| `project_left_refinement` | Changed | Call it as before. Its type names the projection, `restrict_act A`. |
| `project_right_refinement` | Changed | Call it as before. Its type names the projection, `restrict_act B`. |

### `Transition.Temporal`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `WeakFairness` | `StateWeakFairness` | |
| `StrongFairness` | `StateStrongFairness` | |
| `always_lift_iff` | Changed | It states both directions, and takes `P` and `σ` explicitly. `(always_lift_iff P σ).0` is the old statement. |

### `Network.Channel`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `FifoChannel` | `fifo_channel` | |
| `ReorderChannel` | `reorder_channel` | |
| `LossyChannel` | `lossy_channel` | |
| `AsyncChannel` | `async_channel` | |
| `ValidAsyncChannel` | `valid_async_channel` | |
| `SubBag` | `ListSubset` | |
| `remove_subbag` | `remove_list_subset` | |
| `fifo_refines_reorder`, `reorder_refines_lossy`, `lossy_refines_async`, `fifo_refines_async` | Changed | Call them as before. Their types say that both sides observe every action (`some`). |

### `Network.Crash`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `CrashStopLTS` | `crash_stop_lts` | |
| `RecoveryLTS` | `recovery_lts` | |
| `FencedLTS` | `fenced_lts` | |
| `FencedStep` | Changed | Token 0 is never granted, so a finite run from an initial state needs a `grant_token` before its first write or `install_fence`. |
| `f_enqueue` | Changed | Give `Granted s tok`, the pair of `1 ≤ tok` and `tok ≤ s.issued`, in place of the second alone. |
| `f_commit` | Changed | Give `Granted s tok` as the second argument, before `s.fence ≤ tok`. |
| `f_install` | Changed | Give `Granted s tok` in place of `tok ≤ s.issued`. |
| `FencedInv.pool_bounded` | `FencedInv.pool_granted` | It gives `Granted s tok`. The second part is the old bound. |

### `Time.HappensBefore`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `Concurrent` | Changed | Give a proof that the two events differ as the first part. The two old parts are now `.1` and `.2`. |

### `Time.VectorClock`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `fidge_mattern_iff` | `vc_rules_characterize_hb` | |
| `vc_incomparable_concurrent` | Changed | Give a proof that the two events differ, before the two proofs about the clocks. |

### `Time.BoundedClock`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `certified_interval` | Changed | Nothing. A line `unfolding certified_interval` in your module now computes its ends. |

### `Time.Lease`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `Lease.non_empty` | Changed | Prove `start < expiry`, not `start ≤ expiry`. There is no empty lease. |
| `LeaseGuard` | Changed | Give a pair: `l.start ≤ lower cal age`, and the old guard. |
| `lease_guard_sound` | Changed | Give the lease as the first argument. It concludes `LeaseValidAt l t`, whose second part is the old conclusion. |
| `lease_mutual_exclusion` | Changed | Put `inl` before the old proof of order, since either lease may come first. Both guards are now whole pairs: the first also needs `l₁.start ≤ lower cal₁ a₁`, and the second also needs `upper cal₂ a₂ < l₂.expiry`. |

### `Consistency.Linearizability`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `History` | Changed | Give a second field, `one_at_a_time`. For any two operations and a proof that their process numbers are equal, return `inl h`, where `h` proves that they are the same operation; `inr (inl h)`, where `h` proves that the first returned strictly before the second was invoked; or `inr (inr h)`, where `h` proves that the second returned strictly before the first was invoked. If their process numbers differ, refute the given proof. A history is refused if a process has two operations at once, or two that share only an endpoint, such as `[0, 1]` and `[1, 2]`: give the operations of one process disjoint intervals, and concurrent operations different process numbers. If you move an endpoint for this, check the operations of the other processes: two that were concurrent may now be ordered, and the history may no longer be linearizable. In 0.1 no definition or theorem read the process numbers. |
| `History.prog_ord`, `History.prog_real_time` | Removed | Drop both fields. Program order is `ProgramBefore`, read off the events. It relates one operation to another exactly when they are of one process and the first returned strictly before the second was invoked, so in a history it relates any two different operations of one process, one way or the other. In 0.1 a `prog_ord` could leave out such a pair, or relate operations of two processes. |
| `StrictTotalOrder` | Removed | An order of operations is now an injective numbering, `num : I → ℕ`. |
| `SeqConsistent`, `Linearizable` | Changed | Every operation has finitely many before it, and its pre-state is the initial state or the post-state of its immediate predecessor on the object, so some histories that 0.1 accepted are refused. Others can no longer be written: those where a process has two operations at once (see `History` above). `Linearizable` accepts no history that it refused in 0.1. Neither does `SeqConsistent`, unless the history's `prog_ord` related operations of two processes: a history is no longer held to that part of the order. |
| `ObjOrderValid` | Changed | Give a numbering in place of an order. |
| `ObjOrderValid.init_first`, `ObjOrderValid.adjacent_chain` | `ObjOrderValid.pre_source` | Say for each operation on the object where its pre-state comes from: the initial state, if it is the first, or the post-state of its immediate predecessor, which you name. |
| `SeqConsistent.ord`, `SeqConsistent.is_total` | `SeqConsistent.num`, `SeqConsistent.num_inj` | Give a numbering, and a proof that it is injective. |
| `SeqConsistent.respects_prog` | Changed | It is about `ProgramBefore`, not about an order that the history supplies, and it concludes `num i < num j`. |
| `Linearizable.ord`, `Linearizable.is_total` | `Linearizable.num`, `Linearizable.num_inj` | Give a numbering, and a proof that it is injective. |
| `Linearizable.respects_pt` | Changed | It concludes `num i < num j`. |
| `SeqConsistent.valid_obj`, `Linearizable.valid_obj`, `ObjLinearizable.valid` | Changed | They give `ObjOrderValid` for a numbering. In `ObjLinearizable` the numbering is `pt`. |
| `ObjLinearizable.pt_distinct` | Changed | Prove that equal points give equal operations, not that distinct operations have distinct points. |
| `linearizable_respects_rt` | Changed | It concludes `L.num i < L.num j`. |
| `obj_order_valid_congr` | Changed | It relates two numberings, not two orders. |
| `linearizability_local` | `locality_with_distinct_points` | Give after `oid` a bound, and a proof that every object's number is below it. |

### `Consistency.Axiomatic`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `Eventual` | `VisWithinAr` | |
| `Causal.eventual`, `SnapshotIsolation.eventual`, `Serializable.eventual`, `StrictSerializable.eventual` | `Causal.vis_in_ar`, `SnapshotIsolation.vis_in_ar`, `Serializable.vis_in_ar`, `StrictSerializable.vis_in_ar` | |
| `causal_implies_eventual` | `causal_implies_vis_within_ar` | |
| `eventual_vis_irrefl` | `vis_within_ar_irrefl` | |
| `eventual_vis_asym` | `vis_within_ar_asym` | |

### `Consistency.Store`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `EventualRead` | `StaleRead` | |
| `strong_implies_eventual` | `strong_implies_stale` | |
| `eventual_implies_lagging` | `stale_implies_lagging` | |

### `Algebra.Semilattice`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `CvRdtLTS` | `cvrdt_lts` | |
| `fold_join_subbag` | `fold_join_list_subset` | |
| `sec_convergence` | `fold_join_same_elements` | |

### `Algebra.PCM`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `ExclPCM` | `excl_pcm` | |

### `Algebra.Idempotency`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `DedupLTS` | `dedup_lts` | |
| `count_effects` | Changed | Nothing. A line `unfolding count_effects` in your module now opens its definition. |

### `Algebra.NetworkCalculus`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `bucket_step` | Changed | A cost above the refilled tokens is refused and spends nothing. In 0.1 it was spent whole. |
| `bucket_step_preserves` | Changed | Drop the last argument. It holds for every cost. |

### `Impossibility.Cap`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `AtomicRegSpec` | `atomic_reg_spec` | |
| `partitioned_history` | `write_then_read_history` | |
| `PartitionedAvailableProtocol` | Removed | It was two numbers and an assumed equality between them. Use one number. |
| `cap_impossibility` | `cap_two_history_lemma` | Give the value of the read in place of the record. |

### `Impossibility.Ambiguity`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `timeout_oracle_impossible` | Removed | Use `no_client_commit_oracle` from `Network.Rpc`, which has the same statement. |
| `no_exact_expiry_without_clock` | Removed | Nothing replaces it: its guard took no time, so it asked one Boolean to be both `true` and `false`. |

### `Impossibility.Calm`

| 0.1 | 0.2 | What to do |
|---|---|---|
| `calm_monotone_coordination_free` | `monotone_pred_holds_of_larger_fold` | After 0.2 it is in `Algebra.Semilattice`. See [Monotone predicates](#monotone-predicates). |
| `concurrent_overspend_witness` | Removed | Nothing replaces it: it was arithmetic about 6 and 10, tied to no definition. |

### `Theorems`

An index entry whose statement changed is not listed again here: it changed as its proof did in the tables above.

| 0.1 | 0.2 | What to do |
|---|---|---|
| `ioa_trace_pasting` | `ioa_exec_pasting` | |
| `fidge_mattern_iff` | `vc_rules_characterize_hb` | |
| `linearizability_local` | `locality_with_distinct_points` | See `Consistency.Linearizability`. |
| `sec_convergence` | `fold_join_same_elements` | |
| `calm_monotone_coordination_free` | `monotone_pred_holds_of_larger_fold` | |
| `cap_impossibility` | `cap_two_history_lemma` | See `Impossibility.Cap`. |
| `causal_implies_eventual` | Removed | Use `causal_implies_vis_within_ar` from `Consistency.Axiomatic`. |
| `causal_implies_ryw` | Removed | Use it from `Consistency.Axiomatic`. |
| `no_exact_expiry_without_clock` | Removed | See `Impossibility.Ambiguity`. |

### Examples and negative controls

These are in the repository, not in the npm package.

| 0.1 | 0.2 | What to do |
|---|---|---|
| `GCounterLat` | `gcounter_lat` | |
| `gcounter_sec_convergence` | `gcounter_fold_join_same_elements` | |
| `gcounter_threshold_coordination_free` | `gcounter_threshold_holds_of_larger_fold` | |
| `stale_local_read_refutes_linearizability` | `stale_read_after_write_is_not_linearizable` | Drop the first argument: the example now proves it. |
| `concrete_lease_exclusive` | Changed | Both guards are now whole pairs, as for `lease_mutual_exclusion`. |
| `bad_cap` | Changed | It claims that the read after the write returns 0. |
| `FalseEventualSer` | `FalseVisWithinArSer` | The module and its file. |
| `bad_eventual_is_ser` | `bad_vis_within_ar_is_ser` | |

## Worked examples (`examples/`)

- [`examples/src/Optimistic.antt`](https://github.com/zeroae/antt-distributed/blob/main/examples/src/Optimistic.antt) — Three pairs use `Theorems.serial_equivalence`, each with just one possible [§3.1](https://people.csail.mit.edu/tdanford/6830papers/kung-optimistic-methods.pdf#page=6) case. The second attempt reads 4 and increments it, replaces a whole object with 7, or publishes to a disjoint object first. The examples also check that a failed attempt contributes no write and that omitting a copied input can lose an update.
- [`examples/src/Auction.antt`](https://github.com/zeroae/antt-distributed/blob/main/examples/src/Auction.antt) — First completion at position 0 for a complete start, 2 for a sparse auction with only one of three ready bidders submitting initially, and 3 after a stale rejection and a newer read of the alternative. A two-person example loses one unit at nε = 1 and reaches an exact optimum after scaling.
- `examples/src/Matching.antt` — On a path of three edges weighing ½ each, the middle edge alone gives half the optimum. The two outer edges form a maximum matching of weight 1. On a graph with one positive edge and an isolated vertex, the empty prefix fails the bound and taking the edge attains the optimum.
- `examples/src/Hoepman.antt` — Crossed requests select one edge alongside an isolated node. A tied triangle selects the highest-ranked edge. On the path with weights 1, 2 and 3, a delayed drop makes an earlier request mutual and the two outer edges give weight 4.
- `examples/src/GCounter.antt` — The grow-only counter of two replicas as a complete state-based object, with its proof of the monotonic semilattice property and Theorem 1 applied to it. Each replica raises its own entry. In one execution, two updates are delivered at one replica, and this counter says 2 there. In the same execution, the counter whose caller names the entry says 1: convergence does not mean that the answer is right. "The count is at least `k`" is a monotone answer: when one replica reads it, so does every replica that has at least the same updates, and with eventual delivery every correct replica does from some later position on.
- `examples/src/BoundedCounter.antt` — In a run starting at −1, neither replica can spend a right in transit. After delivery the recipient can spend it once, even if the message arrives again. Two identical decrements on either side of a crash and recovery count separately, even when the writer sends nothing. The example also applies both safety theorems to an arbitrary run. In the three-replica run of SRDS Figure 2, rights of 5, 7 and 8 total 20. Adding the bound of 10 gives the value 30 at all three replicas, as the [companion report (§III.B)](https://arxiv.org/pdf/1503.09052#page=4) explains.
- `examples/src/LoadBalancing.antt` — Moving two units from `(4,0)` to get `(2,2)` preserves the total of four and lowers the sum of squares by eight. From `(3,0)`, only one unit can move. Both potentials fall by four at this fractional mean. On a path, `(3,0,0)` reaches `(2,1,0)` in one move and stops despite the gap of two between endpoints. Starting at `(4,0,0)`, the second token sent to the middle moves again to the right. Its height falls from three to two to one.
- `examples/src/FencedDedup.antt` — A finite deduplicated run where a repeated debit changes nothing, a finite fenced run that starts with a grant and refuses the old owner's write after a takeover, and escrow conservation, as three separate parts (no single execution joins them).
- `examples/src/TrueTimeCert.antt` — A 200 ppm clock: the width bound on concrete numbers, the computed ends of a certified interval, the order of two samples whose bounds do not overlap, a lease guard that passes, mutual exclusion of two leases that meet, and a rate-latency backlog bound.
- `examples/src/VirtualDelay.antt` — Both forms of the delay bound, including zero delay and the first deadline, and curves that admit a shift for each interval length but have no uniform finite bound.
- `examples/src/TandemService.antt` — Compose two service guarantees through a shared flow and check both orders of two unequal-rate servers at zero, at their combined latency and in the next two slots.
- `examples/src/TandemDelay.antt` — Servers `(R, T) = (4, 1)` and `(3, 2)` give a four-slot bound for `(r, b) = (2, 2)`, where a shift of three fails at duration one. For `(1, 5)` the formula gives five slots. A shift of four works for `gamma_curve` and fails at duration zero for `token_bucket_curve`.
- `examples/src/RegisterCap.antt` — Two register histories that are linearizable, a write and then a read of what was written, and a read alone of the initial value; one with a stale read after a write that returned, which is not linearizable; and one of a process that writes 1 and then reads the register, which nobody else writes, where sequential consistency gives 1.
- `examples/src/PendingWrite.antt` — Two histories of a register with a write that never returns. When the write is invoked before a read, the read may give the old value or the new one, and no other. That it may give the new one is proved in two ways: from the definition, and by linearization points, where the write has a point though it has no response. When the read returns the value before the write is invoked, the history is sequentially consistent and not linearizable: it is the history of Sela, Herlihy & Petrank (2021), which condition L2 as printed in 1990 accepts.
- `examples/src/WaitForLock.antt` — Two specifications of a lock with the same executions. In one a process may ask for the lock while another holds it, and waits; in the other nobody may ask then. Only the first has the history that ends with a process that waits. So a `SeqSpec` alone does not give the paper's set of histories, and a `PendingSpec` does.
- `examples/src/TwoRegisters.antt` — Two registers verified one at a time. A write to the first never returns, and another process reads the new value from it and then the initial value from the second. The part of the history on each register is proved linearizable by linearization points, and Theorem 1 of Herlihy and Wing gives the whole history.
- `examples/src/Reduction.antt` — At zero, V followed by P can execute and P followed by V cannot. After the releasing process goes round once, P can move right across V on the same semaphore. V can move left across a change to an ordinary variable. The initial prefix cannot witness a halt while V is enabled.
- `examples/src/LiptonEX1.antt` — In [EX1](https://scispace.com/pdf/reduction-a-method-of-proving-properties-of-parallel-3xbpg9s91h.pdf#page=3) both semaphores start at one. Each process takes one and blocks on the other. Making the first loop body indivisible removes the halt. Starting the block at the second acquisition instead preserves the halt with both semaphores zero, in both directions of (5).
- `examples/src/LiptonEX4.antt` — In [EX4](https://scispace.com/pdf/reduction-a-method-of-proving-properties-of-parallel-3xbpg9s91h.pdf#page=5) two loops transfer units between semaphores initially at zero and `N > 0`. The first reduction makes one loop’s P–V pair indivisible. For the second reduction, `left_after_reduction` shows that V in the other loop can still move left across that pair. After both reductions the sum stays at `N`, so some transfer is always enabled. Theorem 2 rules out a halt in the original program, even though the sum there can drop to `N − 1` between P and V.
- `examples/src/Door.antt` — A door that a push may open or leave shut. On a run that is weakly fair to the pushes that open it, WF1 proves that it opens at last.
- `examples/src/Lock.antt` — A lock that the others take and give back while one process waits to enter. On one run that is weakly fair to every action the process never enters. On a run that is strongly fair to its entry, and weakly fair to the others, it gets in.
- `examples/src/CrashBeforeSend.antt` — Why "correct" is not read as the paper prints it, "non-crashed" at one moment. A replica makes an update and crashes for ever before it sends anything. Every channel works. With the printed reading eventual delivery fails, and as the library defines it, it holds.
- `examples/src/TrivialAlgorithms.antt` — The two trivial algorithms of Gilbert & Lynch (2002) for a register, over any network. The one that ignores every request is linearizable in every run. The one that always answers with the initial value (`eager` of `Impossibility.SingleValue`) is available in every fair run, whatever is lost. So neither property is empty. By the CAP theorem the first is not available (`silent_not_available`), and the second is not linearizable, not even in the fair runs in which no message is lost (`eager_not_linearizable`). For a register with one value, some algorithm has both properties (`unit_register`).
- `examples/src/Figure13.antt` — Figure 13 of Mattern (1989), a computation of four processes. The clocks that the figure prints follow the clock rule with increment 1, so they are the ones that the library computes. From two of them, one entry shows that an event happens before another, and two others show that their events are independent. The vector (0, 1, 0, 1) is a possible time, and so the time of a consistent cut, and (1, 3, 0, 0) is not.

## Not yet

- Backward simulations and prophecy variables (Lynch & Vaandrager 1995; Abadi & Lamport 1991).
- FLP impossibility for asynchronous consensus with one crash fault (Fischer, Lynch & Paterson 1985).
- Consensus algorithms (Paxos / Raft / PBFT safety and quorum intersection theorems).
- In the classical library: König's lemma.
- Operation-based CRDTs (CmRDTs) over causal broadcast channels.
- Service-specific overlays (`antt-aws` / `smithy-antt`) built on top of the main library.
