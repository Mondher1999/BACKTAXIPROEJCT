// middlewares/schedulerService.js
const { CloudTasksClient } = require('@google-cloud/tasks');
const admin = require('firebase-admin');
const client = new CloudTasksClient();

/**
 * Store task name in Firestore for tracking
 */
async function storeTaskName(rideId, taskName, taskType) {
  try {
    const db = admin.firestore();
    await db.collection('Rides').doc(rideId).update({
      scheduledTaskName: taskName,
      scheduledTaskType: taskType,
      scheduledAt: admin.firestore.FieldValue.serverTimestamp()
    });
    console.log(`💾 Stored task name in Firestore for ride ${rideId}`);
  } catch (error) {
    console.error('⚠️ Failed to store task name:', error.message);
  }
}

/**
 * Remove task name from Firestore
 */
async function removeTaskName(rideId) {
  try {
    const db = admin.firestore();
    await db.collection('Rides').doc(rideId).update({
      scheduledTaskName: admin.firestore.FieldValue.delete(),
      scheduledTaskType: admin.firestore.FieldValue.delete(),
      scheduledAt: admin.firestore.FieldValue.delete()
    });
    console.log(`🗑️ Removed task name from Firestore for ride ${rideId}`);
  } catch (error) {
    console.error('⚠️ Failed to remove task name:', error.message);
  }
}

/**
 * Schedule a WhatsApp message using Firebase Cloud Tasks
 */
async function scheduleWhatsAppMessage(rideId, scheduledTime, phoneNumber, message, taskType = 'notification', rideData = null) {
  try {
    const project = process.env.CLOUDTASKS_PROJECT || process.env.GCLOUD_PROJECT;
    const location = process.env.CLOUDTASKS_LOCATION || 'europe-west1';
    const queue = process.env.CLOUDTASKS_QUEUE || 'whatsapp-notifications';
    const functionUrl = process.env.CLOUDTASKS_FUNCTION_URL;
    const secret = process.env.CLOUDTASKS_SECRET;
    
    if (!project || !functionUrl || !secret) {
      throw new Error('Missing Cloud Tasks configuration');
    }
    
    const parent = client.queuePath(project, location, queue);
    
    const scheduleDate = new Date(scheduledTime);
    const franceDate = new Date(scheduleDate.toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
    franceDate.setHours(7, 10, 0, 0);

    
    const scheduleTimeSeconds = Math.floor(franceDate.getTime() / 1000);
    
    const task = {
      httpRequest: {
        httpMethod: 'POST',
        url: `${functionUrl}/sendScheduledWhatsApp`,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${secret}`
        },
        body: Buffer.from(
          JSON.stringify({
            rideId,
            phoneNumber,
            message,
            taskType,
            rideData // Ajouter les données structurées
          })
        ).toString('base64')
      },
      scheduleTime: {
        seconds: scheduleTimeSeconds
      }
    };
    
    const [response] = await client.createTask({ parent, task });
    console.log(`✅ Task scheduled: ${response.name}`);
    
    await storeTaskName(rideId, response.name, taskType);
    
    return response;
  } catch (error) {
    console.error('❌ Error scheduling task:', error.message);
    throw error;
  }
}

/**
 * Cancel scheduled tasks for a ride using Firestore tracking
 */
async function cancelScheduledTasks(rideId) {
  try {
    console.log('='.repeat(60));
    console.log(`🔍 CANCELLING TASKS FOR RIDE: ${rideId}`);
    console.log('='.repeat(60));
    
    // Get task name from Firestore
    const db = admin.firestore();
    const rideDoc = await db.collection('Rides').doc(rideId).get();
    
    if (!rideDoc.exists) {
      console.log('⚠️ Ride document not found in Firestore');
      return 0;
    }
    
    const rideData = rideDoc.data();
    const taskName = rideData.scheduledTaskName;
    
    if (!taskName) {
      console.log('⚠️ No scheduled task found for this ride');
      return 0;
    }
    
    console.log(`📋 Found stored task name: ${taskName}`);
    
    // Try to delete the task
    try {
      await client.deleteTask({ name: taskName });
      console.log(`✅ Task deleted successfully from Cloud Tasks`);
      
      // Remove task name from Firestore
      await removeTaskName(rideId);
      
      console.log('='.repeat(60));
      console.log(`📊 SUMMARY: Cancelled 1 task for ride ${rideId}`);
      console.log('='.repeat(60) + '\n');
      
      return 1;
    } catch (deleteError) {
      if (deleteError.code === 5) { // NOT_FOUND
        console.log('⚠️ Task not found in Cloud Tasks (may have already been executed or deleted)');
        // Clean up Firestore anyway
        await removeTaskName(rideId);
        return 0;
      }
      throw deleteError;
    }
    
  } catch (error) {
    console.error('❌ FATAL ERROR in cancelScheduledTasks:', error.message);
    console.error('   Stack:', error.stack);
    return 0;
  }
}

/**
 * Check if should send immediately (same day in France time)
 */
function shouldSendImmediately(scheduledTime) {
  const now = new Date();
  const scheduled = new Date(scheduledTime);
  
  const nowFrance = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
  const scheduledFrance = new Date(scheduled.toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
  
  return (
    nowFrance.getFullYear() === scheduledFrance.getFullYear() &&
    nowFrance.getMonth() === scheduledFrance.getMonth() &&
    nowFrance.getDate() === scheduledFrance.getDate()
  );
}

/**
 * Main function to schedule or send WhatsApp message
 */
async function scheduleOrSendWhatsAppMessage(rideId, scheduledTime, phoneNumber, message, taskType) {
  const { sendWhatsAppMessage } = require('./whatsappService');
  
  if (shouldSendImmediately(scheduledTime)) {
    console.log(`📤 Sending message immediately for ride ${rideId}`);
    await sendWhatsAppMessage(phoneNumber, message);
  } else {
    console.log(`⏰ Scheduling message for ride ${rideId} at 6:00 AM France time`);
    await scheduleWhatsAppMessage(rideId, scheduledTime, phoneNumber, message, taskType);
  }
}

module.exports = {
  scheduleOrSendWhatsAppMessage,
  cancelScheduledTasks,
  shouldSendImmediately
};