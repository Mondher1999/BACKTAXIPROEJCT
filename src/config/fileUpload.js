import { v4 as uuidv4 } from "uuid";
import { storage } from "./firebaseConfig.js";
// Adjust the import according to your actual Firebase storage configuration path

export async function uploadFile(file) {
  const fileName = `${uuidv4()}-${file.originalname}`;
  const blob = storage.bucket().file(fileName);

  await new Promise((resolve, reject) => {
    const stream = blob.createWriteStream({
      metadata: {
        contentType: file.mimetype,
      },
    });

    stream.on("error", (err) => reject(err));
    stream.on("finish", () => resolve());
    stream.end(file.buffer);
  });

  return `https://storage.googleapis.com/${storage.bucket().name}/${blob.name}`;
}
