// testDailyActivation.js
const { sendDailyActivation } = require("./middlewares/whatsappService");

(async () => {
  try {
    const phoneNumber = "+21627004032";
    const driverName = "Mondher";

    console.log("🚀 Sending daily activation message...");
    const response = await sendDailyActivation(phoneNumber, driverName);
    console.log("✅ Message sent successfully:", response.sid);
  } catch (error) {
    console.error("❌ Error sending daily activation:", error.message);
  }
})();
