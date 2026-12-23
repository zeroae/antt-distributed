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

### Automata

**Composition**:
The automaton that a **Compatible** family of automata forms. In a step, every **Component** that has the action takes it, and the others keep their state.
_Avoid_: Product, parallel composition

**Component**:
One automaton of the family that a **Composition** is made of.
_Avoid_: Part, node, process

**Compatible**:
Said of a countable family of automata: no two share an output, an internal action belongs to one automaton only, and each action belongs to finitely many. Lynch and Tuttle call it strongly compatible.
_Avoid_: Strongly compatible, composable

**External trace**:
The inputs and outputs of a **Run** of an automaton, in order, without its internal actions. Lynch and Tuttle call it a behavior.
_Avoid_: Behavior, visible trace

**Schedule**:
All the actions of a **Run**, in order, internal ones included.
_Avoid_: Full trace, action sequence

**Fairness class**:
A set of outputs and internal actions of one automaton that is owed **Weak fairness**. Each output and each internal action of the automaton is in exactly one class.
_Avoid_: Partition, task

**Pasting**:
Building a **Run** of a **Composition** from one run of each **Component**, so that each of these is again the component's share of the new run, up to pauses. For an **Unpaused run** of each component, the new run can be unpaused too, and each share, with its pauses left out, is then the run given.
_Avoid_: Gluing, merging

### Networks

**Network**:
Nodes, and from each node to each node a queue of messages. A step delivers or loses the first message of a queue, lets a node act, or brings an invocation to a node.
_Avoid_: System, cluster

**Algorithm**:
What the nodes of a **Network** do. In each state each **Task** of a node can name a step that it can take, or it has none, and a node accepts every message and every invocation.
_Avoid_: Protocol, service

**Task**:
A line of work of a node, which is owed turns of its own. A node may have several, for example one for each neighbour and one for responses.
_Avoid_: Thread, process

**Available**:
Said of an **Algorithm**: in every **Run** that is fair to each **Task** and to each queue, each invocation is later followed by a response of the same node. In such a run a queue may lose messages.
_Avoid_: Live, responsive

**Linearizable run**:
A **Run** in which each finite beginning has a linearizable **History**. Gilbert and Lynch call it atomic.
_Avoid_: Atomic run, consistent run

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

**Specification**:
What an object may do when its operations are done one at a time: a prefix-closed set of sequential **Histories** on it, which holds the empty one. Its members may end in a **Pending invocation**.
_Avoid_: Contract, semantics

**Linearization point**:
A place in a **History** at which an invocation can be taken to have its effect: after the invocation, and before its response if it has one.
_Avoid_: Commit point, effect time

**Local**:
Said of a property of **Histories**: a history has it exactly when, for each object, the part of the history on that object has it.
_Avoid_: Compositional, modular

### Queries and coordination

**Query**:
A function from finite databases to finite databases that treats all data values alike. It may be undefined on some inputs.
_Avoid_: Program, function

**Monotone query**:
A **Query** whose answer only grows when its input grows, between any two inputs on which it is defined.
_Avoid_: Positive query

**Query language**:
A class of **Queries** that contains the unions of conjunctive queries, and in which a query may read its relations under other names inside a larger schema.
_Avoid_: Logic, fragment

**Transducer**:
What each node of a **Transducer network** runs: **Queries**, defined everywhere, that say what the node outputs, stores, forgets and sends when it reads its input, its memory and the messages it gets.
_Avoid_: Program, node automaton

**Transducer network**:
A finite connected graph whose nodes all run the same **Transducer**. A node sends each message to all its neighbours, and messages arrive in any order and are never lost. It is not a **Network** in the sense above.
_Avoid_: Network, cluster

**Spread**:
The input of a **Transducer network**: which facts of a database each node starts with. Each fact is at some node, and may be at several. The paper calls it a horizontal partition.
_Avoid_: Partition, shard

**Coordination-free**:
Said of a **Transducer**: on every **Transducer network** and every input, some **Spread** and some fair **Run** reach the final output before any message is read.
_Avoid_: Communication-free, message-free

**Oblivious**:
Said of a **Transducer** that reads neither the name of its own node nor the names of the others.
_Avoid_: Anonymous, uniform

### Replicated data

**State-based object**:
States with a start state, **Reads**, updates that change a state, and a merge of two states.
_Avoid_: CRDT, data type

**Read**:
A method of a **State-based object** that gives an answer from a state and changes nothing. Shapiro et al. call it a query, which here means the **Query** of a database.
_Avoid_: Query, lookup

**Replica**:
The copy of a **State-based object** that one process holds. Its state changes only by an update there or by a merge of a state that some replica sent.
_Avoid_: Node, copy

**Equivalent**:
Said of two states of a **State-based object** when every **Read** gives the same answer on both.
_Avoid_: Equal, identical

**Causal history**:
The set of updates that the state of a **Replica** rests on: those made there and those of every state merged there. Each update is a single event, so doing the same thing twice makes two.
_Avoid_: History, log, version

**Delivered**:
Said of an update at a **Replica**: it is in the **Causal history** there.
_Avoid_: Received, applied

**Correct replica**:
A **Replica** that in the given **Run** never crashes for ever: from every position on, it is up again later. A crash keeps its state.
_Avoid_: Live replica, non-crashed replica

**Eventual delivery**:
Said of a **Run**: each update **Delivered** at one **Correct replica** is later delivered at every correct replica.
_Avoid_: Reliable delivery, propagation

**Strong convergence**:
Said of a **Run**: at every position, **Replicas** with the same **Causal history** have **Equivalent** states.
_Avoid_: Convergence, confluence

**Strong eventual consistency**:
**Eventual delivery** and **Strong convergence** together, with the paper's two other clauses: **Replicas** whose **Causal histories** are always the same have, from some position on, **Equivalent** states, and every method terminates.
_Avoid_: Eventual consistency, SEC

### Causality and clocks

**Computation**:
The events of a message-passing system: each process has a sequence of events, and each event that receives a message names the event that sent it. Events of different processes are in no order but **Happens before**.
_Avoid_: Execution, event structure, diagram

**Happens before**:
The smallest transitive relation on the events of a **Computation** that contains the order within each process and the order from a send to its receive.
_Avoid_: Causes, precedes, causality relation

**Causal past**:
The events that **Happen before** a given event.
_Avoid_: History, cone

**Independent**:
Said of two events when neither **Happens before** the other. Each event is independent of itself.
_Avoid_: Parallel, unrelated

**Concurrent**:
Said of two different events that are **Independent**.
_Avoid_: Simultaneous

**Vector clock**:
What gives each event of a **Computation** a number for every process: the larger of what the event before it in its process has and what the sender of its message has, with its own process's number then advanced by a whole number above zero.
_Avoid_: Version vector, logical time

**Cut**:
A finite set of events of a **Computation** that contains, with each event, all earlier events of the same process. It may have no event of some process.
_Avoid_: Snapshot, global state

**Consistent cut**:
A **Cut** that contains, with each event, its whole **Causal past**.
_Avoid_: Causally closed set, consistent snapshot

**Time of a cut**:
For each process, the largest number that the **Vector clocks** of the events in a **Cut** have for it, and zero if the cut has no event. Mattern calls it the global time.
_Avoid_: Global time, timestamp of a cut

**Possible time vector**:
A number for every process, finitely many above zero, such that each process's own clock shows its number at some moment and no message is received before it is sent. These are exactly the times of the **Consistent cuts**.
_Avoid_: Reachable vector, valid timestamp
