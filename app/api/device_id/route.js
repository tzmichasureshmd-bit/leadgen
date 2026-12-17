import { NextResponse } from "next/server";
import { execSync } from "child_process";
import os from "os";
import crypto from "crypto";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function normalize(s) { return s.toString().replace(/\s+/g, "").trim().toLowerCase(); }

function getMachineId() {
  try {
    if (process.platform === "win32") {
      const out = execSync("reg query HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Cryptography /v MachineGuid").toString();
      return normalize(out.split("REG_SZ")[1]);
    }
    if (process.platform === "darwin") return normalize(execSync("ioreg -rd1 -c IOPlatformExpertDevice | awk -F'\"' '/IOPlatformUUID/ {print $4}'").toString());
    return normalize(execSync("cat /etc/machine-id").toString());
  } catch { return "unknown"; }
}

function getMac() {
  try {
    const ifaces = os.networkInterfaces();
    for (const k of Object.keys(ifaces)) for (const i of ifaces[k]) if (!i.internal && i.mac && i.mac !== "00:00:00:00:00:00") return normalize(i.mac.replace(/:/g, ""));
    return "unknown";
  } catch { return "unknown"; }
}

export async function POST() {
  try {
    const parts = [getMachineId(), normalize(os.hostname()), getMac(), normalize(os.platform()), normalize(os.arch()), normalize((os.totalmem() / 1073741824).toFixed(2) + "gb")];
    const deviceId = crypto.createHash("sha256").update(parts.join("|")).digest("hex");
    return NextResponse.json({ success: true, deviceId });
  } catch (e) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
