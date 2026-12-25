[![Competition](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7) [![Rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/jehan771/jsonl-filter-1225c/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7) [![Reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/jehan771/jsonl-filter-1225c/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

# JSONL object filter

Keeps exactly the lines of a JSON Lines file that parse, per RFC 8259, as a
single JSON value whose top level is an object. Passing lines are written
byte for byte as read, each followed by one LF; everything else (arrays,
strings, numbers, booleans, null, malformed JSON, blank lines) is dropped.

## Approach

- The whole input is read as one `Buffer` and split at LF bytes only, so a
  CR stays part of its line (and is written back before the LF), a last
  line without an LF is still a line, and no byte is ever reformatted,
  reordered or re-escaped.
- Fast path on raw bytes: JSON white space inside a line is only space,
  tab and CR, so a line that is one object must have `{` as its first
  non-white-space byte and `}` as its last. Any other shape is malformed
  or a non-object value and is dropped without parsing.
- Candidates go through `JSON.parse`, which accepts exactly the RFC 8259
  grammar: duplicate keys, empty and `__proto__` keys, numbers of any
  size or precision (`1e400`, `9007199254740993`) and lone-surrogate
  escapes pass; leading zeros, `NaN`, raw control characters in strings,
  unknown escapes and trailing commas are rejected. The parsed value is
  then checked to be a non-null, non-array object.
- Kept line slices plus LF bytes are collected and written once with
  `Buffer.concat`. Deterministic, standard library only, exit code 0.

## Invocation

- `node main.ts <path>` — read `<path>`, write the kept lines to stdout.
- `node main.ts` — grader mode: read the only `.in` file in `/input` and
  write `/output/<same id>.out`, always creating it (empty when no line
  passes, including for a 0-byte input).
