const { spawn } = require("child_process");

const mode = process.argv.find(arg => arg.startsWith("--mode="))?.split("=")[1] || "development";

// Map commands
const commandMap = {
  start: "react-scripts start",
  build: "react-scripts build",
  test: "react-scripts test"
};

const script = process.argv[2]; // start | build | test

const fullCommand = commandMap[script];

if (!fullCommand) {
  console.error("Invalid command");
  process.exit(1);
}

const child = spawn(fullCommand, {
  stdio: "inherit",
  shell: true,
  env: {
    ...process.env,
    REACT_APP_MODE: mode
  }
});

child.on("close", (code) => process.exit(code));