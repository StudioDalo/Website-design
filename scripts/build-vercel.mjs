import { spawnSync } from "node:child_process";
import { cp, readFile, rm } from "node:fs/promises";
import path from "node:path";

const project = JSON.parse(await readFile(new URL("../sanity-project.json", import.meta.url), "utf8"));
const studioEnv = {
  ...process.env,
  SANITY_STUDIO_PROJECT_ID: process.env.SANITY_PROJECT_ID || project.projectId,
  SANITY_STUDIO_DATASET: process.env.SANITY_DATASET || project.dataset,
  SANITY_TELEMETRY_DISABLED: "1",
  npm_config_cache: process.env.npm_config_cache || path.resolve(".cache/npm"),
};
delete studioEnv.SANITY_READ_TOKEN;

function run(args, env = process.env) {
  const result = spawnSync("npm", args, { env, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run(["--prefix", "studio", "ci", "--no-fund", "--no-audit"], studioEnv);
run(["--prefix", "studio", "run", "typecheck"], studioEnv);
run(["--prefix", "studio", "run", "build"], studioEnv);
await rm("public/admin", { recursive: true, force: true });
await cp(".next-static/admin", "public/admin", { recursive: true });
run(["run", "build"], { ...process.env, STUDIO_DALO_STATIC_EXPORT: "0" });
