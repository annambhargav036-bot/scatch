const fs = require("fs");
const path = require("path");
const cloudinary = require("../config/cloudinary");

// What to save in the database for an uploaded file
function storedImage(file) {
    return /^https?:/.test(file.path) ? file.path : `/uploads/${file.filename}`;
}

// Older records hold only a file name
function imageUrl(image) {
    if (!image) return "";
    return /^(https?:|\/)/.test(image) ? image : `/uploads/${image}`;
}

async function removeImage(image) {
    if (!image) return;
    try {
        if (/^https?:/.test(image)) {
            const match = image.match(/(premium-bag-store\/[^.]+)/);
            if (match) await cloudinary.uploader.destroy(match[1]);
        } else {
            await fs.promises.rm(path.join(__dirname, "..", "uploads", path.basename(image)), { force: true });
        }
    } catch (err) {
        console.error("Could not remove image:", err.message);
    }
}

module.exports = { storedImage, imageUrl, removeImage };
