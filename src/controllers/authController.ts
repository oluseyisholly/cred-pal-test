import { Request, Response } from "express"
import { registerUser, loginUser } from "../services/authService"
import { sendResponse } from "../utils/response"

export const register = async (req: Request, res: Response): Promise<Response> => {
  const result = await registerUser(req.body)
  return sendResponse(res, 201, "User registered", result)
}

export const login = async (req: Request, res: Response): Promise<Response> => {
  const result = await loginUser(req.body)
  return sendResponse(res, 200, "Login successful", result)
}
