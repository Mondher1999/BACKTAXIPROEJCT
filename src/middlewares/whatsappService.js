// whatsappService.js
const accountSid = "ACb73e3aa8902b1c5ecd23cadf7cc6eaa1"; // Securely store your Account SID
const authToken = "289d4119fe9e9dd353982e1323a9e82a"; // Securely store your Auth Token
// Import the twilio module
import twilio from "twilio";

// Initialize the client
const client = twilio(accountSid, authToken);
export async function sendWhatsAppMessage(phoneNumber, message) {
  try {
    const response = await client.messages.create({
      body: message,
      from: "whatsapp:+14155238886", // Your Twilio WhatsApp number
      to: `whatsapp:${phoneNumber}`,
    });
    console.log("WhatsApp message sent:", response.sid);
  } catch (error) {
    console.error("Error sending WhatsApp message:", error);
    throw error; // Propagate the error to be handled in the controller
  }
}
