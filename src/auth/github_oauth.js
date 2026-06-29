import http from "http";
import { URL } from "url";
import open from "open";
import config from "../../config.js";

export async function authenticate() {
  const { client_id, client_secret, oauth_port } = config.github;
  const redirect_uri = `http://localhost:${oauth_port}/callback`;

  const auth_url =
    `https://github.com/login/oauth/authorize` +
    `?client_id=${client_id}&scope=repo&redirect_uri=${encodeURIComponent(redirect_uri)}`;

  const code = await new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, `http://localhost:${oauth_port}`);
      if (url.pathname !== "/callback") return;

      const code = url.searchParams.get("code");
      const error = url.searchParams.get("error");

      res.writeHead(200, { "Content-Type": "text/html" });
      res.end("<html><body><p>Authorization complete. You can close this tab.</p></body></html>");
      server.close();

      if (error) return reject(new Error(`GitHub OAuth error: ${error}`));
      if (!code) return reject(new Error("No code in OAuth callback"));
      resolve(code);
    });

    server.listen(oauth_port, () => {
      console.log(`Opening GitHub authorization page...`);
      open(auth_url);
    });

    server.on("error", reject);
  });

  const token_res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ client_id, client_secret, code, redirect_uri }),
  });

  const data = await token_res.json();
  if (data.error) throw new Error(`Token exchange failed: ${data.error_description}`);

  return data.access_token;
}
