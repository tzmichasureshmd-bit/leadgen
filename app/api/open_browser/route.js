import { NextResponse } from "next/server";
import { exec, execSync } from "child_process";
import os from "os";
import net from "net";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function launchChrome() {
  const platform = os.platform();
  let cmd = "";
  if (platform === "win32") {
    cmd = '"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --remote-debugging-port=9222 --user-data-dir="C:\\chrome-debug" --start-maximized --no-sandbox --disable-setuid-sandbox';
  } else if (platform === "darwin") {
    cmd = '"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --remote-debugging-port=9222 --user-data-dir="/tmp/chrome-debug" --start-fullscreen --no-sandbox';
  } else {
    // Linux/server: run headless with all required flags
    cmd = 'google-chrome --remote-debugging-port=9222 --user-data-dir="/tmp/chrome-debug" --headless=new --no-sandbox --disable-setuid-sandbox --disable-dev-shm-usage --disable-gpu';
  }
  exec(cmd, () => {});
}

function isPortOpen(port) {
  return new Promise(resolve => {
    const conn = net.createConnection({ port }, () => { conn.end(); resolve(true); });
    conn.on("error", () => resolve(false));
  });
}

export async function GET() {
  const isOpen = await isPortOpen(9222);
  return NextResponse.json({ open: isOpen });
}

export async function POST(req) {
  try {
    const { openBrowser = true, url } = await req.json().catch(() => ({}));
    if (!openBrowser) {
      return NextResponse.json({ success: true });
    }
    const isOpen = await isPortOpen(9222);
    if (isOpen) {
      return NextResponse.json({ message: "Browser already open!" });
    }
    launchChrome();
    // Wait up to 5s for browser to open
    for (let i = 0; i < 10; i++) {
      await new Promise(r => setTimeout(r, 500));
      if (await isPortOpen(9222)) return NextResponse.json({ message: "Browser Opened!" });
    }
    return NextResponse.json({ message: "Browser launched (may take a moment)" });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
