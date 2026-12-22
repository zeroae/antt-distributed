# `antt-distributed`

Foundational mathematics of distributed systems in AnTT, built directly on AnTT's bundled `std`, `native`, and `solver` libraries with **zero axioms** (`"native-extensions": ["nat"]` only).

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

Every module in `src/` and `examples/src/` is admitted in full with zero holes, zero warnings, and zero axioms. Every module in `negative-control/src/False*.antt` must be refused.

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

**Portable `.antt/pkg/<name>` mount (with launcher discovery from `package.json#antt`):**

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

Modules are organized into six academic layers, in dependency order.

### `Theorems`

Master summary of 35 headline theorems across all six layers, stating each theorem explicitly and linking it to its proof module (mirroring `reals.Theorems` in `anthropics/rattle`).

### Layer 1 — `Transition`: Operational Semantics, Composition & Refinement

- `Transition.LTS` — Labeled transition systems (`LTS`), finite executions (`Exec`), reachability (`Reachable`), trace prefix closure (`trace_prefix_closed`), inductive invariants (`invariant_sound`), relative induction (`invariant_strengthen`), and Abadi–Lamport history-variable augmentation (`HistoryLTS`, `history_invariant`). After Keller (1976), Lynch (1996), and Abadi & Lamport (1991).
- `Transition.Simulation` — Action-homomorphic forward simulations (`ForwardSim`), execution lifting (`forward_sim_exec`), trace inclusion (`forward_sim_trace`), invariant transfer (`forward_sim_invariant`), reflexivity/transitivity (`sim_id`, `sim_comp`), Abadi–Lamport refinement mappings (`RefinementMap`), and stuttering/erasure refinements (`StutterRefinement`, `stutter_invariant_transfer`). After Lynch & Vaandrager (1995).
- `Transition.IOA` — Input/Output Automata (`IOA`) with input-enabledness, signature compatibility (`Compatible`), parallel composition (`Compose`), left/right stuttering projections (`project_left_refinement`, `project_right_refinement`), compositional invariant lifting (`compose_invariant_left`, `compose_invariant_right`), and the **Lynch–Tuttle Trace Pasting Theorem** (`compose_exec_pasting`). After Lynch & Tuttle (1987, 1989).
- `Transition.Temporal` — Infinite behaviors (`Behavior`), `Always`, `Eventually`, `LeadsTo`, `InfinitelyOften`, `EventuallyAlways`, stuttering-invariant runs (`StutterRun`), stuttering invariance of safety (`stutter_run_invariant`), `leads_to_trans`, weak and strong fairness (`WeakFairness`, `StrongFairness`, `sf_implies_wf`), constructive WF1 refutation (`wf_refutes_forever`), and Floyd / Manna–Pnueli well-founded progress (`leads_to_variant`). After Lamport (1994) and Manna & Pnueli (1995).

### Layer 2 — `Network`: Channels, Failures & Ambiguous RPCs

- `Network.Channel` — Inductive membership (`InList`), single-occurrence removal (`Remove`), subbag inclusion (`SubBag`), and the four-level network channel hierarchy: `FifoChannel`, `ReorderChannel`, `LossyChannel`, and `AsyncChannel` (loss + duplication + reordering, no forgery). Proves the complete refinement chain **`FifoChannel ⊑ ReorderChannel ⊑ LossyChannel ⊑ AsyncChannel`** (`fifo_refines_async`) and the authenticated no-forgery invariant (`async_no_forgery`). After Lynch (1996) Ch. 14 and Wilcox et al. (Verdi, PLDI 2015).
- `Network.Crash` — Crash-stop wrapper (`CrashStopLTS`, `crashed_cannot_step`), crash-recovery nodes separating durable and volatile state with monotonic boot incarnations (`RecoveryLTS`, `boot_monotone`), and monotonic fencing storage over an adversarial asynchronous network (`FencedLTS`, `fence_monotone`, `fenced_invariant`, **Monotonic Fencing Exclusion Theorem** `stale_token_excluded`). After Lynch (1996) and Kleppmann (2016).
- `Network.Rpc` — Request/response semantics separating `ServerEffect` (`committed`, `rejected`, `not_executed`) from `ClientObs` (`ack`, `nack`, `timeout`) across the five canonical network outcomes (`RpcOutcome`). Proves `ack_certifies_commit`, `nack_certifies_unchanged`, `timeout_is_ambiguous`, and `no_client_commit_oracle`. After Gray (1978) and Halpern & Moses (1990).

