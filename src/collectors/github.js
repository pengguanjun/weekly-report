import config from "../../config.js";

const API = "https://api.github.com";

function github_fetch(token, path) {
  return fetch(`${API}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
}

function since_date() {
  const d = new Date();
  d.setDate(d.getDate() - config.github.lookback_days);
  return d.toISOString();
}

export async function collect(token) {
  const user_res = await github_fetch(token, "/user");
  if (!user_res.ok) throw new Error(`Failed to fetch GitHub user: ${user_res.status}`);
  const { login } = await user_res.json();

  const since = since_date();

  // Fetch repos the user has pushed to recently
  const repos_res = await github_fetch(token, `/user/repos?affiliation=owner,collaborator&sort=pushed&per_page=100`);
  if (!repos_res.ok) throw new Error(`Failed to fetch repos: ${repos_res.status}`);
  const repos = await repos_res.json();

  const commits = [];
  await Promise.all(
    repos.map(async (repo) => {
      const res = await github_fetch(
        token,
        `/repos/${repo.full_name}/commits?author=${login}&since=${since}&per_page=100`
      );
      if (!res.ok) return; // skip repos with no access or no commits
      const data = await res.json();
      if (!Array.isArray(data)) return;
      for (const c of data) {
        commits.push({
          repo: repo.full_name,
          sha: c.sha.slice(0, 7),
          message: c.commit.message.split("\n")[0], // first line only
          date: c.commit.author.date,
          author: login,
        });
      }
    })
  );

  return commits;
}
