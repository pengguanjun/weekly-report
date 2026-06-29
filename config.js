import "dotenv/config";

function require_env(key) {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
}

export default {
  github: {
    client_id: require_env("GITHUB_CLIENT_ID"),
    client_secret: require_env("GITHUB_CLIENT_SECRET"),
    oauth_port: parseInt(process.env.GITHUB_OAUTH_PORT || "3000", 10),
    lookback_days: parseInt(process.env.LOOKBACK_DAYS || "7", 10),
  },
  anthropic: {
    api_key: require_env("ANTHROPIC_API_KEY"),
  },
  output_dir: process.env.OUTPUT_DIR || "./output",
};
