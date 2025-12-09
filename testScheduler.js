// test/testScheduler.js
// Run this to test your scheduling logic

function testScheduling() {
    console.log("=== Testing Message Scheduling Logic ===\n");
  
    // Helper function to check if same day in France time
    function isSameDayFranceTime(date1, date2) {
      const options = { timeZone: 'Europe/Paris' };
      const d1 = new Date(date1).toLocaleDateString('fr-FR', options);
      const d2 = new Date(date2).toLocaleDateString('fr-FR', options);
      return d1 === d2;
    }
  
    // Get current time in France
    function getCurrentFranceTime() {
      return new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
    }
  
    // Test cases
    const now = getCurrentFranceTime();
    
    console.log(`Current time in France: ${now.toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}\n`);
  
    // Test 1: Today's ride
    const today = new Date(now);
    today.setHours(14, 0, 0, 0); // 2:00 PM today
    console.log("Test 1: Ride scheduled for today at 14:00");
    console.log(`  Ride date: ${today.toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`);
    console.log(`  Should send immediately: ${isSameDayFranceTime(now, today)}`);
    console.log(`  ✅ Expected: true\n`);
  
    // Test 2: Tomorrow's ride
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);
    console.log("Test 2: Ride scheduled for tomorrow at 10:00");
    console.log(`  Ride date: ${tomorrow.toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`);
    console.log(`  Should send immediately: ${isSameDayFranceTime(now, tomorrow)}`);
    console.log(`  ✅ Expected: false`);
    
    // Calculate cron expression
    const day = tomorrow.getDate();
    const month = tomorrow.getMonth() + 1;
    const cronExpr = `0 6 ${day} ${month} *`;
    console.log(`  Cron expression: ${cronExpr}`);
    console.log(`  Will send at: ${tomorrow.getDate()}/${tomorrow.getMonth() + 1} at 6:00 AM France time\n`);
  
    // Test 3: Ride in 7 days
    const nextWeek = new Date(now);
    nextWeek.setDate(nextWeek.getDate() + 7);
    nextWeek.setHours(9, 30, 0, 0);
    console.log("Test 3: Ride scheduled for next week at 09:30");
    console.log(`  Ride date: ${nextWeek.toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`);
    console.log(`  Should send immediately: ${isSameDayFranceTime(now, nextWeek)}`);
    console.log(`  ✅ Expected: false`);
    
    const day3 = nextWeek.getDate();
    const month3 = nextWeek.getMonth() + 1;
    const cronExpr3 = `0 6 ${day3} ${month3} *`;
    console.log(`  Cron expression: ${cronExpr3}`);
    console.log(`  Will send at: ${nextWeek.getDate()}/${nextWeek.getMonth() + 1} at 6:00 AM France time\n`);
  
    // Test 4: Edge case - midnight
    const midnight = new Date(now);
    midnight.setHours(0, 5, 0, 0);
    console.log("Test 4: Ride scheduled for today at 00:05 (after midnight)");
    console.log(`  Ride date: ${midnight.toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`);
    console.log(`  Should send immediately: ${isSameDayFranceTime(now, midnight)}`);
    console.log(`  ✅ Expected: true (same day)\n`);
  
    console.log("=== Tests Completed ===");
  }
  
  // Run tests
  testScheduling();