### Layer 3 — `Time`: Logical Time, Physical Uncertainty & Leases

- `Time.HappensBefore` — Abstract event systems (`EventSystem`), transitive happens-before (`HappensBefore`), concurrency (`Concurrent`), Lamport's Clock Condition, **Lamport's Clock Theorem** (`lamport_clock_theorem`), acyclicity/asymmetry (`hb_irreflexive`, `hb_asymmetric`), and Lamport's strict total-order extension (`LamportTotal`, `lamport_total_extends_hb`). After Lamport (1978).
- `Time.VectorClock` — Vector clocks (`VC = ℕ → ℕ`), `vc_tick`, `vc_join`, pointwise partial order and join-semilattice laws (`vc_join_lub`, `vc_join_comm`, `vc_join_assoc`, `vc_join_idem`), strict advance on local ticks and message receipt (`vc_tick_lt`, `vc_receive_dom_local`, `vc_receive_dom_msg`), and the **Fidge–Mattern Causality Isomorphism Theorem** (`fidge_mattern_iff`, `vc_incomparable_concurrent`). After Fidge (1988) and Mattern (1989).
- `Time.BoundedClock` — Closed physical intervals (`Interval`), TrueTime external consistency ordering (`truetime_order_sound`), drift-bounded local calibrations (`Calibration`, `radius`, `lower`, `upper`, `ValidSample`, `sample_sound`), two-sample commit certification (`certify_commit`, `certify_window`), and the **Sharp Commit-Interval Width Bound** `upper₂ - lower₁ ≤ (t_obs - t_sub) + 2 r₁ + 2 r₂` (`certified_width_bound`). After Marzullo & Owicki (1983), Corbett et al. (Spanner TrueTime, OSDI 2012), and Kaynar et al. (Timed I/O Automata).
- `Time.Lease` — Bounded-clock lease guards (`LeaseGuard`, `lease_guard_sound`), the **Gray–Cheriton Lease Mutual Exclusion Theorem** (`lease_mutual_exclusion`), and nondeterministic delayed-deletion TTL semantics (`TtlStep`, `ttl_safe_before_expiry`, `ttl_ambiguous_after_expiry`, `bounded_idempotency_protected`). After Gray & Cheriton (1989).

### Layer 4 — `Consistency`: Histories, Linearizability & Axiomatic Isolation

- `Consistency.History` — Operation intervals (`OpEvent`), strict real-time precedence (`RealTimeBefore`, `rt_irrefl`, `rt_trans`, `rt_asym`), sequential object specifications (`SeqSpec`), and prefix-closed sequential executions (`SeqExec`, `seq_exec_prefix`). After Herlihy & Wing (1990).
- `Consistency.Linearizability` — Concurrent histories (`History`), strict total orders (`StrictTotalOrder`), sequential validity (`ObjOrderValid`), Lamport Sequential Consistency (`SeqConsistent`), Herlihy–Wing Linearizability (`Linearizable`), **`linearizable_implies_sc`**, and the **Herlihy–Wing Locality / Composability Theorem** (`linearizability_local`). After Lamport (1979) and Herlihy & Wing (1990).
- `Consistency.Axiomatic` — Abstract executions (`AbstractExec` with `so`, `vis`, `ar`, `rt`, `conflict`) and the complete machine-checked consistency/isolation implication hierarchy:
  `StrictSerializable ⇒ Serializable ⇒ SnapshotIsolation ⇒ Causal ⇒ (ReadYourWrites ∧ MonotonicReads) ⇒ Eventual`.
  After Burckhardt (2014) and Cerone, Bernardi & Gotsman (CONCUR 2015).
- `Consistency.Store` — Versioned key-value histories (`StoreHistory`), `StrongRead`, `EventualRead`, `SnapshotPairRead`, `BatchPairRead`, `LaggingRead`, inclusions (`strong_implies_eventual`, `snapshot_implies_batch`, `eventual_implies_lagging`), freshness (`strong_read_observes_committed`), and separation witnesses (`batch_read_fractured_witness`, `lagging_absence_does_not_exclude`).

