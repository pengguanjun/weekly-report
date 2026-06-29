/**
 * Converts grouped report data into a Markdown string.
 * @param {Object} grouped - { [person]: { [project]: string[] } }
 * @param {string} date_range - e.g. "2026-03-31 – 2026-04-07"
 * @returns {string}
 */
export function generate(grouped, date_range) {
  const lines = [`# Weekly Report — ${date_range}`, ""];

  for (const [person, projects] of Object.entries(grouped)) {
    lines.push(`## ${person}`, "");
    for (const [project, updates] of Object.entries(projects)) {
      lines.push(`### ${project}`, "");
      for (const update of updates) {
        lines.push(`- ${update}`);
      }
      lines.push("");
    }
  }

  return lines.join("\n");
}
