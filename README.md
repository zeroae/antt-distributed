# `antt-distributed`

Foundational mathematics of distributed systems in AnTT, built directly on AnTT's bundled `std` and `native` libraries with **zero axioms** (`"native-extensions": ["nat"]` only).

Follows the library layout and conventions of AnTT's standard libraries (`antt/lib`, `antt/lib/reals`, `antt/lib/solver` in `anthropics/rattle`): a single project file (`antt-project.json`, naming the library `distributed`), a master theorem index at [`src/Theorems.antt`](src/Theorems.antt), worked consumer examples in [`examples/`](examples/src/Lib.antt), and machine-checked negative controls in [`negative-control/`](negative-control/src/Lib.antt).

Read [`src/Theorems.antt`](src/Theorems.antt) first for the exact statement of every headline theorem.

## Checking

```sh
./check.sh
```

Or run AnTT directly:

```sh
npx -y @zeroae/antt check --no-cache src
(cd examples && npx -y @zeroae/antt check --no-cache src)
```

Every module in `src/` and `examples/src/` is admitted in full with zero holes, zero warnings, and zero axioms. Every module in `negative-control/src/False*.antt` must be refused with the error its first line names (`-- expect: reject [<Kind>] <declaration>`) and no other. A control shows that the checker refuses one wrong proof of a false claim; it does not show that the claim has no proof.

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

**Portable `.antt/pkg/<name>` mount (proposed, not available yet):** see [`docs/npm-packaging.md`](docs/npm-packaging.md) for what the `@zeroae/antt` launcher still lacks.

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

