// middlewares/dailyActivationService.js
const { CloudTasksClient } = require('@google-cloud/tasks');
const admin = require('firebase-admin');
const parsePhoneNumberFromString = require('libphonenumber-js');

const client = new CloudTasksClient();

/**
 * Formater le numéro de téléphone au format E.164
 * Essaie d'abord la Tunisie (TN), puis la France (FR)
 */
function formatPhoneNumber(inputNumber) {
  // Essayer d'abord la Tunisie
  let phoneNumber = parsePhoneNumberFromString(inputNumber, 'FR');
  if (phoneNumber && phoneNumber.isValid()) {
    return phoneNumber.format("E.164");
  }
  
  // Si ça ne marche pas, essayer la France
  phoneNumber = parsePhoneNumberFromString(inputNumber, 'FR');
  if (phoneNumber && phoneNumber.isValid()) {
    return phoneNumber.format("E.164");
  }
  
  throw new Error(`Invalid phone number: ${inputNumber}`);
}

/**
 * Planifier l'envoi quotidien à tous les chauffeurs (7h du matin)
 * À appeler une fois par jour via Cloud Scheduler
 */
async function scheduleDailyActivationMessages() {
  try {
    console.log('='.repeat(60));
    console.log('📅 STARTING DAILY ACTIVATION SCHEDULING');
    console.log('='.repeat(60));
    
    const db = admin.firestore();
    const driversSnapshot = await db.collection('Drivers').get();
    
    if (driversSnapshot.empty) {
      console.log('⚠️ No drivers found in Firestore');
      return 0;
    }

    console.log(`📊 Found ${driversSnapshot.size} drivers in database`);

    // Calculer l'heure d'envoi (6h du matin heure France)
    const now = new Date();
    const franceDateStr = now.toLocaleString('en-US', { timeZone: 'Europe/Paris' });
    const franceDate = new Date(franceDateStr);
    
    // Définir 6h00 du matin
    franceDate.setHours(7, 0, 0, 0);  // 👈 Changez 6 en 7

    
    // Si c'est déjà après 6h, planifier pour demain
    const nowFrance = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
    if (nowFrance.getHours() >= 6) {
      franceDate.setDate(franceDate.getDate() + 1);
      console.log('⏭️ Current time is after 6 AM, scheduling for tomorrow');
    } else {
      console.log('📍 Current time is before 6 AM, scheduling for today');
    }

    console.log(`🕐 Schedule time: ${franceDate.toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`);

    const scheduleTimeSeconds = Math.floor(franceDate.getTime() / 1000);

    // Configuration Cloud Tasks
    const project = process.env.CLOUDTASKS_PROJECT;
    const location = process.env.CLOUDTASKS_LOCATION;
    const queue = process.env.CLOUDTASKS_QUEUE;
    const functionUrl = process.env.CLOUDTASKS_FUNCTION_URL;
    const secret = process.env.CLOUDTASKS_SECRET;
    
    if (!project || !location || !queue || !functionUrl || !secret) {
      throw new Error('Missing Cloud Tasks configuration in environment variables');
    }

    console.log(`📝 Cloud Tasks config:`);
    console.log(`   Project: ${project}`);
    console.log(`   Location: ${location}`);
    console.log(`   Queue: ${queue}`);
    console.log(`   Function URL: ${functionUrl}`);
    
    const parent = client.queuePath(project, location, queue);

    let scheduledCount = 0;
    let skippedCount = 0;
    const errors = [];

    console.log('\n' + '='.repeat(60));
    console.log('📋 PROCESSING DRIVERS');
    console.log('='.repeat(60));

    for (const driverDoc of driversSnapshot.docs) {
      const driver = driverDoc.data();
      const driverId = driverDoc.id;
      
      console.log(`\n👤 Processing driver: ${driver.name} (ID: ${driverId})`);
      
      if (!driver.telNbr) {
        console.log(`   ⚠️ SKIPPED: No phone number`);
        skippedCount++;
        continue;
      }

      try {
        // Formater le numéro de téléphone
        const formattedPhone = formatPhoneNumber(driver.telNbr, 'FR');
        console.log(`   📱 Phone: ${driver.telNbr} → ${formattedPhone}`);

        // Créer la tâche Cloud Tasks
        const task = {
          httpRequest: {
            httpMethod: 'POST',
            url: `${functionUrl}/sendDailyActivation`,
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${secret}`
            },
            body: Buffer.from(
              JSON.stringify({
                driverId: driverId,
                driverName: driver.name,
                phoneNumber: formattedPhone
              })
            ).toString('base64')
          },
          scheduleTime: {
            seconds: scheduleTimeSeconds
          }
        };

        const [response] = await client.createTask({ parent, task });
        console.log(`   ✅ Task scheduled: ${response.name.split('/').pop()}`);
        scheduledCount++;

      } catch (error) {
        console.error(`   ❌ ERROR: ${error.message}`);
        errors.push({ driver: driver.name, error: error.message });
        skippedCount++;
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('📊 SUMMARY');
    console.log('='.repeat(60));
    console.log(`✅ Successfully scheduled: ${scheduledCount}`);
    console.log(`⚠️ Skipped: ${skippedCount}`);
    console.log(`📅 Scheduled for: ${franceDate.toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`);
    
    if (errors.length > 0) {
      console.log(`\n❌ Errors encountered:`);
      errors.forEach(err => {
        console.log(`   - ${err.driver}: ${err.error}`);
      });
    }
    
    console.log('='.repeat(60) + '\n');

    return scheduledCount;

  } catch (error) {
    console.error('❌ FATAL ERROR in scheduleDailyActivationMessages:', error);
    console.error('   Message:', error.message);
    console.error('   Stack:', error.stack);
    throw error;
  }
}

module.exports = {
  scheduleDailyActivationMessages
};