// Importing Firebase Admin SDK
const admin = require("firebase-admin");
const fs = require("fs");

// Load the service account JSON synchronously
const serviceAccount = require("./firebase-service-account.json");

// Initialize Firebase Admin with the service account
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: "gs://taxiproject-8f586.appspot.com",
});

// Access Firestore and configure it
const firestore = admin.firestore();
firestore.settings({ ignoreUndefinedProperties: true });

// Reuse the Firestore instance assigned to `db`
const db = firestore;
const storage = admin.storage();

// Export the storage, admin, and db instances for use elsewhere
module.exports = { storage, admin, db };
