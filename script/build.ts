import { execSync } from "child_process";

console.log("Building SonicWave...");

try {
  execSync("npx vite build", { stdio: "inherit", cwd: process.cwd() });
  console.log("Build complete!");
} catch (error) {
  console.error("Build failed:", error);
  process.exit(1);
}
