/**
 * Groups raw updates by person, then by project.
 * Since project mapping is TBD (see SPEC open questions),
 * all updates for a person are grouped under "General" for now.
 *
 * @param {Array<{user: string, text: string}>} updates
 * @returns {Object} { [person]: { [project]: string[] } }
 */
export function group(updates) {
  const report = {};
  for (const { user, text } of updates) {
    if (!user || !text) continue;
    if (!report[user]) report[user] = {};
    if (!report[user]["General"]) report[user]["General"] = [];
    report[user]["General"].push(text);
  }
  return report;
}
