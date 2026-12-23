# Distributed systems in AnTT

A library of known theorems on distributed systems, stated and proved in the proof checker AnTT.

## Language

### Theorems and libraries

**Original theorem**:
A theorem as the paper it is cited from states it: the same hypotheses, the same conclusion, and the same finite or infinite runs.
_Avoid_: Full theorem, real theorem

**Main library**:
The library `distributed`. It accepts no axiom.
_Avoid_: Core, base library

**Classical library**:
The library that builds on the **Main library** and accepts excluded middle. It holds each **Original theorem** that needs excluded middle.
_Avoid_: Classical extension, liveness extension

### Runs

**Run**:
An infinite sequence of states of a transition system that starts in an initial state, where each step is an action or a **Pause**. It is finite when it only pauses from some position on.
_Avoid_: Execution, behavior, stuttering run

**Pause**:
A step of a **Run** in which nothing acts and the state stays the same. An action that leaves the state unchanged is not a pause.
_Avoid_: Stutter, idle step

**Unpaused run**:
A **Run** with no **Pause** before its last action, which is the form of run that the papers use.
_Avoid_: Compact run, paper run

### Fairness

**Transition**:
An old state, an action and a new state that the action can lead to. A **Pause** is not a transition.
_Avoid_: Step, move

**Enabled**:
Said of a set of **Transitions** in a state: one of them starts there.
_Avoid_: Possible, ready

**Weak fairness**:
What a **Run** owes a set of **Transitions**: from every position on, one of them is later taken, or the set is at some later position not **Enabled**.
_Avoid_: Justice, state weak fairness

**Strong fairness**:
What a **Run** owes a set of **Transitions**: from every position on, one of them is later taken, or the set is not **Enabled** from some later position on. It implies **Weak fairness**.
_Avoid_: Compassion, state strong fairness

**Fair extension**:
A **Run** that begins with a given finite run and is fair to every one of a countable family of sets of **Transitions**.
_Avoid_: Completion, fair continuation

### Networks

**Algorithm**:
What the nodes of a network do. In each state a node can name a step of its own that it can take, or it has none, and it accepts every message.
_Avoid_: Protocol, service

### Histories

**History**:
A finite sequence of invocations and responses, each by one process on one object.
_Avoid_: Trace, log, execution

**Pending invocation**:
An invocation in a **History** that no matching response follows. It may have taken effect or not.
_Avoid_: Open operation, incomplete operation, crashed operation

**Operation**:
An invocation in a **History** together with the response that matches it. A **Pending invocation** is not an operation.
_Avoid_: Call, request

**Linearization point**:
A place in a **History**, between the invocation and the response of an **Operation**, at which the operation can be taken to happen.
_Avoid_: Commit point, effect time
