import { NextFunction, Request, Response } from "express"
import jwt from "jsonwebtoken"
import { env } from "../config/env"
import { ApiError } from "../utils/errors"

export type AuthRequest = Request & { userId?: string }

export const authMiddleware = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void => {
  const header = req.headers.authorization

  if (!header || !header.startsWith("Bearer ")) {
    throw new ApiError(401, "Unauthorized")
  }

  const token = header.split(" ")[1]
  try {
    const payload = jwt.verify(token, env.jwtSecret) as { userId: string }
    req.userId = payload.userId
    next()
  } catch (error) {
    throw new ApiError(401, "Invalid token")
  }
}
