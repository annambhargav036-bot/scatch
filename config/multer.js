const fs = require("fs");
const path = require("path");
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("./cloudinary");

const name = process.env.CLOUDINARY_CLOUD_NAME;
const useCloudinary = Boolean(name && name !== "your_cloud_name");
const uploadDir = path.join(__dirname, "..", "uploads");
const types = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

let storage;

if (useCloudinary) {
    storage = new CloudinaryStorage({
        cloudinary,
        params: { folder: "premium-bag-store", allowed_formats: ["jpg", "jpeg", "png", "webp"] }
    });
} else {
    // No Cloudinary keys yet: keep images in the local uploads folder
    fs.mkdirSync(uploadDir, { recursive: true });
    storage = multer.diskStorage({
        destination: uploadDir,
        filename: (req, file, cb) =>
            cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${types[file.mimetype]}`)
    });
}

module.exports = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (types[file.mimetype]) return cb(null, true);
        const err = new Error("Only JPG, PNG or WEBP images are allowed");
        err.status = 400;
        cb(err);
    }
});
