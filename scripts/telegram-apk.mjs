// Imzolangan Android APK'ni Telegram kanalga yuborish (sendDocument).
// Ishga tushirish: node --experimental-strip-types scripts/telegram-apk.mjs
// Muhit: TELEGRAM_BOT_TOKEN, TELEGRAM_CHANNEL, APK_VERSION, APK_FILE (yig'ilgan imzolangan APK).
import { access, readFile } from "node:fs/promises";
import { apkCaption, apkFileName } from "../src/lib/apk.ts";

const token = process.env.TELEGRAM_BOT_TOKEN;
const chat = process.env.TELEGRAM_CHANNEL;
const version = process.env.APK_VERSION;
const file = process.env.APK_FILE;
if (!token || !chat) throw new Error("TELEGRAM_BOT_TOKEN yoki TELEGRAM_CHANNEL secret topilmadi");
if (!version || !file) throw new Error("APK_VERSION va APK_FILE kerak");
await access(file);

const apk = new Blob([await readFile(file)], { type: "application/vnd.android.package-archive" });
console.log(`APK: ${file} (${(apk.size / 1024 / 1024).toFixed(1)} MB)`);

// Ikonka (mavjud bo'lsa). APK dan oldin rasm sifatida yuboriladi — Telegram
// sendDocument thumbnail ni APK uchun ko'rsatmaydi, shuning uchun alohida photo.
let icon = null;
try {
  const buf = await readFile("store/apk-thumb.jpg");
  icon = new Blob([buf], { type: "image/jpeg" });
  console.log(`Ikonka: store/apk-thumb.jpg (${(icon.size / 1024).toFixed(1)} KB)`);
} catch {
  console.log("Ikonka topilmadi — faqat APK yuboriladi");
}

async function call(method, form) {
  for (let attempt = 1; ; attempt++) {
    let body;
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
        method: "POST",
        body: form,
      });
      body = await res.json();
    } catch (e) {
      body = { ok: false, description: e.message };
    }
    if (body.ok) return body;
    const wait = body.parameters?.retry_after ?? attempt * 5;
    const fatal = body.error_code && body.error_code < 500 && body.error_code !== 429;
    if (fatal || attempt >= 4) throw new Error(`Telegram xatosi (${method}): ${body.description}`);
    console.log(`Telegram javob bermadi (${body.description}), ${wait}s dan keyin qayta urinish...`);
    await new Promise((r) => setTimeout(r, wait * 1000));
  }
}

// 1) Ikonkani rasm sifatida yuborish (doim ko'rinadi)
let photoId = null;
if (icon) {
  const photoForm = new FormData();
  photoForm.append("chat_id", chat);
  photoForm.append("photo", icon, "apk-thumb.jpg");
  photoForm.append("caption", `📲 Piksel Qal'a v${version}`);
  const photo = await call("sendPhoto", photoForm);
  photoId = photo.result?.message_id;
  console.log("Ikonka rasm sifatida yuborildi");
}

// 2) APK ni yuborish (ikonka xabariga reply, agar bor bo'lsa)
const form = new FormData();
form.append("chat_id", chat);
form.append("document", apk, apkFileName(version));
form.append("caption", apkCaption(version));
if (icon) form.append("thumbnail", icon, "apk-thumb.jpg");
if (photoId) form.append("reply_to_message_id", String(photoId));
const body = await call("sendDocument", form);

const id = body.result?.message_id;
const pin = await fetch(`https://api.telegram.org/bot${token}/pinChatMessage`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ chat_id: chat, message_id: id, disable_notification: true }),
})
  .then((r) => r.json())
  .catch((e) => ({ ok: false, description: e.message }));
if (pin.ok) console.log("APK posti kanal tepasiga qadaldi 📌");
else
  console.log(
    `::warning title=APK::Qadab bo'lmadi (${pin.description}) — botga "Xabarlarni tahrirlash" huquqini bering`,
  );
console.log(`::notice title=Telegram::${apkFileName(version)} kanalga yuborildi`);
