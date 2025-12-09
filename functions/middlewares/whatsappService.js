// middlewares/whatsappService.js
const twilio = require("twilio");

const accountSid = process.env.TWILIO_ACCOUNT_SID || "AC6580654da78abbdf5f8a31975d449ba9";
const authToken = process.env.TWILIO_AUTH_TOKEN || "b14044218a49f59b12b053296dd74f40";
const twilioWhatsAppNumber = process.env.TWILIO_WHATSAPP_NUMBER || "whatsapp:+15558569910";

const client = twilio(accountSid, authToken);

/**
 * Envoyer un message WhatsApp avec template approuvé
 */
async function sendWhatsAppTemplateMessage(phoneNumber, contentSid, contentVariables = {}) {
  try {
    const response = await client.messages.create({
      contentSid: contentSid,
      from: twilioWhatsAppNumber,
      to: `whatsapp:${phoneNumber}`,
      contentVariables: JSON.stringify(contentVariables)
    });
    console.log("✅ WhatsApp template message sent:", response.sid);
    return response;
  } catch (error) {
    console.error("❌ Error sending WhatsApp template:", error.message);
    throw error;
  }
}

/**
 * Envoyer la notification quotidienne d'activation
 * ⚠️ REMPLACEZ "HXxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" par votre vrai Content SID
 */
async function sendDailyActivation(phoneNumber, driverName) {
  const contentSid = "HX88cbd37b9064b1c68b1c782323e0ba72"; // 🔴 À REMPLACER !
  
  console.log(`📨 Sending daily activation to ${driverName} at ${phoneNumber}`);
  
  return sendWhatsAppTemplateMessage(phoneNumber, contentSid, {
    "1": driverName
  });
}

/**
 * Ancienne fonction (pour compatibilité avec les autres notifications)
 */
async function sendWhatsAppMessage(phoneNumber, message) {
  try {
    const response = await client.messages.create({
      body: message,
      from: twilioWhatsAppNumber,
      to: `whatsapp:${phoneNumber}`,
    });
    console.log("WhatsApp message sent successfully:", response.sid);
    return response;
  } catch (error) {
    console.error("Error sending WhatsApp message:", error.message);
    throw error;
  }
}

module.exports = { 
  sendWhatsAppMessage,
  sendWhatsAppTemplateMessage,
  sendDailyActivation
};