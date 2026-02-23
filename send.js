const axios = require("axios");

// ⚡ Step 1: Your bot token from BotFather
const TOKEN = "7873401342:AAErFC9wGFGgh1mTBU0XYmvLcEgESMzTO4Q";

// ⚡ Step 2: Your group chat ID or private chat ID
const CHAT_ID = "-5239193938"; // Replace with your group ID

// Keep track of last update ID to avoid processing old messages
let lastUpdateId = 0;

// Function to get updates and process messages
async function checkUpdates() {
  try {
    const res = await axios.get(`https://api.telegram.org/bot${TOKEN}/getUpdates`, {
      params: { offset: lastUpdateId + 1, timeout: 10 }
    });

    const updates = res.data.result;

    for (let update of updates) {
      lastUpdateId = update.update_id; // Update the lastUpdateId

      // Only process text messages
      if (update.message && update.message.text) {
        const chatId = update.message.chat.id.toString();
        const text = update.message.text;

        // Only respond to messages in our target chat
        if (chatId === CHAT_ID) {
          // Command format: /repeat 5 Hello everyone!
          if (text.startsWith("/repeat ")) {
            const parts = text.split(" ");
            const count = parseInt(parts[1]);
            const messageText = parts.slice(2).join(" ");

            if (!isNaN(count) && messageText) {
              console.log(`Repeating message "${messageText}" ${count} times...`);

              for (let i = 0; i < count; i++) {
                await axios.post(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
                  chat_id: CHAT_ID,
                  text: messageText
                });
                console.log(`✅ Sent: "${messageText}" (${i + 1}/${count})`);
                await new Promise(resolve => setTimeout(resolve, 1000)); // 1s delay
              }
            }
          }
        }
      }
    }
  } catch (err) {
    console.error("Error checking updates:", err.response?.data || err.message);
  }

  // Repeat every 3 seconds
  setTimeout(checkUpdates, 1000);
}

// Start the bot
console.log("🤖 Bot started. Waiting for commands in the group...");
checkUpdates();