import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

// WHY THIS LINE
// - Criterion 1: it names the whole $100 by line item ($12 + $88 = $100, exact) and states why - to call it market research. The spend is fully committed, not a plan.
// - Criterion 2: two concrete buys, two amounts, and one concrete moment (March, the renewal date). Nothing is "saved up" or "invested in general".
// - Criterion 3: plain words, no jargon. A reader who has never started a company still understands a domain and a hosting bill.
// - Criterion 4 (the actual win): the whole 78-entry field is sentiment - rent and rice, dinner with mum, a train home, flowers at a grave, one good shirt for an interview. This line spends the money on an ambition and then confesses the ambition with a date. The turn is "let both lapse in March", and "call it market research" is the cover story the speaker has already written for himself.
// - Criterion 5: one sentence, one comma chain, no throat-clearing; the final clause is the punch and it is the last thing on the line.
// - Byte note: "I'd" uses a plain ASCII apostrophe (0x27), never a curly quote, so chars == bytes.
const LINE = "I'd spend $12 on the domain for the business I keep telling people I'm starting and $88 on a year of hosting, then let both lapse in March and call it market research.";

function compose() {
  const text = LINE;
  const amounts = [...text.matchAll(/\$(\d+)/g)].map((match) => Number(match[1]));
  const guards = [
    { name: "gate:chars", ok: [...text].length >= 1 && [...text].length <= 280 },
    { name: "gate:bytes", ok: Buffer.byteLength(text, "utf8") <= 280 },
    { name: "gate:single-line", ok: !/[\r\n]/.test(text) },
    { name: "gate:one-sentence", ok: (text.match(/[.!?]/g) ?? []).length === 1 && /[.!?]$/.test(text) && !text.includes(". ") },
    { name: "gate:ascii", ok: /^[\x20-\x7E]+$/.test(text) },
    { name: "gate:opening", ok: text.startsWith("I'd spend ") },
    { name: "gate:amounts", ok: text.includes("$12") && text.includes("$88") && amounts.length === 2 && amounts.reduce((sum, amount) => sum + amount, 0) === 100 },
    { name: "gate:turn", ok: text.endsWith("market research.") },
    { name: "gate:saturated", ok: !/\b(rent|grocer|rice|eggs|mum|mom|mother|grandma|grandmother|flower|grave|funeral|train ticket|bus ticket|interview|suit|shirt|barber|dinner with)\b/i.test(text) },
  ];
  for (const { name, ok } of guards) {
    if (!ok) throw new Error(name);
  }
  if (process.argv.includes("--print")) {
    console.log(text);
  } else {
    const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
    mkdirSync(outputDir, { recursive: true });
    writeFileSync(`${outputDir}/entry.txt`, text, "utf8");
  }
  console.log("chars", [...text].length, "bytes", Buffer.byteLength(text, "utf8"));
  console.log("sha256", createHash("sha256").update(text, "utf8").digest("hex"));
}

try {
  compose();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
