/**
 * @what Configures Multer disk storage and file validation for grievance photos.
 * @why  Safely accepts 'Before' and 'After' photo evidence without external cloud storage.
 * @how  Ensures the uploads/ directory exists, generates unique filenames, and enforces image MIME types and a 5 MB limit.
 */
const fs = require("fs");
const path = require("path");
const multer = require("multer");

// Target directory for storing uploaded grievance photos
const uploadDir = path.join(__dirname, "../../uploads");

// Ensure the uploads directory exists before Multer writes files to it
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Disk storage configuration with unique collision-free filenames
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix =
      Date.now() + "-" + Math.round(Math.random() * 1e9);

    cb(null, "grievance-" + uniqueSuffix + ext);
  }
});

// Whitelist mapping file extensions to their expected MIME types
const allowedTypes = {
  ".jpg": ["image/jpeg"],
  ".jpeg": ["image/jpeg"],
  ".png": ["image/png"],
  ".webp": ["image/webp"]
};

/**
 * Validates both the file extension and MIME type to block non-image uploads.
 */
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedMimes = allowedTypes[ext];

  if (allowedMimes && allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const error = new Error(
      "Only image files (JPG, PNG, WebP) are allowed!"
    );
    error.statusCode = 400; // Handled as a 400 Bad Request in app.js error middleware
    cb(error);
  }
};

// Export configured Multer instance (5 MB max per file)
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter
});

module.exports = upload;
