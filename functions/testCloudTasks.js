// test/testCloudTasks.js
// Run this to test your Cloud Tasks implementation

const axios = require('axios');

const API_URL = 'https://europe-west1-taxiproject-8f586.cloudfunctions.net/api';

async function testScheduling() {
  console.log("=== Testing Cloud Tasks Scheduling ===\n");

  try {
    // Test 1: Create a ride for today (should send immediately)
    console.log("Test 1: Creating a ride for TODAY");
    const today = new Date();
    today.setHours(14, 0, 0, 0);

    const todayRide = {
      iddriver: "driver123",
      idclient: "client456",
      startTime: today.toISOString(),
      endTime: new Date(today.getTime() + 2 * 60 * 60 * 1000).toISOString(),
      departure: "123 Rue Test",
      destination: "456 Avenue Test",
      nsecu: "123456789",
      btValide: "Oui",
      nameProche: "Contact Test",
      telProche: "+21612345678",
      infoComp: "Test info"
    };

    console.log("  Ride time:", today.toLocaleString('fr-FR', { timeZone: 'Europe/Paris' }));
    console.log("  ✅ Expected: Message sent immediately\n");

    // Test 2: Create a ride for tomorrow (should schedule)
    console.log("Test 2: Creating a ride for TOMORROW");
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);

    const tomorrowRide = {
      ...todayRide,
      startTime: tomorrow.toISOString(),
      endTime: new Date(tomorrow.getTime() + 2 * 60 * 60 * 1000).toISOString()
    };

    console.log("  Ride time:", tomorrow.toLocaleString('fr-FR', { timeZone: 'Europe/Paris' }));
    console.log("  ✅ Expected: Task scheduled for tomorrow at 6:00 AM\n");

    // Test 3: Check Cloud Tasks queue
    console.log("Test 3: Checking scheduled tasks");
    console.log("  Run this command to see scheduled tasks:");
    console.log("  gcloud tasks list --queue=whatsapp-notifications --location=europe-west1\n");

    console.log("=== Manual Testing Steps ===");
    console.log("1. Create a ride through your API");
    console.log("2. Validate the ride (PATCH /ride/validate/:id)");
    console.log("3. Check Firebase Functions logs:");
    console.log("   firebase functions:log");
    console.log("4. Check Cloud Tasks:");
    console.log("   gcloud tasks list --queue=whatsapp-notifications --location=europe-west1");
    console.log("5. Wait for scheduled time to verify message is sent");

  } catch (error) {
    console.error("Error during testing:", error.message);
  }
}

// Run test
testScheduling();

// Additional helper to check queue status
async function checkQueueStatus() {
  const { exec } = require('child_process');
  
  exec('gcloud tasks list --queue=whatsapp-notifications --location=europe-west1', 
    (error, stdout, stderr) => {
      if (error) {
        console.error(`Error: ${error.message}`);
        return;
      }
      if (stderr) {
        console.error(`stderr: ${stderr}`);
        return;
      }
      console.log("=== Current Scheduled Tasks ===");
      console.log(stdout);
    }
  );
}

module.exports = { testScheduling, checkQueueStatus };