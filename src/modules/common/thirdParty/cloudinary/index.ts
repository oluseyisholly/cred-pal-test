/** @format */

import fs from "fs"
import { v2 as cloudinary, UploadApiResponse } from "cloudinary"
import { catchError } from "../../utils"
import { configs } from "../../utils/config"
import { extractPublicIdFromUrl } from "../../utils/helpers"

cloudinary.config({
    cloud_name: configs.CLOUD_NAME,
    api_key: configs.CLOUD_KEY,
    api_secret: configs.CLOUD_SECRET,
    secure: true,
})
export class CloudinaryService {
    static async uploadImage(path: string, folder = "zold"): Promise<string> {
        const data = await cloudinary.uploader
            .upload(path, { folder })
            .catch(e => {
                throw catchError(e?.message || "Error uploading file!", 500)
            })
        fs.unlink(path, err => {
            err && console.log(err)
        })

        return data.secure_url
    }


    static async deleteFileByUrl(secureUrl: string) {
        try {
            console.log({ secureUrl })
            const publicId = extractPublicIdFromUrl(secureUrl)
            console.log({ publicId })
            const result = await cloudinary.uploader.destroy(publicId)
            console.log({ result })

            // if (result.result !== "ok") {
            //     throw new Error(`Failed to delete file: ${result.result}`)
            // }

            return { success: true, publicId }
        } catch (error) {
            console.error("Error deleting file from Cloudinary:", error)
            throw error
        }
    }
}
