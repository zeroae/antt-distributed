# CALM asks for a monotone query defined everywhere, inside the language

Status: Accepted

Ameloot, Neven and Van den Bussche state CALM (J. ACM 2013, Theorem 5.9) for every query language that contains the unions of conjunctive queries, and their queries may be undefined on some inputs. For both at once it is false, by an argument on paper that is not checked in AnTT. A transducer network gives an output on every input, so what it computes is defined everywhere, and a language can hold a monotone query with no such extension in it. The computable queries are such a language. So the spec states the theorem with one condition: if the query is monotone, the language also has a monotone query that is defined everywhere and agrees with it where it is defined.

The condition holds by itself in two cases, and the spec asks for both: a query that is defined everywhere, in any language, and any query when the language is all queries.

A query that is undefined on some inputs is monotone when I ⊆ J gives Q(I) ⊆ Q(J) wherever both are defined. The journal version does not define the word. The arXiv version also asks that Q is defined on J. With that definition the theorem is false, which `printed_definition_fails` proves.

A query language is a class of queries that contains the unions of conjunctive queries, and in which a query may read its relations under other names inside a larger schema. The paper needs the second half and does not state it: a node gathers its input and its messages in its memory, and the output query reads the input relations there, under the names of the memory relations. The library's flooding transducer does the same.

The owner decided on 2026-12-23 that a query language is asked for no more than this ([#73](https://github.com/zeroae/antt-distributed/issues/73)). Before, the second half was that a query may read one relation as the union of several, since the library's flooding transducer read the input, the messages and the memory in one step.

## Considered Options

- **Only the two cases, with no general theorem.** Shorter, but it says nothing about a query that is undefined on some inputs in a restricted language.
- **Only queries that are defined everywhere.** The simplest statement, but the paper's queries may be undefined.
- **No languages, only the class of all queries,** as in the arXiv version. Then the theorem no longer says that a query of a language is computed by a transducer of that language.
- **A query may read one relation as the union of several.** Then the flooding transducer can output its query on all that a node has in one step, and the answer comes one step earlier. But the theorem then asks more of a language than the paper's proof does.

## Consequences

- The theorem needs no axiom, so it goes in the main library, for infinitely many data values that can be compared. That there are infinitely many is the paper's.
- For all queries, the main library asks that each input says whether the query is defined on it. Without that the theorem gives weak excluded middle: every statement is false or not false. So the version with no such condition goes in the classical library, where data values need not be comparable, only form an infinite set.
- That a query is monotone when it is computed without coordination, or by an oblivious transducer, needs no condition on the query or the language, only infinitely many data values that can be compared.
- The paper proves that an oblivious transducer is coordination-free, and gets "oblivious implies monotone" from that. The first can fail when the query is undefined on some inputs, so the spec proves the second directly.
- Runs may pause here, and the paper's do not. Both give the same theorem, with no axiom.
