const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");

const command = process.argv[2];
const modeArg = process.argv.find((arg) => arg.startsWith("--mode="));
const isStrictBuild = process.argv.includes("--strict");
const heapArg = process.argv.find((arg) => arg.startsWith("--heap="));
const requestedHeapMb = heapArg ? Number(heapArg.split("=")[1]) : null;

const allowedCommands = new Set(["start", "build", "test"]);
const modeAlias = {
  dev: "development",
  development: "development",
  test: "test",
  prod: "production",
  production: "production",
};

if (!allowedCommands.has(command)) {
  console.error(
    "Invalid command. Use one of: start, build, test. Example: npm run start:mode -- --mode=production"
  );
  process.exit(1);
}

const rawMode = modeArg ? modeArg.split("=")[1] : "development";
const mode = modeAlias[rawMode] || rawMode;

const cwd = process.cwd();
const envCandidates = [
  path.join(cwd, `.env.${mode}.local`),
  path.join(cwd, `.env.${mode}`),
  path.join(cwd, ".env.local"),
  path.join(cwd, ".env"),
];

for (const envFile of envCandidates) {
  if (fs.existsSync(envFile)) {
    dotenv.config({ path: envFile });
  }
}

process.env.REACT_APP_MODE = mode;

// Keep dev/build commands consistent with package scripts memory settings.
if (command === "start" || command === "build") {
  const existingNodeOptions = process.env.NODE_OPTIONS || "";
  const hasHeapOption = /--max[-_]old[-_]space[-_]size=\d+/i.test(existingNodeOptions);

  if (!hasHeapOption) {
    const heapMb =
      Number.isFinite(requestedHeapMb) && requestedHeapMb > 0
        ? requestedHeapMb
        : isStrictBuild && command === "build"
          ? 4096 
          : 4096 ;

    process.env.NODE_OPTIONS = [existingNodeOptions, `--max_old_space_size=${heapMb}`]
      .filter(Boolean)
      .join(" ");
  }
}

if (command === "build" && !isStrictBuild) {
  // Keep production optimization, but skip expensive extras for faster output bundles.
  if (!process.env.GENERATE_SOURCEMAP) {
    process.env.GENERATE_SOURCEMAP = "false";
  }

  // Prevent warning-only lint output from failing the build in CI-like environments.
  if (!process.env.CI) {
    process.env.CI = "false";
  }

  // Skip eslint plugin during bundling; lint can run separately as a dedicated step.
  if (!process.env.DISABLE_ESLINT_PLUGIN) {
    process.env.DISABLE_ESLINT_PLUGIN = "true";
  }
}

const child = spawn(
  process.platform === "win32" ? "npx.cmd" : "npx",
  ["react-scripts", command],
  {
    stdio: "inherit",
    env: process.env,
  }
);

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
