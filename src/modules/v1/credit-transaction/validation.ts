/** @format */

import { z } from "zod"
import { Request, Response, NextFunction } from "express"
import { catchError } from "../../common/utils"

export const initiatePayoutSchema = z.object({
    amount: z
        .number({ required_error: "Amount is required" })
        .positive("Amount must be greater than 0"),

    reason: z
        .string({ required_error: "Reason is required" })
        .min(3, "Reason must be at least 3 characters"),
})

export const validateDocumentUpload = (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    try {
        // 1. File existence
        if (!(req as any).file) {
            throw catchError("Document is required", 400)
        }

        // 2. File type (business rule)
        const allowedMimeTypes = [
            "application/pdf",
            "image/png",
            "image/jpeg",
            "image/jpg",
        ]

        if (!allowedMimeTypes.includes((req as any).file.mimetype)) {
            throw catchError(
                "Invalid document type. Only PDF, JPG, JPEG, PNG allowed",
                400
            )
        }

        return next()
    } catch (error) {
        next(error)
    }
}
