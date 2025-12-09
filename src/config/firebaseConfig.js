// Importing Firebase Admin SDK
import admin from "firebase-admin";

// Dynamically import the service account JSON configuration with an assertion
const serviceAccountModule = await import("./firebase-service-account.json", {
  assert: { type: "json" },
});
const serviceAccount = serviceAccountModule.default; // Access the default export of the JSON module

// Initialize Firebase Admin with the service account
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: "gs://taxiproject-8f586.appspot.com",
});

// Access Firestore and configure it
const firestore = admin.firestore();

firestore.settings({ ignoreUndefinedProperties: true });

// Reuse the firestore instance assigned to `db`
const db = firestore;
const storage = admin.storage();

// Export the storage, admin, and db instances for use elsewhere
export { storage, admin, db };
