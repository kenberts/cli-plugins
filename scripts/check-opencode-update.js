import https from "https";
import { execSync } from "child_process";

const PKG = "@opencode-ai/opencode";
const INTERVAL_MS = 24 * 60 * 60 * 1000;

async function check() {
  try {
    const current = execSync(`npm show ${PKG} version 2>/dev/null`, {
      encoding: "utf-8",
    }).trim();
    const local = execSync(`npm ls ${PKG} --depth=0 2>/dev/null`, {
      encoding: "utf-8",
    }).match(/@?(\d+\.\d+\.\d+)/)?.[1];

    if (!local) {
      console.log(`${PKG} not installed locally.`);
      return;
    }

    if (current !== local) {
      console.log(`Update available: ${local} → ${current}`);
      console.log(`Run: npm install -g ${PKG}@latest`);
    } else {
      console.log(`${PKG} is up to date (${local}).`);
    }
  } catch (err) {
    console.error("Update check failed:", err.message);
  }
}

check();
