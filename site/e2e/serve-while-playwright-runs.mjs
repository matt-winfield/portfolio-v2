// Runs an e2e server (the command in its arguments) for only as long as the Playwright run that
// started it. Playwright starts each webServer as the leader of a new process group and kills that
// group when it exits, but when Playwright itself is killed (SIGKILL, e.g. a timed-out agent or CI
// step) nothing stops the servers: wrangler dev and workerd keep running, orphaned, holding their
// ports and sometimes spinning a CPU core. So this watches Playwright's process (PLAYWRIGHT_PID, set
// in playwright.config.ts) and, once it's gone, kills its own process group: itself, the server and
// everything the server started.
//
//   PLAYWRIGHT_PID=<pid> node e2e/serve-while-playwright-runs.mjs <command...>
import { spawn } from "node:child_process";

const playwrightPid = Number(process.env.PLAYWRIGHT_PID);
if (!Number.isInteger(playwrightPid) || playwrightPid <= 0) {
  throw new Error("PLAYWRIGHT_PID must be the process ID of the Playwright run");
}

const server = spawn(process.argv.slice(2).join(" "), { shell: true, stdio: "inherit" });
server.on("exit", (code) => process.exit(code ?? 1));

setInterval(() => {
  if (!isRunning(playwrightPid)) {
    // 0: this process group. SIGKILL, as Playwright uses: a spinning workerd can ignore SIGTERM
    process.kill(0, "SIGKILL");
  }
}, 1000);

function isRunning(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    // ESRCH: no such process. EPERM: another user's process, so the PID was reused. Either way
    // Playwright is gone
    return false;
  }
}
