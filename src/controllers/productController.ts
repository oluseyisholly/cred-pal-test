import { Request, Response } from "express"
import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  updateProduct,
} from "../services/productService"
import { sendResponse } from "../utils/response"

export const create = async (req: Request, res: Response): Promise<Response> => {
  const product = await createProduct(req.body)
  return sendResponse(res, 201, "Product created", product)
}

export const list = async (req: Request, res: Response): Promise<Response> => {
  const page = Number.parseInt((req.query.page as string) ?? "1", 10)
  const limit = Number.parseInt((req.query.limit as string) ?? "10", 10)
  const q = req.query.q as string | undefined

  const products = await listProducts(page, limit, q)
  return sendResponse(res, 200, "Products fetched", products)
}

export const getById = async (req: Request, res: Response): Promise<Response> => {
  const product = await getProductById(req.params.id)
  return sendResponse(res, 200, "Product fetched", product)
}

export const update = async (req: Request, res: Response): Promise<Response> => {
  const product = await updateProduct(req.params.id, req.body)
  return sendResponse(res, 200, "Product updated", product)
}

export const remove = async (req: Request, res: Response): Promise<Response> => {
  const product = await deleteProduct(req.params.id)
  return sendResponse(res, 200, "Product deleted", product)
}
