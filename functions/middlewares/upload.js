const multer = require("multer");

// Set up memory storage which stores files in memory as Buffer objects
const storage = multer.memoryStorage();

// Optional: File filter function to control which files are accepted
// For example, to accept only images or PDFs
const fileFilter = (req, file, cb) => {
  if (
    file.mimetype.startsWith("image/") ||
    file.mimetype === "application/pdf"
  ) {
    cb(null, true); // Accept file
  } else {
    cb(
      new Error("Invalid file type! Only image files and PDFs are allowed."),
      false
    );
  }
};

// Set up multer with memory storage and file size limit
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB file size limit
  },
  // Optional: Uncomment if you want to use the file filter
  // fileFilter: fileFilter,
});

// Export the upload middleware
module.exports = upload;