See [`docs/npm-packaging.md`](docs/npm-packaging.md) for the full `1 + 2` `.antt/pkg` specification, staging (`npm run build:npm`), and end-to-end verification (`npm run test:npm`).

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
from distributed.Transition.IOA use Compatible, Compose, IOA, compose_exec_pasting
from distributed.Consistency.Axiomatic use AbstractExec, StrictSerializable, ser_implies_si, strict_ser_implies_ser
from distributed.Algebra.Semilattice use JoinSemilattice, fold_join, sec_convergence
```

## Module inventory

Modules are organized into six academic layers, in dependency order. The names follow the literature. Several statements are narrower than the theorems they are named after: [What the theorems say, and what they do not](#what-the-theorems-say-and-what-they-do-not) lists each gap.

### `Theorems`

Master summary of 35 headline theorems across all six layers, stating each theorem explicitly and linking it to its proof module (mirroring `reals.Theorems` in `anthropics/rattle`).

### Layer 1 — `Transition`: Operational Semantics, Composition & Refinement

- `Transition.LTS` — Labeled transition systems (`LTS`), finite executions (`Exec`), reachability (`Reachable`), trace prefix closure (`trace_prefix_closed`), inductive invariants (`invariant_sound`), relative induction (`invariant_strengthen`), and Abadi–Lamport history-variable augmentation (`HistoryLTS`, `history_invariant`). After Keller (1976), Lynch (1996), and Abadi & Lamport (1991).
- `Transition.Simulation` — Forward simulations in which the simulation itself picks the action map (`ForwardSim`, field `map_act`), execution lifting (`forward_sim_exec`), trace inclusion under that map (`forward_sim_trace`), invariant transfer (`forward_sim_invariant`), reflexivity/transitivity (`sim_id`, `sim_comp`), Abadi–Lamport refinement mappings (`RefinementMap`), and stuttering/erasure refinements (`StutterRefinement`, `stutter_invariant_transfer`). After Lynch & Vaandrager (1995).
- `Transition.IOA` — Input/Output Automata (`IOA`) with input-enabledness, signature compatibility (`Compatible`), parallel composition (`Compose`), left/right stuttering projections (`project_left_refinement`, `project_right_refinement`), compositional invariant lifting (`compose_invariant_left`, `compose_invariant_right`), and **execution pasting** (`compose_exec_pasting`): executions of the two components over their parts of one action sequence paste into an execution of `Compose A B`. After Lynch & Tuttle (1987, 1989).
- `Transition.Temporal` — Infinite behaviors (`Behavior`), `Always`, `Eventually`, `LeadsTo`, `InfinitelyOften`, `EventuallyAlways`, stuttering-invariant runs (`StutterRun`), stuttering invariance of safety (`stutter_run_invariant`), `leads_to_trans`, weak and strong fairness over state predicates (`WeakFairness`, `StrongFairness`, `sf_implies_wf`), constructive WF1 refutation (`wf_refutes_forever`), and Floyd / Manna–Pnueli well-founded progress (`leads_to_variant`). After Lamport (1994) and Manna & Pnueli (1995).

### Layer 2 — `Network`: Channels, Failures & Ambiguous RPCs

- `Network.Channel` — Inductive membership (`InList`), single-occurrence removal (`Remove`), element inclusion (`SubBag`, which ignores multiplicity), and four channel models: `FifoChannel`, `ReorderChannel`, `LossyChannel`, and `AsyncChannel` (loss + duplication + reordering, no forgery). Builds a forward simulation for each step of the chain `FifoChannel → ReorderChannel → LossyChannel → AsyncChannel` and their composite (`fifo_refines_reorder`, `reorder_refines_lossy`, `lossy_refines_async`, `fifo_refines_async`), and proves the authenticated no-forgery invariant (`async_no_forgery`). After Lynch (1996) Ch. 14 and Wilcox et al. (Verdi, PLDI 2015).
- `Network.Crash` — Crash-stop wrapper (`CrashStopLTS`, `crashed_cannot_step`), crash-recovery nodes separating durable and volatile state with monotonic boot incarnations (`RecoveryLTS`, `boot_monotone`), and monotonic fencing storage over an adversarial asynchronous network (`FencedLTS`, `fence_monotone`, `fenced_invariant`, **Monotonic Fencing Exclusion Theorem** `stale_token_excluded`). After Lynch (1996) and Kleppmann (2016).
- `Network.Rpc` — Request/response semantics separating `ServerEffect` (`committed`, `rejected`, `not_executed`) from `ClientObs` (`ack`, `nack`, `timeout`) across the five canonical network outcomes (`RpcOutcome`). Proves `ack_certifies_commit`, `nack_certifies_unchanged`, `timeout_is_ambiguous`, and `no_client_commit_oracle`: the lost-reply ambiguity of Gray (1978).

### Layer 3 — `Time`: Logical Time, Physical Uncertainty & Leases

- `Time.HappensBefore` — Abstract event systems (`EventSystem`), transitive happens-before (`HappensBefore`), concurrency (`Concurrent`), Lamport's Clock Condition, **Lamport's Clock Theorem** (`lamport_clock_theorem`), acyclicity/asymmetry (`hb_irreflexive`, `hb_asymmetric`), and Lamport's tie-broken order (`LamportTotal`, `lamport_total_extends_hb`): a strict order that extends happens-before. After Lamport (1978).
- `Time.VectorClock` — Vector clocks (`VC = ℕ → ℕ`), `vc_tick`, `vc_join`, pointwise partial order and join-semilattice laws (`vc_join_lub`, `vc_join_comm`, `vc_join_assoc`, `vc_join_idem`), strict advance on local ticks and message receipt (`vc_tick_lt`, `vc_receive_dom_local`, `vc_receive_dom_msg`), and the **Fidge–Mattern characterization** `a ≺ b ↔ V(a) < V(b)` (`fidge_mattern_iff`, `vc_incomparable_concurrent`) for any clock assignment that satisfies `VectorClockRules`. After Fidge (1988) and Mattern (1989).
- `Time.BoundedClock` — Closed physical intervals (`Interval`), TrueTime external consistency ordering (`truetime_order_sound`), drift-bounded local calibrations (`Calibration`, `radius`, `lower`, `upper`, `ValidSample`, `sample_sound`), two-sample commit certification (`certify_commit`, `certify_window`), and the **commit-interval width bound** `upper₂ - lower₁ ≤ (t_obs - t_sub) + 2 r₁ + 2 r₂` (`certified_width_bound`). After Marzullo & Owicki (1983), Corbett et al. (Spanner TrueTime, OSDI 2012), and Kaynar et al. (Timed I/O Automata).
- `Time.Lease` — Bounded-clock lease guards (`LeaseGuard`, `lease_guard_sound`), the **Gray–Cheriton Lease Mutual Exclusion Theorem** (`lease_mutual_exclusion`), and nondeterministic delayed-deletion TTL semantics (`TtlStep`, `ttl_safe_before_expiry`, `ttl_ambiguous_after_expiry`, `bounded_idempotency_protected`). After Gray & Cheriton (1989).

### Layer 4 — `Consistency`: Histories, Linearizability & Axiomatic Isolation

- `Consistency.History` — Operation intervals (`OpEvent`), strict real-time precedence (`RealTimeBefore`, `rt_irrefl`, `rt_trans`, `rt_asym`), sequential object specifications (`SeqSpec`), and prefix-closed sequential executions (`SeqExec`, `seq_exec_prefix`). After Herlihy & Wing (1990).
- `Consistency.Linearizability` — Concurrent histories (`History`), strict total orders (`StrictTotalOrder`), sequential validity (`ObjOrderValid`), sequential consistency (`SeqConsistent`), linearizability by linearization points (`Linearizable`), **`linearizable_implies_sc`**, and a **locality theorem** (`linearizability_local`): per-object witnesses with distinct linearization points compose into a global one. After Lamport (1979) and Herlihy & Wing (1990).
- `Consistency.Axiomatic` — Abstract executions (`AbstractExec` with `so`, `vis`, `ar`, `rt`, `conflict`) and a machine-checked implication hierarchy between constraints on those relations:
  `StrictSerializable ⇒ Serializable ⇒ SnapshotIsolation ⇒ Causal`, and from `Causal` each of `ReadYourWrites`, `MonotonicReads` and `Eventual`. `ReadYourWrites ∧ MonotonicReads` does not imply `Eventual`.
  After Burckhardt (2014) and Cerone, Bernardi & Gotsman (CONCUR 2015).
- `Consistency.Store` — Versioned key-value histories (`StoreHistory`), `StrongRead`, `EventualRead`, `SnapshotPairRead`, `BatchPairRead`, `LaggingRead`, inclusions (`strong_implies_eventual`, `snapshot_implies_batch`, `eventual_implies_lagging`), freshness (`strong_read_observes_committed`), and separation witnesses (`batch_read_fractured_witness`, `lagging_absence_does_not_exclude`).

### Layer 5 — `Algebra`: Coordination-Free State, Ownership, Deduplication & Rate

- `Algebra.Semilattice` — Bounded join-semilattices (`JoinSemilattice`), induced partial order, list folding (`fold_join`), **join convergence** (`sec_convergence`: two lists with the same elements have the same join, the algebraic core of strong eventual consistency), and inflationary CvRDT execution monotonicity (`CvRdtLTS`, `cvrdt_monotone`). After Shapiro, Preguiça, Baquero & Zawirski (SSS 2011).
- `Algebra.PCM` — Partial Commutative Monoids (`PCM`), compatibility (`Compat`), frame-preserving updates (`FramePreserving`), exclusive ownership (`ExclPCM`, `excl_no_double_ownership`, `excl_update_fpu`), and escrow / bounded-counter conservation laws (`EscrowState`, `Conserved`, `escrow_local_spend_conserved`, `escrow_settle_conserved`). After Calcagno, O'Hearn & Yang (LICS 2007), O'Neil (1986), and Balegas et al. (EuroSys 2015).
- `Algebra.Idempotency` — Idempotent operations (`IsIdempotent`, `idempotent_iterate`) and the Verdi-style at-most-once deduplication wrapper (`DedupLTS`, `dedup_seen_monotone`, `dedup_replay_noop`, **At-Most-Once Execution Theorem** `dedup_at_most_once`). After Wilcox et al. (Verdi, PLDI 2015).
- `Algebra.NetworkCalculus` — Discrete deterministic network calculus: cumulative flows (`Flow`), arrival curves (`HasArrivalCurve`), min-plus service curves (`HasServiceCurve`), **Backlog Bound Theorem** (`backlog_bound`), **Rate-Latency Token-Bucket Backlog Formula** `A(t) - D(t) ≤ b + r * T` (`rate_latency_backlog`), and discrete leaky-bucket state-machine soundness for guarded debits (`bucket_step_preserves`). After Le Boudec & Thiran (2001).

### Layer 6 — `Impossibility`: Lower Bounds & Separation Theorems

- `Impossibility.Cap` — The two-history core of the **CAP** argument (`cap_impossibility`): a read of an atomic register that returns the same value alone and after a completed `write 1` cannot be linearizable in both histories. The library does not model nodes, messages, partitions or availability. After Gilbert & Lynch (SIGACT News 2002).
- `Impossibility.Ambiguity` — Observability limits: `timeout_oracle_impossible` (`no_client_commit_oracle` under another name), `no_exact_expiry_without_clock` (a guard that takes no time argument cannot answer differently before and after an expiry), and `lagging_read_cannot_certify_absence`.
- `Impossibility.Calm` — The monotone half of the **CALM** intuition: a monotone predicate that holds of the join of some updates holds of the join of any superset (`calm_monotone_coordination_free`), and a predicate with a conflict witness is not monotone (`conflict_refutes_monotonicity`, `concurrent_overspend_witness`). After Hellerstein / Ameloot, Neven & Van den Bussche (JACM 2013).

## What the theorems say, and what they do not

Every statement below is checked. What is listed is the distance between a statement and the theorem it is named after. Version 0.2.0 is planned to close these gaps; until then, build on the statements, not the names.

- **Refinement (`ForwardSim`, `fifo_refines_async`).** A `ForwardSim M₁ M₂` chooses its own `map_act`, so its type says only that `M₂` can follow `M₁` under some map. With a map that erases every action, any system simulates into any other that has an initial state, and `ForwardSim (AsyncChannel M) (FifoChannel M)` is inhabited too. The channel simulations use the identity map, but they are shut definitions, so a consumer cannot use that fact.
- **Execution pasting (`compose_exec_pasting`, `ioa_trace_pasting`).** It pastes executions over one full action sequence of the composition, internal actions included and already interleaved. Lynch and Tuttle's theorem is about external traces: nothing here hides internal actions (`is_external` is unused), and the proof does not use `Compatible`.
- **Fairness (`WeakFairness`, `StrongFairness`).** `En` and `Taken` are predicates on states. Nothing ties them to an `LTS` or says that an action occurred.
- **Fencing (`FencedLTS`).** Token 0 counts as issued from the start, so a write with token 0 can commit before any `grant_token`.
- **Timeout ambiguity (`no_client_commit_oracle`, `timeout_oracle_impossible`).** A one-step indistinguishability argument: a lost reply and a lost request look the same to the client. The knowledge-theoretic results of Halpern & Moses (1990) are not formalized.
- **Lamport's order (`LamportTotal`).** Irreflexive, transitive, and an extension of happens-before. It is total only when clock value and process id together tell events apart, which is neither assumed nor proved. `Concurrent a a` holds for every event that does not precede itself.
- **Fidge–Mattern (`fidge_mattern_iff`).** `VectorClockRules` assumes both directions: `vc_local` and `vc_msg` give `a ≺ b → V(a) < V(b)`, and the field `vc_past_complete` is the converse. The library does not show that clocks built with `vc_tick` and `vc_join` over an execution satisfy the rules.
- **Width bound (`certified_width_bound`).** An upper bound; no example shows it is attained. Its hypothesis `radius cal₁ a₁ ≤ display cal₁ a₁` is not needed.
- **Leases (`Lease`, `LeaseGuard`).** `non_empty` is `start ≤ expiry`, which admits the empty lease `[t, t)`. `LeaseGuard` checks the expiry only, not the start.
- **Linearizability and sequential consistency (`Linearizable`, `SeqConsistent`).** The index type may be infinite and the order need not have a first event. `ObjOrderValid` constrains the first event and adjacent pairs only, so over an order that descends forever a read may return a value nobody wrote. A history supplies its own `prog_ord`, which is not derived from `proc`: one that leaves it empty puts no per-process constraint on `SeqConsistent`.
- **Locality (`linearizability_local`).** It needs `ObjLinearizable` for each object, which demands distinct linearization points for distinct events (`pt_distinct`). A linearizable one-object history whose operations must share an instant has no such witness, so the theorem covers fewer histories than Herlihy and Wing's.
- **Axiomatic models (`AbstractExec`).** An abstract execution has relations and no operations or return values, so each model is a constraint on `so`, `vis`, `ar` and `rt`. `Eventual` is `vis ⊆ ar` alone: it says nothing about convergence or about every write becoming visible. `causal_implies_eventual` and `causal_implies_ryw` are field projections.
- **Stores (`EventualRead`).** A read may return any version at or before its return time, forever. Nothing bounds the staleness.
- **Join convergence (`sec_convergence`).** A fact about folding lists. It is not stated about executions of `CvRdtLTS`.
- **Token bucket (`bucket_step`).** Subtraction stops at 0: a debit above the available tokens books its whole cost in `spent`. `bucket_step_preserves` covers guarded debits only.
- **CAP (`cap_impossibility`).** `PartitionedAvailableProtocol` is two numbers and an assumed equality between them. That a partitioned node cannot tell the two runs apart is the assumption, not a result.
- **Expiry (`no_exact_expiry_without_clock`).** The guard takes no time argument, so the hypothesis asks one Boolean to be both `true` and `false`.
- **CALM (`calm_monotone_coordination_free`).** There is no model of a distributed program or of coordination. `concurrent_overspend_witness` is the arithmetic fact `6 ≤ 10`, `6 ≤ 10`, `¬ (12 ≤ 10)`.
- **Shut definitions.** `certified_interval`, `count_effects`, `sim_id`, `sim_comp` and the channel simulations cannot be unfolded outside their modules and export no equations. A consumer can name them and use the lemmas about them, but cannot compute with them.
- **Negative controls.** Each shows that the checker refuses one wrong proof of a false claim, not that the claim has no proof.

## Worked examples (`examples/`)

- `examples/src/GCounter.antt` — Grow-only counter CvRDT: join convergence and a monotone threshold predicate.
- `examples/src/FencedDedup.antt` — Instantiates at-most-once deduplication, monotonic leader fencing, and escrow conservation, as three separate lemmas (no single execution joins them).
- `examples/src/TrueTimeCert.antt` — Concrete 200 ppm clock certification width bound, lease handover mutual exclusion, and rate-latency backlog bound.
- `examples/src/RegisterCap.antt` — Positive linearizability proof of an atomic register trace alongside an instance of the two-history CAP argument.

## Not yet

- Backward simulations and prophecy variables (Lynch & Vaandrager 1995; Abadi & Lamport 1991).
- FLP impossibility for asynchronous consensus with one crash fault (Fischer, Lynch & Paterson 1985).
- Consensus algorithms (Paxos / Raft / PBFT safety and quorum intersection theorems).
- Classical liveness extension (`distributed-classical`, opt-in under `lem` for full temporal WF1/SF1 and König's lemma).
- Operation-based CRDTs (CmRDTs) over causal broadcast channels and delay bounds (`D(t) ≥ A(t - d)`) in Network Calculus.
- Service-specific overlays (`antt-aws` / `smithy-antt`) built on top of this core.
