const { db } = require("../config/firebaseConfig.js");

class UserModel {
  constructor() {
    this.collection = db.collection("Users");
  }

  async createUser(userData) {
    const docRef = await this.collection.add(userData);
    const generatedId = docRef.id;
    await docRef.update({ id: generatedId });
    const newUser = await docRef.get();
    if (!newUser.exists) {
      throw new Error("Failed to retrieve the created ride.");
    }
    return { id: generatedId, ...newUser.data() };
  }

  // async createUser(userData) {
  //   try {
  //     // Add the user data to Firestore collection
  //     const docRef = await this.collection.add(userData);

  //     // Retrieve the created document's data
  //     const newUser = await docRef.get();

  //     // Check if the document exists
  //     if (!newUser.exists) {
  //       throw new Error("Failed to retrieve the created user.");
  //     }

  //     // Return the document data along with the generated document ID
  //     return { id: docRef.id, ...newUser.data() };
  //   } catch (error) {
  //     console.error("Error creating user:", error);
  //     throw new Error(
  //       "The backend did not return a valid object or missing ID for the created user."
  //     );
  //   }
  // }

  async deleteUserById(userId) {
    await this.collection.doc(userId).delete();
  }

  async getUserById(userId) {
    try {
      const querySnapshot = await this.collection
        .where("id", "==", userId)
        .get();
      if (querySnapshot.empty) {
        throw new Error("User not found");
      }
      const userDoc = querySnapshot.docs[0];
      return { id: userDoc.id, ...userDoc.data() };
    } catch (error) {
      console.error("Error fetching user by attribute 'id':", error);
      throw error;
    }
  }

  
  async getUserByEmail(emailuser) {
    try {
      if (!emailuser) {
        throw new Error("Email is required");
      }
  
      const querySnapshot = await this.collection
        .where("email", "==", emailuser)
        .limit(1) // 🔒 On limite à un seul résultat par sécurité
        .get();
  
      if (querySnapshot.empty) {
        throw new Error(`User with email "${emailuser}" not found`);
      }
  
      const userDoc = querySnapshot.docs[0];
      return { id: userDoc.id, ...userDoc.data() };
    } catch (error) {
      console.error("Error fetching user by email:", error.message);
      throw error;
    }
  }
  

  async getAllUsers() {
    const snapshot = await this.collection.get();
    const users = [];
    snapshot.forEach((doc) => {
      users.push({ id: doc.id, ...doc.data() });
    });
    return users;
  }
}

module.exports = new UserModel();
