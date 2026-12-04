const puppeteer = require("puppeteer-core");
const { io } = require("../client/node_modules/socket.io-client");
const path = require("path");
const fs = require("fs");

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUTPUT_DIR = path.resolve(__dirname, "..", "output_images");

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getTimeString(offsetMinutes = 0) {
  const d = new Date();
  d.setMinutes(d.getMinutes() + offsetMinutes);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

async function setInputValue(page, selector, value) {
  await page.waitForSelector(selector);
  await page.evaluate((sel, val) => {
    const input = document.querySelector(sel);
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value"
    ).set;
    nativeInputValueSetter.call(input, val);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }, selector, value);
}

async function run() {
  console.log("Launching headless Chrome...");
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--window-size=1440,900"]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 820, deviceScaleFactor: 2 });

  try {
    // 1. Landing Welcome Page
    console.log("Step 1: Capturing 01_landing_welcome_page.png...");
    await page.goto("http://localhost:5173", { waitUntil: "domcontentloaded" });
    await sleep(1500);
    await page.screenshot({
      path: path.join(OUTPUT_DIR, "01_landing_welcome_page.png"),
      fullPage: false
    });

    // 2. User Input / Join Interaction
    console.log("Step 2: Capturing 02_join_chat_input.png...");
    await setInputValue(page, ".input-box input", "Alex Morgan");
    await sleep(400);
    await page.screenshot({
      path: path.join(OUTPUT_DIR, "02_join_chat_input.png"),
      fullPage: false
    });

    // Enter chat room as Alex
    console.log("Step 3: Entering chat room...");
    await page.click(".join-button");
    await sleep(1000);

    // 3. Newly Joined / Empty Chat Room
    console.log("Step 3: Capturing 03_chat_room_empty.png...");
    await page.screenshot({
      path: path.join(OUTPUT_DIR, "03_chat_room_empty.png"),
      fullPage: false
    });

    // Alex sends first message
    console.log("Step 4: Simulating active conversation...");
    await setInputValue(page, ".input-wrapper input", "Hello everyone! Welcome to ChatSpace 🚀");
    await sleep(200);
    await page.click(".send-button");
    await sleep(600);

    // Connect Sophia via socket.io client
    console.log("Connecting virtual user: Sophia Taylor...");
    const sophia = io("http://localhost:5000");
    sophia.emit("join_chat", "Sophia Taylor");
    await sleep(800);

    sophia.emit("send_message", {
      username: "Sophia Taylor",
      message: "Hey Alex! Glad to be here. The real-time messaging is super fast! ✨",
      time: getTimeString(-2)
    });
    await sleep(600);

    // Alex sends reply
    await setInputValue(page, ".input-wrapper input", "Yes, powered by Node.js and Socket.IO with bidirectional WebSocket events ⚡");
    await sleep(200);
    await page.click(".send-button");
    await sleep(600);

    // Connect David via socket.io client
    console.log("Connecting virtual user: David Chen...");
    const david = io("http://localhost:5000");
    david.emit("join_chat", "David Chen");
    await sleep(800);

    david.emit("send_message", {
      username: "David Chen",
      message: "Count me in! Just joined the chat room. Everything syncs instantly 👍",
      time: getTimeString(-1)
    });
    await sleep(600);

    sophia.emit("send_message", {
      username: "Sophia Taylor",
      message: "Love the sleek dark theme, active user count, and responsive bubbles 🎨",
      time: getTimeString(0)
    });
    await sleep(600);

    // Alex sends latest message
    await setInputValue(page, ".input-wrapper input", "Welcome David! You can see all active members live on the sidebar.");
    await sleep(200);
    await page.click(".send-button");
    await sleep(800);

    // 4. Active Real-Time Chat Conversation (Desktop View)
    console.log("Step 5: Capturing 04_active_chat_conversation.png...");
    await page.screenshot({
      path: path.join(OUTPUT_DIR, "04_active_chat_conversation.png"),
      fullPage: false
    });

    // 5. Mobile Responsive View
    console.log("Step 6: Capturing 05_mobile_responsive_view.png...");
    await page.setViewport({ width: 430, height: 860, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await sleep(800);
    await page.screenshot({
      path: path.join(OUTPUT_DIR, "05_mobile_responsive_view.png"),
      fullPage: false
    });

    // Clean up virtual sockets
    sophia.disconnect();
    david.disconnect();

    // 6. Presentation / Project Documentation Dual-View Mockup
    console.log("Step 7: Capturing 06_multi_user_presentation_mockup.png...");
    const mockupPage = await browser.newPage();
    await mockupPage.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });

    const alexImgBase64 = fs.readFileSync(path.join(OUTPUT_DIR, "04_active_chat_conversation.png")).toString("base64");
    const mobileImgBase64 = fs.readFileSync(path.join(OUTPUT_DIR, "05_mobile_responsive_view.png")).toString("base64");

    const presentationHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            background: radial-gradient(circle at 50% 0%, #1e1b4b 0%, #090d16 65%);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            color: #f8fafc;
            padding: 32px 40px;
            height: 100vh;
            display: flex;
            flex-direction: column;
            overflow: hidden;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 24px;
          }
          .title-group {
            display: flex;
            align-items: center;
            gap: 16px;
          }
          .app-logo {
            font-size: 30px;
            background: linear-gradient(135deg, #6366f1, #8b5cf6);
            width: 52px;
            height: 52px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 14px;
            box-shadow: 0 8px 24px rgba(99, 102, 241, 0.4);
          }
          .title-group h1 {
            font-size: 24px;
            font-weight: 800;
            letter-spacing: -0.5px;
          }
          .title-group p {
            font-size: 13px;
            color: #94a3b8;
            margin-top: 3px;
          }
          .pills {
            display: flex;
            gap: 10px;
          }
          .pill {
            padding: 6px 14px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 600;
          }
          .pill-green {
            background: rgba(34, 197, 94, 0.15);
            color: #4ade80;
            border: 1px solid rgba(34, 197, 94, 0.3);
          }
          .pill-blue {
            background: rgba(99, 102, 241, 0.15);
            color: #a5b4fc;
            border: 1px solid rgba(99, 102, 241, 0.3);
          }
          .content-grid {
            display: grid;
            grid-template-columns: 2.1fr 1fr;
            gap: 28px;
            flex: 1;
            height: calc(100% - 90px);
          }
          .card {
            background: #0f172a;
            border: 1px solid #1e293b;
            border-radius: 16px;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6);
          }
          .card-header {
            background: #1e293b;
            padding: 10px 18px;
            font-size: 13px;
            font-weight: 600;
            color: #cbd5e1;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid #334155;
          }
          .card-header .dots {
            display: flex;
            gap: 6px;
          }
          .card-header .dot {
            width: 10px;
            height: 10px;
            border-radius: 50%;
          }
          .dot-red { background: #ef4444; }
          .dot-yellow { background: #eab308; }
          .dot-green { background: #22c55e; }
          .preview-container {
            flex: 1;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #0b0f19;
            padding: 12px;
          }
          .preview-container img {
            width: 100%;
            height: 100%;
            object-fit: contain;
            border-radius: 8px;
          }
          .device-badge {
            font-size: 11px;
            color: #38bdf8;
            background: rgba(56, 189, 248, 0.1);
            padding: 3px 8px;
            border-radius: 6px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title-group">
            <div class="app-logo">💬</div>
            <div>
              <h1>ChatSpace — Real-Time Chat Application</h1>
              <p>Architecture Showcase: Full-Duplex WebSockets (Socket.IO) • React 19 Frontend • Node.js / Express Server</p>
            </div>
          </div>
          <div class="pills">
            <span class="pill pill-green">● SYSTEM OPERATIONAL</span>
            <span class="pill pill-blue">MULTI-DEVICE RESPONSIVE</span>
          </div>
        </div>
        <div class="content-grid">
          <div class="card">
            <div class="card-header">
              <div style="display:flex; align-items:center; gap:10px;">
                <div class="dots">
                  <div class="dot dot-red"></div>
                  <div class="dot dot-yellow"></div>
                  <div class="dot dot-green"></div>
                </div>
                <span>Desktop Client View — Live Group Conversation</span>
              </div>
              <span class="device-badge">1366 × 820 HD Display</span>
            </div>
            <div class="preview-container">
              <img src="data:image/png;base64,${alexImgBase64}" />
            </div>
          </div>
          <div class="card">
            <div class="card-header">
              <div style="display:flex; align-items:center; gap:10px;">
                <div class="dots">
                  <div class="dot dot-red"></div>
                  <div class="dot dot-yellow"></div>
                  <div class="dot dot-green"></div>
                </div>
                <span>Mobile Client View</span>
              </div>
              <span class="device-badge">Responsive Mobile UX</span>
            </div>
            <div class="preview-container">
              <img src="data:image/png;base64,${mobileImgBase64}" />
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    await mockupPage.setContent(presentationHtml);
    await sleep(1500);
    await mockupPage.screenshot({
      path: path.join(OUTPUT_DIR, "06_multi_user_presentation_mockup.png"),
      fullPage: false
    });

    console.log("COMPLETE! All screenshots captured in:", OUTPUT_DIR);
  } catch (err) {
    console.error("Error during screenshot capture:", err);
  } finally {
    await browser.close();
  }
}

run();
