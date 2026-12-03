// Drama Queen Houseplant — one line in the voice of a neglected houseplant.
// Writes the entry to /output/entry.txt (or $OUTPUT_DIR/entry.txt when set).
// Node 22, stdlib only. Deterministic: the same line every run.

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line: betrayal (the owner waters the fake plant), wounded dignity,
// doom (dying of thirst), and a turn at the end (the fake outlives us both).
const LINE =
  "You watered the plastic plant again. The PLASTIC one. I am dying of thirst next to a fake that will outlive us both.";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 140 characters,
// not only whitespace, and a single line. Fail loudly before writing
// anything if the line ever stops satisfying it.
function validate(line: string): void {
  const chars = [...line];
  if (chars.length < 1 || chars.length > 140) {
    throw new Error(`line is ${chars.length} characters, outside the 1-140 gate`);
  }
  if (line.trim().length === 0) {
    throw new Error("line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("line must be a single line");
  }
}

validate(LINE);

const outDir = process.env.OUTPUT_DIR ?? "/output";

// Never rmSync the output directory itself: the grader mounts /output as a
// volume and removing a mount point throws EBUSY. Clear only its children.
mkdirSync(outDir, { recursive: true });
for (const child of readdirSync(outDir)) {
  rmSync(join(outDir, child), { recursive: true, force: true });
}

const target = join(outDir, "entry.txt");
writeFileSync(target, LINE, "utf8");

// Read back and confirm the file holds exactly the line, byte for byte.
if (readFileSync(target, "utf8") !== LINE) {
  throw new Error("entry.txt does not match the line after writing");
}
