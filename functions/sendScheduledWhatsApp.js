// functions/sendScheduledWhatsApp.js
const { onRequest } = require('firebase-functions/v2/https');
const { defineString } = require('firebase-functions/params');
const { sendWhatsAppMessage } = require('./middlewares/whatsappService');

// Define the secret token as a parameter
const CLOUDTASKS_SECRET = defineString('CLOUDTASKS_SECRET');

/**
 * Cloud Function to handle scheduled WhatsApp messages from Cloud Tasks
 * This endpoint is called by Google Cloud Tasks at the scheduled time
 */
exports.sendScheduledWhatsApp = onRequest(
  {
    region: 'europe-west1',
    timeoutSeconds: 60,
    memory: '256MiB',
    cors: false
  },
  async (req, res) => {
    // Security: Verify the request is from Cloud Tasks
    const authHeader = req.headers.authorization;
    const expectedToken = CLOUDTASKS_SECRET.value();
    
    if (!authHeader || authHeader !== `Bearer ${expectedToken}`) {
      console.error('🚫 Unauthorized request to sendScheduledWhatsApp');
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Only accept POST requests
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
      const { rideId, phoneNumber, message, taskType } = req.body;
      
      // Validate required fields
      if (!rideId || !phoneNumber || !message) {
        return res.status(400).json({ 
          error: 'Missing required fields: rideId, phoneNumber, message' 
        });
      }
      
      console.log(`📨 [Cloud Tasks] Processing ${taskType || 'notification'} for ride ${rideId}`);
      console.log(`   Phone: ${phoneNumber}`);
      console.log(`   Time: ${new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`);
      
      // Send the WhatsApp message
      await sendWhatsAppMessage(phoneNumber, message);
      
      console.log(`✅ [Cloud Tasks] Message sent successfully for ride ${rideId}`);
      
      res.status(200).json({ 
        success: true, 
        rideId,
        sentAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('❌ [Cloud Tasks] Error sending message:', error);
      
      // Return 500 so Cloud Tasks will retry
      res.status(500).json({ 
        error: error.message,
        rideId: req.body?.rideId
      });
    }
  }
);