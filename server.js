// server.js
import express from "express";
import puppeteer from "puppeteer";
import cors from "cors";
import { initializeApp } from "firebase/app";
import { getDatabase, ref, get } from "firebase/database";

const app = express();
app.use(cors());
const port = process.env.PORT || 3000;

// Firebase
const firebaseConfig = {
  apiKey: "AIzaSyD7_wCR3QGr-OBE7AVckA5R9xvwSC-voXc",
  authDomain: "wstat-4ceb8.firebaseapp.com",
  databaseURL: "https://wstat-4ceb8-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "wstat-4ceb8",
  storageBucket: "wstat-4ceb8.firebasestorage.app",
  messagingSenderId: "632427195032",
  appId: "1:632427195032:web:bb4061031041905db3feed",
  measurementId: "G-8EHF6Y4QLS"
};
initializeApp(firebaseConfig);
const db = getDatabase();

// Puppeteer bot başlat
let browser, waPage;
(async () => {
  browser = await puppeteer.launch({ headless: false });
  waPage = await browser.newPage();
  await waPage.goto("https://web.whatsapp.com");
  console.log("WhatsApp Web açıldı, QR kodunu okutun...");
})();

// Kod gönderme endpoint
app.get("/sendCode", async (req, res) => {
  const phone = req.query.phone;
  if (!phone) return res.status(400).send("Phone required");

  try {
    // Verification code Firebase'den al
    const snapshot = await get(ref(db, "verificationCode/code"));
    if (!snapshot.exists()) return res.status(400).send("Verification code yok");

    const code = snapshot.val();
    const waUrl = `https://web.whatsapp.com/send?phone=${phone}&text=Doğrulama kodunuz: ${code}`;

    // Yeni sayfa aç ve mesaj gönder
    const page2 = await browser.newPage();
    await page2.goto(waUrl);
    await page2.waitForSelector('div[contenteditable="true"]', { timeout: 15000 });
    await page2.keyboard.press("Enter");
    await page2.waitForTimeout(2000);
    await page2.close();

    res.send("Kod gönderildi ✅");
  } catch (err) {
    console.error(err);
    res.status(500).send(err.message);
  }
});

app.listen(port, () => console.log(`Bot server running at http://localhost:${port}`));
