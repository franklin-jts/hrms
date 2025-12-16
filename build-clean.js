// build-clean.js
const { execSync } = require("child_process");

try {
  console.log("\n🔄 Updating Browserslist data...");
  execSync("npx update-browserslist-db@latest", { stdio: "inherit" });

  console.log("\n🔧 Fixing npm audit issues...");
  execSync("npm audit fix", { stdio: "inherit" });

  console.log("\n🚀 Creating production build...");
  execSync("npm run build", { stdio: "inherit" });

  console.log("\n✅ Build completed successfully!");
} catch (error) {
  console.error("\n❌ Build failed:", error.message);
  process.exit(1);
}
