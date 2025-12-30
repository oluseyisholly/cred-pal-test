/** @format */

var multer = require("multer")

export const upload = multer({
    storage: multer.memoryStorage(), // IMPORTANT for Cloudinary
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB hard limit
    },
})
