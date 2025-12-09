const express = require("express");
const {
  createDriver,
  getAllDrivers,
  getDriverById,
  updateDriver,
  deleteDriverById,
} = require("../controllers/driverController.js");
const { scheduleDailyActivationMessages } = require("../middlewares/dailyActivationService.js");
const upload = require("../middlewares/upload.js");

const router = express.Router();

// ============================================
// Routes Drivers standards
// ============================================
router.post("/drivers", upload.single("file"), createDriver);
router.get("/drivers/:id", getDriverById);
router.get("/drivers", getAllDrivers);
router.patch("/drivers/:id", updateDriver);
router.delete("/drivers/:id", deleteDriverById);

// ============================================
// Routes Admin - Activation quotidienne
// ============================================

/**
 * Middleware pour vérifier le secret (utilise le même que Cloud Tasks)
 */
const verifySecret = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const expectedSecret = process.env.CLOUDTASKS_SECRET;
  
  if (!authHeader || authHeader !== `Bearer ${expectedSecret}`) {
    console.error('🚫 Unauthorized request to admin endpoint');
    return res.status(403).json({ error: 'Unauthorized' });
  }
  
  next();
};

/**
 * Route pour déclencher l'envoi quotidien d'activation
 * Appelée par Cloud Scheduler chaque jour à 5h du matin
 * POST /user/daily-activation
 */
router.post('/daily-activation', verifySecret, async (req, res) => {
  try {
    console.log('📅 Triggering daily activation messages...');
    console.log('   Timestamp:', new Date().toISOString());
    console.log('   France time:', new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' }));
    
    const scheduledCount = await scheduleDailyActivationMessages();
    
    console.log(`✅ Successfully scheduled ${scheduledCount} messages`);
    
    res.status(200).json({
      success: true,
      message: `Scheduled ${scheduledCount} daily activation messages`,
      scheduledCount,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Error in daily activation trigger:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Route pour tester manuellement l'activation (sans auth pour les tests)
 * GET /user/test-activation
 */
router.get('/test-activation', async (req, res) => {
  try {
    console.log('🧪 TEST: Manual trigger of daily activation');
    
    const scheduledCount = await scheduleDailyActivationMessages();
    
    res.status(200).json({
      success: true,
      message: `TEST: Scheduled ${scheduledCount} messages`,
      scheduledCount,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ TEST ERROR:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;