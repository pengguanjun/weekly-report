import fs from "fs/promises";
import path from "path";
import config from "../config.js";
import { authenticate } from "./auth/github_oauth.js";
import { collect } from "./collectors/github.js";
import { summarize } from "./summarize.js";
import { generate as to_markdown } from "./generators/markdown.js";
import { generate as to_html } from "./generators/html.js";
import { generate as to_pdf } from "./generators/pdf.js";

function date_range() {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - config.github.lookback_days);
  const fmt = (d) => d.toISOString().slice(0, 10);
  return `${fmt(start)} – ${fmt(end)}`;
}

async function main() {
  const token = await authenticate();
  console.log("Authenticated with GitHub.");

  console.log("Fetching commits...");
  const commits = await collect(token);
  console.log(`Collected ${commits.length} commits.`);

  console.log("Summarizing with Claude...");
  const grouped = await summarize(commits);

  const range = date_range();
  const markdown = to_markdown(grouped, range);
  const html = to_html(markdown);
  const pdf = await to_pdf(html);

  await fs.mkdir(config.output_dir, { recursive: true });
  await Promise.all([
    fs.writeFile(path.join(config.output_dir, "report.md"), markdown, "utf8"),
    fs.writeFile(path.join(config.output_dir, "report.html"), html, "utf8"),
    fs.writeFile(path.join(config.output_dir, "report.pdf"), pdf),
  ]);

  console.log(`Reports saved to ${config.output_dir}/`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
