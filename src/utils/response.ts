import { Response } from "express"

export type ApiResponse<T> = {
  success: boolean
  message: string
  data: T | null
  error?: unknown
}

export const sendResponse = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T | null,
  error?: unknown
): Response<ApiResponse<T>> => {
  const payload: ApiResponse<T> = {
    success: statusCode >= 200 && statusCode < 300,
    message,
    data,
  }

  if (error) {
    payload.error = error
  }

  return res.status(statusCode).json(payload)
}
