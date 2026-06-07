import { execSync } from "child_process";

const PKG = "@opencode-ai/cli";
const LOCAL_PKG = "opencode-ai";

function npm(args) {
  return execSync(`"${process.env.ProgramFiles}\\nodejs\\npm.cmd" ${args}`, {
    encoding: "utf-8",
    windowsHide: true,
  });
}

async function check() {
  try {
    const current = npm(`show ${PKG} version`).trim();
    const local = npm(`ls -g ${LOCAL_PKG} --depth=0`).match(/@?(\d+\.\d+\.\d+)/)?.[1];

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
