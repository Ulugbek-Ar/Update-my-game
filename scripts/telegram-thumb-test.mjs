// Haqiqiy APK bilan thumbnail sinovi — faqat shaxsiy chatga.
// Kanalga yubormaydi. attach:// usuli. Qayta urinish bilan.
import { readFile } from "node:fs/promises";

const token = process.env.TELEGRAM_BOT_TOKEN;
const admin = (process.env.ADMIN_TELEGRAM_IDS || "").split(/[,\s]+/).filter(Boolean)[0];
const apkPath = process.env.APK_FILE || "apk/PikselQala-v3.27.1.apk";
if (!token) throw new Error("TELEGRAM_BOT_TOKEN yo'q");
if (!admin) throw new Error("ADMIN_TELEGRAM_IDS yo'q");

const thumbBuf = await readFile("store/apk-thumb.jpg");
const thumb = new Blob([thumbBuf], { type: "image/jpeg" });
const apkBuf = await readFile(apkPath);
const apk = new Blob([apkBuf], { type: "application/vnd.android.package-archive" });
console.log(`APK: ${apkPath} (${(apk.size / 1024 / 1024).toFixed(1)} MB)`);
console.log(`Thumb: ${(thumb.size / 1024).toFixed(1)} KB`);

async function send() {
  const form = new FormData();
  form.append("chat_id", admin);
  form.append("document", apk, "PikselQala-v3.27.1.apk");
  form.append("caption", "APK thumbnail sinovi (attach://) — kanalga emas");
  form.append("thumbnail", "attach://thumb");
  form.append("thumb", thumb, "apk-thumb.jpg");
  const res = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(120_000),
  });
  return res.json();
}

let body;
for (let attempt = 1; attempt <= 4; attempt++) {
  try {
    body = await send();
    if (body.ok) break;
    const wait = body.parameters?.retry_after ?? attempt * 5;
    console.log(`Urinish ${attempt}: ${body.description}, ${wait}s kutish...`);
    if (body.error_code && body.error_code < 500 && body.error_code !== 429) break;
    await new Promise((r) => setTimeout(r, wait * 1000));
  } catch (e) {
    console.log(`Urinish ${attempt}: ${e.message}`);
    if (attempt >= 4) throw e;
    await new Promise((r) => setTimeout(r, attempt * 5000));
  }
}

const safe = JSON.parse(JSON.stringify(body));
if (safe.result?.chat?.id) safe.result.chat.id = "***";
const thumbResult = safe.result?.document?.thumbnail ?? null;
console.log("=== JAVOB (token'siz) ===");
console.log(JSON.stringify(safe, null, 2));
console.log("=== THUMBNAIL MAYDONI ===");
if (thumbResult) {
  console.log("BOR — Telegram thumbnailni qabul qildi");
  console.log(JSON.stringify(thumbResult, null, 2));
} else {
  console.log("YO'Q — Telegram thumbnailni rad etdi yoki e'tiborsiz qoldirdi");
}
if (!body.ok) process.exit(1);
