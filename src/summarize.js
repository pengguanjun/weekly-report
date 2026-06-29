import Anthropic from "@anthropic-ai/sdk";
import config from "../config.js";

const client = new Anthropic({ apiKey: config.anthropic.api_key });

function group_by_repo(commits) {
  const grouped = {};
  for (const { repo, sha, message, date } of commits) {
    if (!grouped[repo]) grouped[repo] = [];
    grouped[repo].push(`[${sha}] ${message} (${date.slice(0, 10)})`);
  }
  return grouped;
}

export async function summarize(commits) {
  if (!commits.length) return {};

  const author = commits[0].author;
  const by_repo = group_by_repo(commits);

  const commit_text = Object.entries(by_repo)
    .map(([repo, msgs]) => `## ${repo}\n${msgs.map((m) => `- ${m}`).join("\n")}`)
    .join("\n\n");

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `You are summarizing a developer's weekly activity from their Git commits.

Given the commits below grouped by repository, produce a concise summary.
For each repository, write 2-5 bullet points describing what was accomplished (not just listing commit messages — synthesize them).

Return ONLY valid JSON in this exact shape:
{ "repo_name": ["bullet point", "bullet point"], ... }

Commits:
${commit_text}`,
      },
    ],
  });

  const raw = response.content[0].text.trim();
  // Strip markdown code fences if Claude wraps the JSON
  const json_str = raw.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  const by_repo_summary = JSON.parse(json_str);

  // Return in the shape expected by generators/markdown.js: { author: { repo: bullets[] } }
  return { [author]: by_repo_summary };
}
