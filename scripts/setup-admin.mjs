import readline from "node:readline";
import { spawnSync } from "node:child_process";
import path from "node:path";

/**
 * Private one-time admin account setup script.
 * Prompts interactively for a password with masked input so the password is
 * never stored in shell history, chat, source code, or environment files.
 *
 * Usage:
 *   node scripts/setup-admin.mjs
 *
 * Pass --prod to target the production deployment explicitly:
 *   node scripts/setup-admin.mjs --prod
 */
function promptHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
    });

    const origWrite = rl._writeToOutput.bind(rl);
    let muted = false;
    rl._writeToOutput = (str) => {
      if (muted && str !== "\r\n" && str !== "\n" && str !== "\r") {
        rl.output.write("*");
      } else {
        origWrite(str);
      }
    };

    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
    muted = true;
  });
}

async function main() {
  const isProd = process.argv.includes("--prod");
  console.log(
    `\nSimharchana Events — Private One-Time Admin Setup (${isProd ? "PRODUCTION" : "DEV / LINKED"})`
  );
  console.log(
    "Your password is entered silently and never saved to shell history.\n"
  );

  const password = await promptHidden("Enter admin password (min 10 chars): ");
  if (!password || password.length < 10) {
    console.error("Error: Password must be at least 10 characters.");
    process.exit(1);
  }

  const confirm = await promptHidden("Confirm admin password: ");
  if (password !== confirm) {
    console.error("Error: Passwords do not match.");
    process.exit(1);
  }

  const convexBin = path.join(
    process.cwd(),
    "node_modules",
    "convex",
    "bin",
    "main.js"
  );

  const args = [
    convexBin,
    "run",
    ...(isProd ? ["--prod"] : []),
    "adminSetup:createInitialAdmin",
    JSON.stringify({ password }),
  ];

  console.log("\nCreating admin account via Convex CLI...");
  // Invoke node directly (no shell wrapper) so Windows cmd.exe never strips quotes
  // or corrupts special characters in the password JSON payload.
  const result = spawnSync(process.execPath, args, {
    stdio: "inherit",
  });

  if (result.status !== 0) {
    console.error("\nAdmin account creation failed. See error message above.");
    process.exit(result.status ?? 1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
