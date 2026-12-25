// JSONL object filter: keep lines that parse (RFC 8259) as a single
// top-level JSON object, byte for byte, each followed by one LF.
//
// Two invocation modes:
//   node main.ts <path>   brief mode: read <path>, write to stdout
//   node main.ts          grader mode: read the only file in /input,
//                         write /output/<same id>.out (always created)
const { readFileSync, writeFileSync, readdirSync, mkdirSync } = require("node:fs");

const LF = Buffer.from([0x0a]);

// JSON white space inside a line (LF is the line delimiter itself):
// space 0x20, tab 0x09, CR 0x0D. Nothing else may surround the value.
function isWs(b) {
  return b === 0x20 || b === 0x09 || b === 0x0d;
}

function filterLines(data) {
  const out = [];
  let start = 0;
  while (start < data.length) {
    let end = data.indexOf(0x0a, start);
    if (end === -1) end = data.length;
    // Fast path: a line that is one JSON object must have '{' as its
    // first non-white-space byte and '}' as its last. Any other shape
    // is either malformed or a non-object value, so it is dropped
    // without parsing. Candidates still go through JSON.parse, which
    // accepts exactly the RFC 8259 grammar (duplicate keys, huge or
    // overflowing numbers, lone-surrogate escapes included; leading
    // zeros, NaN, raw control characters in strings, bad escapes and
    // trailing commas rejected).
    let i = start;
    while (i < end && isWs(data[i])) i++;
    if (i < end && data[i] === 0x7b) {
      let j = end - 1;
      while (j > i && isWs(data[j])) j--;
      if (data[j] === 0x7d) {
        const line = data.subarray(start, end);
        try {
          const value = JSON.parse(line.toString("utf8"));
          if (value !== null && typeof value === "object" && !Array.isArray(value)) {
            out.push(line, LF);
          }
        } catch {
          // Malformed JSON: dropped.
        }
      }
    }
    start = end + 1;
  }
  return Buffer.concat(out);
}

const argPath = process.argv[2];
if (argPath) {
  process.stdout.write(filterLines(readFileSync(argPath)));
} else {
  const names = readdirSync("/input").filter((n) => n.endsWith(".in")).sort();
  const name = names[0];
  const id = name.slice(0, -3);
  const result = filterLines(readFileSync("/input/" + name));
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/" + id + ".out", result);
}