### Layer 5 — `Algebra`: Coordination-Free State, Ownership, Deduplication & Rate

- `Algebra.Semilattice` — Bounded join-semilattices (`JoinSemilattice`), induced partial order, list folding (`fold_join`), **Strong Eventual Consistency (SEC) Convergence Theorem** (`sec_convergence`), and inflationary CvRDT execution monotonicity (`CvRdtLTS`, `cvrdt_monotone`). After Shapiro, Preguiça, Baquero & Zawirski (SSS 2011).
- `Algebra.PCM` — Partial Commutative Monoids (`PCM`), compatibility (`Compat`), frame-preserving updates (`FramePreserving`), exclusive ownership (`ExclPCM`, `excl_no_double_ownership`, `excl_update_fpu`), and escrow / bounded-counter conservation laws (`EscrowState`, `Conserved`, `escrow_local_spend_conserved`, `escrow_settle_conserved`). After Calcagno, O'Hearn & Yang (LICS 2007), O'Neil (1986), and Balegas et al. (EuroSys 2015).
- `Algebra.Idempotency` — Idempotent operations (`IsIdempotent`, `idempotent_iterate`) and the Verdi-style at-most-once deduplication wrapper (`DedupLTS`, `dedup_seen_monotone`, `dedup_replay_noop`, **At-Most-Once Execution Theorem** `dedup_at_most_once`). After Wilcox et al. (Verdi, PLDI 2015).
- `Algebra.NetworkCalculus` — Discrete deterministic network calculus: cumulative flows (`Flow`), arrival curves (`HasArrivalCurve`), min-plus service curves (`HasServiceCurve`), **Backlog Bound Theorem** (`backlog_bound`), **Rate-Latency Token-Bucket Backlog Formula** `A(t) - D(t) ≤ b + r * T` (`rate_latency_backlog`), and discrete leaky-bucket state-machine soundness (`bucket_step_preserves`). After Le Boudec & Thiran (2001).

### Layer 6 — `Impossibility`: Lower Bounds & Separation Theorems

- `Impossibility.Cap` — Formal proof of the **CAP Theorem** (`cap_impossibility`): no available partitioned two-node read/write register can simultaneously linearize both a solo-read run and a partitioned write-then-read run. After Gilbert & Lynch (SIGACT News 2002).
- `Impossibility.Ambiguity` — Epistemic/observability impossibilities: `timeout_oracle_impossible` (Halpern & Moses 1990), `no_exact_expiry_without_clock` (no state-only guard can enforce exact physical commit expiry), and `lagging_read_cannot_certify_absence`.
- `Impossibility.Calm` — **CALM Principle**: monotone predicates on a join-semilattice are coordination-free (`calm_monotone_coordination_free`); non-monotone conflicts refute monotonicity (`conflict_refutes_monotonicity`, `concurrent_overspend_witness`). After Hellerstein / Ameloot, Neven & Van den Bussche (JACM 2013).

## Worked examples (`examples/`)

- `examples/src/GCounter.antt` — Grow-only counter CvRDT proving SEC convergence and coordination-free threshold detection.
- `examples/src/FencedDedup.antt` — Composes at-most-once deduplication, monotonic leader fencing, and escrow conservation.
- `examples/src/TrueTimeCert.antt` — Concrete 200 ppm clock certification width bound, lease handover mutual exclusion, and rate-latency backlog bound.
- `examples/src/RegisterCap.antt` — Positive linearizability proof of an atomic register trace alongside a CAP impossibility instantiation.

## Not yet

- Backward simulations and prophecy variables (Lynch & Vaandrager 1995; Abadi & Lamport 1991).
- FLP impossibility for asynchronous consensus with one crash fault (Fischer, Lynch & Paterson 1985).
- Consensus algorithms (Paxos / Raft / PBFT safety and quorum intersection theorems).
- Classical liveness extension (`distributed-classical`, opt-in under `lem` for full temporal WF1/SF1 and König's lemma).
- Operation-based CRDTs (CmRDTs) over causal broadcast channels and delay bounds (`D(t) ≥ A(t - d)`) in Network Calculus.
- Service-specific overlays (`antt-aws` / `smithy-antt`) built on top of this core.
