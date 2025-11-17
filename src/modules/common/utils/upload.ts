/** @format */

import { Request, Response, NextFunction } from "express"
import { CloudinaryService } from "../thirdParty/cloudinary"
import { success } from "."

export const uploadFiles = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    console.log("req: ", req.files)
    //@ts-ignore
    if (!req?.files || !req?.files?.files) {
        return res.status(400).json({
            status: false,
            message: "No files uploaded",
        })
    }

    const files = Array.isArray(req.files?.files)
        ? req.files?.files
        : [req.files?.files]
    let uploadedUrls: string[] = []

    try {
        uploadedUrls = await Promise.all(
            files.map(async file => {
                try {
                    const url = await CloudinaryService.uploadImage(
                        file.tempFilePath
                    )

                    return url
                } catch (error) {
                    throw error
                }
            })
        )

        return res
            .status(200)
            .json(success("All files uploaded successfully", uploadedUrls))
    } catch (error: any) {
        next(error)
    }
}
export const deleteUploadedFile = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { secureUrl } = req.body

        const result = await CloudinaryService.deleteFileByUrl(secureUrl)

        return res
            .status(200)
            .json(success("File deleted successfully", result))
    } catch (error: any) {
        next(error)
    }
}
