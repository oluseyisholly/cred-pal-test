/** @format */

import { z } from "zod"
import { Request, Response, NextFunction } from "express"
import { catchError } from "../../common/utils"
import { UploadedFile } from "express-fileupload"

export const initiatePayoutSchema = z.object({
    amount: z
        .number({ required_error: "Amount is required" })
        .positive("Amount must be greater than 0"),

    details: z
        .string({ required_error: "Details are required" })
        .min(3, "Details must be at least 3 characters"),
})

export const validateDocumentUpload = (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    try {
        if (!req.files || !req.files.document) {
            throw catchError("Document is required", 400)
        }

        const file = req.files.document as UploadedFile

        const allowedMimeTypes = [
            "application/pdf",
            "image/png",
            "image/jpeg",
            "image/jpg",
        ]

        if (!allowedMimeTypes.includes(file.mimetype)) {
            throw catchError(
                "Invalid document type. Only PDF, JPG, JPEG, PNG allowed",
                400
            )
        }

        // OPTIONAL: extra business rule size check
        if (file.size > 50 * 1024 * 1024) {
            throw catchError("Document must not exceed 50MB", 400)
        }

        return next()
    } catch (error) {
        next(error)
    }
}
