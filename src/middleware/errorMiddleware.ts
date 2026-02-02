import { NextFunction, Request, Response } from "express"
import { ZodError } from "zod"
import { ApiError } from "../utils/errors"
import { sendResponse } from "../utils/response"

export const errorMiddleware = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  if (err instanceof ZodError) {
    return sendResponse(res, 422, "Validation error", null, err.flatten())
  }

  if (err instanceof ApiError) {
    return sendResponse(res, err.statusCode, err.message, null, err.details)
  }

  console.error(err)
  return sendResponse(res, 500, "Internal server error", null)
}
