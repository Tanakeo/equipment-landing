// Keeps the site preview server and the ngrok tunnel running.
// Start: share.cmd    Stop: stop-share.cmd
import { spawn } from "node:child_process";
import { appendFileSync } from "node:fs";
import { createServer, request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const CONTROL_PORT = 4174;

if (process.argv[2] === "stop") {
  request({ host: "127.0.0.1", port: CONTROL_PORT, path: "/stop", method: "POST" }, () =>
    console.log("Stopped. The public link is off."),
  )
    .on("error", () => console.log("Nothing to stop."))
    .end();
} else {
  const root = fileURLToPath(new URL(".", import.meta.url));
  const logFile = join(tmpdir(), "equipment-share.log");
  const log = (text) => appendFileSync(logFile, `${new Date().toLocaleString()} ${text}\n`);
  const children = {};
  let stopping = false;

  function keep(name, command, args) {
    const child = spawn(command, args, { cwd: root, stdio: "ignore", windowsHide: true });
    children[name] = child;
    log(`${name} started, pid ${child.pid}`);
    let done = false;
    const restart = (reason) => {
      if (done || stopping) return;
      done = true;
      log(`${name} stopped (${reason}), restarting in 5 s`);
      setTimeout(() => keep(name, command, args), 5000);
    };
    child.on("exit", (code) => restart(`code ${code}`));
    child.on("error", (error) => restart(error.message));
  }

  // Restart ngrok if it is alive but has had no tunnel for 3 minutes.
  let misses = 0;
  async function checkTunnel() {
    let ok = false;
    try {
      const response = await fetch("http://127.0.0.1:4040/api/tunnels", {
        signal: AbortSignal.timeout(5000),
      });
      ok = (await response.json()).tunnels.length > 0;
    } catch {}
    misses = ok ? 0 : misses + 1;
    if (misses >= 3) {
      misses = 0;
      log("no tunnel, restarting ngrok");
      children.tunnel?.kill();
    }
  }

  const control = createServer((req, res) => {
    if (req.method !== "POST" || req.url !== "/stop") return res.writeHead(404).end();
    stopping = true;
    for (const child of Object.values(children)) child.kill();
    log("stopped by user");
    res.end("ok", () => process.exit(0));
  });
  // A busy control port means another copy is already running.
  control.on("error", () => process.exit(0));
  control.listen(CONTROL_PORT, "127.0.0.1", () => {
    keep("server", process.execPath, [
      "node_modules/vite/bin/vite.js", "preview",
      "--host", "127.0.0.1", "--port", "4173", "--strictPort",
    ]);
    keep("tunnel", "ngrok", ["http", "4173", "--host-header=rewrite"]);
    setInterval(checkTunnel, 60000);
  });
}
