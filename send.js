const axios = require("axios");
const http = require("http");

// ⚡ Step 1: Configuration
const TOKEN = "7873401342:AAErFC9wGFGgh1mTBU0XYmvLcEgESMzTO4Q";
const CHAT_ID = "-5239193938"; 
let lastUpdateId = 0;

// ⚡ Step 2: Fix Render "Port Scan Timeout"
// This creates a dummy server so Render sees an active port.
const PORT = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Bot is alive and running!\n');
}).listen(PORT, () => {
  console.log(` Health check server running on port ${PORT}`);
});

// ⚡ Step 3: The Core Logic
async function checkUpdates() {
  try {
    // Offset ensures we only get NEW messages and "clear" old ones from Telegram
    const res = await axios.get(`https://api.telegram.org/bot${TOKEN}/getUpdates`, {
      params: { offset: lastUpdateId + 1, timeout: 20 }
    });

    const updates = res.data.result;

    for (let update of updates) {
      lastUpdateId = update.update_id; 

      if (update.message && update.message.text) {
        const chatId = update.message.chat.id.toString();
        const text = update.message.text;

        if (chatId === CHAT_ID && text.startsWith("/repeat ")) {
          const parts = text.split(" ");
          const count = Math.min(parseInt(parts[1]), 100); // Cap at 100 to prevent infinite loops
          const messageText = parts.slice(2).join(" ");

          if (!isNaN(count) && messageText) {
            console.log(`🚀 Starting repeat task: ${count} times.`);
            sendRepeatedMessages(count, messageText);
          }
        }
      }
    }
  } catch (err) {
    console.error("Update Error:", err.response?.data || err.message);
  }

  // Check again after 1 second
  setTimeout(checkUpdates, 1000);
}

// ⚡ Step 4: Smart Message Sender (Handles Rate Limits)
async function sendRepeatedMessages(count, messageText) {
  for (let i = 0; i < count; i++) {
    try {
      await axios.post(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
        chat_id: CHAT_ID,
        text: messageText
      });
      
      console.log(`✅ Sent: (${i + 1}/${count})`);
      
      // Standard 1.2 second delay to stay under the 1 msg/sec limit safely
      await new Promise(resolve => setTimeout(resolve, 1200));

   } catch (err) {
  const statusCode = err.response?.status;
  
  // Ignore 502 (Bad Gateway) and 503 (Service Unavailable) logs
  if (statusCode === 502 || statusCode === 503) {
    console.log("⏳ Telegram is having a moment (502/503). Retrying...");
  } else {
    console.error("Update Error:", err.response?.data || err.message);
  }
}
  }
  console.log("🏁 Repeat task finished.");
}

// Start the bot
console.log("🤖 Bot is active. Listening for commands...");
checkUpdates();