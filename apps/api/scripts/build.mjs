import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const isVercel = Boolean(process.env.VERCEL);
const args = isVercel
  ? ["tsc", "-p", "tsconfig.vercel.json"]
  : ["nest", "build"];

const result = spawnSync("npx", args, {
  stdio: "inherit",
});

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

if (isVercel) {
  // Mark the emitted files as CommonJS for local runs and any traced copy.
  writeFileSync("dist/package.json", JSON.stringify({ type: "commonjs" }));
}
