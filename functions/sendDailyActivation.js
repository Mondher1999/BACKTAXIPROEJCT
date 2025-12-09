// functions/sendDailyActivation.js
const { onRequest } = require('firebase-functions/v2/https');
const { defineString } = require('firebase-functions/params');
const { sendDailyActivation } = require('./middlewares/whatsappService');
const parsePhoneNumberFromString = require('libphonenumber-js');

const CLOUDTASKS_SECRET = defineString('CLOUDTASKS_SECRET');

function formatPhoneNumber(inputNumber, countryCode) {
  const phoneNumber = parsePhoneNumberFromString(inputNumber, countryCode);
  if (phoneNumber && phoneNumber.isValid()) {
    return phoneNumber.format("E.164");
  }
  throw new Error("Invalid phone number.");
}

/**
 * Handler pour l'envoi quotidien d'activation
 */
exports.sendDailyActivation = onRequest(
  {
    region: 'europe-west1',
    timeoutSeconds: 60,
    memory: '256MiB'
  },
  async (req, res) => {
    const authHeader = req.headers.authorization;
    const expectedToken = CLOUDTASKS_SECRET.value();
    
    if (!authHeader || authHeader !== `Bearer ${expectedToken}`) {
      console.error('🚫 Unauthorized request');
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
      const { driverId, driverName, phoneNumber } = req.body;
      
      if (!driverId || !driverName || !phoneNumber) {
        return res.status(400).json({ 
          error: 'Missing required fields' 
        });
      }
      
      console.log(`📨 Sending daily activation to ${driverName}`);
      
      const formattedPhone = formatPhoneNumber(phoneNumber, 'FR');
      await sendDailyActivation(formattedPhone, driverName);
      
      console.log(`✅ Daily activation sent to ${driverName}`);
      
      res.status(200).json({ 
        success: true, 
        driverId,
        sentAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('❌ Error sending daily activation:', error);
      res.status(500).json({ error: error.message });
    }
  }
);