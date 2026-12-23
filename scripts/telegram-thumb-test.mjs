// Thumbnail sinovi — faqat shaxsiy chatga (ADMIN_TELEGRAM_IDS birinchi ID).
// Kanalga yubormaydi. attach:// usuli.
import { readFile } from "node:fs/promises";

const token = process.env.TELEGRAM_BOT_TOKEN;
const admin = (process.env.ADMIN_TELEGRAM_IDS || "").split(/[,\s]+/).filter(Boolean)[0];
if (!token) throw new Error("TELEGRAM_BOT_TOKEN yo'q");
if (!admin) throw new Error("ADMIN_TELEGRAM_IDS yo'q");

const thumbBuf = await readFile("store/apk-thumb.jpg");
const thumb = new Blob([thumbBuf], { type: "image/jpeg" });
// Kichik sinov fayli (haqiqiy APK o'rniga)
const dummy = new Blob(["thumbnail test " + Date.now()], { type: "application/octet-stream" });

const form = new FormData();
form.append("chat_id", admin);
form.append("document", dummy, "thumb-test.bin");
form.append("caption", "Thumbnail sinovi (attach://) — kanalga emas");
// Bot API: thumbnail = "attach://thumb", fayl "thumb" nomi bilan
form.append("thumbnail", "attach://thumb");
form.append("thumb", thumb, "apk-thumb.jpg");

const res = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, {
  method: "POST",
  body: form,
});
const body = await res.json();

// Token'siz javob
const safe = JSON.parse(JSON.stringify(body));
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
