# A network is a queue between each two nodes, and losing a message is a step

Status: Proposed

Gilbert and Lynch prove CAP "in the asynchronous network model" and define neither that model nor a fair execution. We follow Lynch's course on her book: messages from one node to another arrive in the order in which they were sent, a node has tasks that are each owed turns, and so has each queue. We add one kind of step: a queue may lose its first message, and that counts as its turn. So a fair run may lose any messages, as the paper asks. The book itself was not read.

## Considered Options

- **Messages in any order.** The trial model of the ticket on fair extensions. The theorem would say less, since it would not cover an algorithm that is correct only when messages arrive in order.
- **One task for each node.** The theorem would not cover an algorithm that answers only because each of its tasks gets turns.
- **A message that is lost just stays in its queue.** No step is needed, but a queue that never delivers is then not treated unfairly, so "all messages are delivered" would need a condition of its own.
- **Losing a message when it is sent.** To the nodes it is the same, but a sending node's step would have to say which of its messages get lost.
- **Partition as a part of the statement.** The paper has none there. The proof picks a side and loses the messages that cross.

## Consequences

- Corollary 1.1 is proved first, and Theorem 1 follows from it. The paper goes the other way and extends a run that already lost messages to one in which all are delivered. Here a lost message is gone, so the proof builds a run that loses nothing.
- The core is a theorem on finite runs, with no fairness, for any split of the nodes in two sides.
- A client waits for the response before it asks the same node again. Without this no algorithm would be linearizable, since the history would not be well formed, and the theorem would be empty.
- The nodes are countable, and the place of a node in the list names its process in the history.
- The register holds any values, with an initial one. The published one, over the natural numbers, is replaced.
- Nothing here needs excluded middle. The statement over the papers' own runs is proved from the limited principle of omniscience, so it goes in the classical library with no assumption.
