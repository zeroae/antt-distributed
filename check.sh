#!/usr/bin/env bash
set -euo pipefail

ANTT="${ANTT_BIN:-npx -y @zeroae/antt}"

warning_re='^([^ ].*:[0-9]+:[0-9]+|antt): warning: '

# Prints each line of $1, what the checker said, that reports a warning (an unused import, a pattern
# name that is no constructor) or an axiom, and fails when there is none. The checker exits 0
# on a warning, and on an axiom that the project file allows. The lines are `<file>:<line>:<col>:
# warning: …`, `antt: warning: …` and `<file>: axiom: …`.
warnings_and_axioms() {
  grep -E "$warning_re|^[^ ].*: axiom: " <<<"$1"
}

# Checks the project in the current folder, and fails on a warning too. The arguments are the axioms that
# the project has to rest on, in any order; with none, it has to rest on no axiom. One axiom more fails, and
# so does one fewer. The list stands here, so another axiom accepted in the project file fails as soon as
# something uses it.
check_project() {
  local out status=0 want got
  out="$($ANTT check --no-cache src 2>&1)" || status=$?
  printf '%s\n' "$out"
  if [ "$status" -ne 0 ]; then
    return "$status"
  fi
  if grep -E "$warning_re" <<<"$out" >&2; then
    echo "FAIL: the checker admitted $PWD/src with the warnings above" >&2
    return 1
  fi
  want="$(printf '%s\n' "$@" | sort -u)"
  got="$(sed -nE 's/^[^ ].*: axiom: (.*)$/\1/p' <<<"$out" | sort -u)"
  if [ "$got" != "$want" ]; then
    echo "FAIL: $PWD/src has to rest on the axioms [${want//$'\n'/, }], and rests on [${got//$'\n'/, }]" >&2
    return 1
  fi
}

echo "=== 1. Checking the main library (full kernel check, --no-cache, zero axioms, zero warnings) ==="
check_project

echo "=== 2. Checking the classical library (full kernel check, --no-cache, excluded middle and no other axiom, zero warnings) ==="
(cd distributed-classical && check_project Prim.Axiom.lem)

echo "=== 3. Checking external examples consumer (--no-cache, zero axioms, zero warnings) ==="
(cd examples && check_project)

echo "=== 4. Verifying negative controls are refused ==="
# A control passes only when the checker refuses it (exit status 1), every error it reports is
# the one the control's first line names (`-- expect: reject [<Kind>] <declaration>`, the form of
# AnTT's own should-fail fixtures), and its verdict line counts nothing else as wrong. Any other
# failure (a parse error, a missing or failing import, an error, a hole or an undetermined implicit
# in another declaration, a bad mount, a limit) is a broken control, not a refusal. So is a warning,
# or an axiom that an admitted declaration rests on.
shopt -s nullglob
controls=(negative-control/src/False*.antt)
shopt -u nullglob
if [ "${#controls[@]}" -eq 0 ]; then
  echo "FAIL: no negative controls found under negative-control/src" >&2
  exit 1
fi
expect_re='^-- expect: reject \[([A-Za-z]+)\] ([^[:space:]]+)$'
for f in "${controls[@]}"; do
  base="$(basename "$f")"
  head=""
  IFS= read -r head <"$f" || true
  if [[ ! "$head" =~ $expect_re ]]; then
    echo "FAIL: the first line of $f is not '-- expect: reject [<Kind>] <declaration>'" >&2
    exit 1
  fi
  kind="${BASH_REMATCH[1]}"
  decl="${BASH_REMATCH[2]}"
  status=0
  out="$(cd negative-control && $ANTT check --no-cache "src/$base" 2>&1)" || status=$?
  if [ "$status" -eq 0 ]; then
    echo "FAIL: negative control was unexpectedly accepted: $f" >&2
    exit 1
  fi
  if [ "$status" -ne 1 ]; then
    echo "FAIL: checking $f exited $status, not 1 (refused):" >&2
    echo "$out" >&2
    exit 1
  fi
  if warnings_and_axioms "$out" >&2; then
    echo "FAIL: $f was refused, but with the warnings or axioms above" >&2
    exit 1
  fi
  # The checker's errors: every line `<file>:<line>:<col>: …` that is not a note.
  # Most read `<Kind>: …`; some have no kind word (`unsolved ?0 in …`, `goal ?h in …`).
  errors="$(awk -F': ' '/^[^ ].*:[0-9]+:[0-9]+: / && $2 != "note"' <<<"$out")"
  # An error is the expected one when it is in the control's own file, its kind is <Kind>, and it
  # names the declaration the way the checker does: `<Kind>: in `decl`: …` or `<Kind>: … (in `decl`)`.
  unexpected="$(file="src/$base" kind="$kind" decl="$decl" awk -F': ' '
    {
      named = "in `" ENVIRON["decl"] "`"
      tail = "(" named ")"
      at_tail = (substr($0, length($0) - length(tail) + 1) == tail)
      own = (index($1, ENVIRON["file"] ":") == 1)
      if (!own || $2 != ENVIRON["kind"] || !($3 == named || at_tail)) print
    }' <<<"$errors")"
  # The file's verdict line: `<file>: N declaration(s) admitted, M rejected, 0 with holes`, with
  # nothing further counted (no hole, no undetermined implicit, no error outside a declaration,
  # no import with errors).
  verdict="$(file="src/$base" awk '
    index($0, ENVIRON["file"] ": ") == 1 && / declaration\(s\) admitted, / {
      print substr($0, length(ENVIRON["file"]) + 3)
    }' <<<"$out")"
  verdict_re='^[0-9]+ declaration\(s\) admitted, [1-9][0-9]* rejected, 0 with holes(; native code enabled[^;]*)?$'
  if [ -z "$errors" ] || [ -n "$unexpected" ] || [[ ! "$verdict" =~ $verdict_re ]]; then
    echo "FAIL: $f was refused, but not only with [$kind] in '$decl':" >&2
    echo "$out" >&2
    exit 1
  fi
  echo "PASS (refused as expected, [$kind] $decl): $f"
done

echo "=== All checks passed ==="
