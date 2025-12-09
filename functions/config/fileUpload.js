const { v4: uuidv4 } = require("uuid");
const { storage } = require("./firebaseConfig.js"); // Adjust the path according to your project structure

async function uploadFile(file) {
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

module.exports = { uploadFile };
