# Distributed systems in AnTT

A library of known theorems on distributed systems, stated and proved in the proof checker AnTT.

## Language

**Original theorem**:
A theorem as the paper it is cited from states it: the same hypotheses, the same conclusion, and the same finite or infinite runs.
_Avoid_: Full theorem, real theorem

**Main library**:
The library `distributed`. It accepts no axiom.
_Avoid_: Core, base library

**Classical library**:
The library that builds on the **Main library** and accepts excluded middle. It holds each **Original theorem** that needs excluded middle.
_Avoid_: Classical extension, liveness extension
