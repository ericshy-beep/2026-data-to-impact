#!/usr/bin/env node
/**
 * Generates REVIEW-NOTES.md from the review content model.
 * The generated report is a review artifact and is not part of dist/.
 *
 * Usage: node scripts/generate-review.mjs
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentJs = await readFile(path.join(root, "assets", "js", "content.js"), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(contentJs, sandbox, { filename: "content.js" });
const DATA = sandbox.window.YEAR_REVIEW;

function block(text) {
  return String(text).trim();
}

function paragraph(text) {
  return block(text) + "\n";
}

const lines = [];
lines.push("# 2026 review record: approved public copy");
lines.push("");
lines.push("**Published version:** 1.1.0");
lines.push("**Published on:** 12 December 2026");
lines.push("**Published URL:** https://ericshy-beep.github.io/2026-data-to-impact/");
lines.push("**Status:** approved by the author and published.");
lines.push("");
lines.push("This report records the approved public English copy. The published edition is version 1.1.0. Version 1.0 and repository history are retained; the former external platform name is removed from the version 1.1 page.");
lines.push("");
lines.push("## Review scope");
lines.push("");
lines.push("- Six dated moments form the chronology.");
lines.push("- Five thematic chapters provide navigation by theme.");
lines.push("- The visual system, opening orbit animation, typography, gold and cyan palette, keyboard shortcuts, direct links, reduced-motion support, walkthrough and Raul illustration are preserved.");
lines.push("- Dates are limited to the month references supplied for this revision.");
lines.push("- The external review platform and internal system names are withheld.");
lines.push("- English is the primary version, confirmed by the author on 12 December 2026. The Portuguese translation is not complete or reviewed, so the language control remains hidden.");
lines.push("");
lines.push("The six moment paragraphs below are the author's supplied text. The previous editorial why and result lines were removed so the public copy contains no additional claims.");
lines.push("");
lines.push("## Six moments");
lines.push("");

for (const moment of DATA.moments) {
  lines.push(`### ${moment.number} ${moment.title}`);
  lines.push("");
  lines.push(`**When:** ${moment.period}`);
  lines.push("");
  for (const p of moment.contribution) {
    lines.push(paragraph(p));
  }
  if (moment.feature) {
    lines.push(`**${moment.feature.eyebrow}: ${moment.feature.title}**`);
    lines.push("");
    for (const item of moment.feature.items) {
      lines.push(`- ${item.label}: ${item.text}`);
    }
    if (moment.feature.note) {
      lines.push("");
      lines.push(moment.feature.note);
    }
    lines.push("");
  }
  if (moment.themeLinks.length) {
    lines.push("Related theme: " + moment.themeLinks.map((link) => link.label).join(", ") + ".");
    lines.push("");
  }
}

lines.push("## Five thematic chapters");
lines.push("");

for (const theme of DATA.themes) {
  const label = theme.epilogue ? "Epilogue" : "Theme " + theme.number;
  lines.push(`### ${label}: ${theme.title}`);
  lines.push("");
  lines.push(theme.deck);
  lines.push("");
  for (const p of theme.narrative) {
    lines.push(paragraph(p));
  }
  if (theme.relatedMoments.length) {
    lines.push("Related moments: " + theme.relatedMoments.map((id) => {
      const moment = DATA.moments.find((item) => item.id === id);
      return moment ? moment.title : id;
    }).join(", ") + ".");
    lines.push("");
  }
}

lines.push("## Review note and epilogue");
lines.push("");
lines.push(DATA.closing.title);
lines.push("");
lines.push(DATA.closing.body);
lines.push("");
lines.push("Scope and discretion:");
lines.push("");
for (const point of DATA.closing.integrityPoints) {
  lines.push("- " + point);
}
lines.push("");
lines.push(DATA.closing.about);
lines.push("");
lines.push(DATA.closing.thanks);
lines.push("");
lines.push("## Open items for post-publication follow-up");
lines.push("");
lines.push("The author approved publication with these items retained as written. They remain follow-ups for a future revision.");
lines.push("");
lines.push("### Dates");
lines.push("");
lines.push("- Confirm the exact day and venue of the July presentation, if they should be named.");
lines.push("- Confirm the exact day and venue of the November seminar, if they should be named.");
lines.push("- Confirm whether the QA technical reviews need a named month beyond `later in the year`.");
lines.push("- Confirm the exact date of the prototype integration tests, if it should be named.");
lines.push("");
lines.push("### Results and attributions");
lines.push("");
lines.push("- Confirm the manuscript status beyond the December revision. The published copy does not claim publication or acceptance.");
lines.push("- Confirm that the structured dataset is a project deliverable and that the collective/individual wording matches the project record.");
lines.push("- Confirm public links or materials for the seminar and the structured dataset before adding any link.");
lines.push("- Confirm that the July information proposal and its pilot are described at the approved stage.");
lines.push("- Confirm that the technical review can remain described generically, without platform or queue names.");
lines.push("");
lines.push("### Discretion and credit");
lines.push("");
lines.push("- Confirm that the external review platform and internal system identifiers remain withheld.");
lines.push("- Confirm the authorized form of the CRISP/UFMG identification and any required credit line.");
lines.push("- Confirm the public credit line for Frank as the OpenCode development environment.");
lines.push("- Confirm whether any costs, usage metrics or additional technical details of the Frank build may be published. Version 1.1 omits them.");
lines.push("");
lines.push("### Language");
lines.push("");
lines.push("- English remains the primary version, confirmed by the author on 12 December 2026.");
lines.push("- Portuguese translation is not complete or reviewed. The selector is hidden in this edition.");
lines.push("");
lines.push("## Discretion audit");
lines.push("");
lines.push("The previous public version named the external review platform in the QA chapter and in the evidence ledger. The version 1.0 `desktop-judgment.jpg` screenshot also showed the name in the evidence ledger. Version 1.1 replaced the live page; version 1.0 and repository history still contain those locations.");
lines.push("");
lines.push("Version 1.1 removes the external platform name from content, metadata, documentation and the new screenshots. It also removes queue, contractor and internal system identifiers. CRISP/UFMG is retained only in the authorized Public Safety highlight. No real case data, confidential records or institutional system names are present.");
lines.push("");
lines.push("## Language status");
lines.push("");
lines.push("The content model reports `availableLocales: [\"en\"]` and `pendingLocales: [\"pt\"]`. The document language is `en`. The author confirmed on 12 December 2026 that English remains the primary version. No language selector is exposed because a complete, reviewed Portuguese translation does not exist. This follows the requirement to keep the control hidden when translation is incomplete.");
lines.push("");
lines.push("## Approval checklist");
lines.push("");
lines.push("- [x] Author has reviewed the six moments and five themes.");
lines.push("- [x] Open items retained as post-publication follow-ups, approved by the author.");
lines.push("- [x] CRISP/UFMG wording and credit are approved.");
lines.push("- [x] Technical review wording is approved without platform names.");
lines.push("- [x] Frank and OpenCode naming is approved.");
lines.push("- [x] Portuguese translation decision is recorded: English remains primary, Portuguese is pending and the selector stays hidden.");
lines.push("- [x] Author approved publication.");
lines.push("- [x] Version 1.1.0 published at https://ericshy-beep.github.io/2026-data-to-impact/.");
lines.push("");

await writeFile(path.join(root, "REVIEW-NOTES.md"), lines.join("\n"), "utf8");
console.log("Generated REVIEW-NOTES.md");
