import mongoose from "mongoose"
import { Product } from "../models/Product"
import { ApiError } from "../utils/errors"
import { ProductCreateInput, ProductUpdateInput } from "../validators/productSchemas"

export const createProduct = async (payload: ProductCreateInput) => {
  const product = await Product.create(payload)
  return product
}

export const listProducts = async (page: number, limit: number, q?: string) => {
  const filter = q
    ? { name: { $regex: q, $options: "i" } }
    : {}

  const skip = (page - 1) * limit

  const [items, total] = await Promise.all([
    Product.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
    Product.countDocuments(filter),
  ])

  return {
    items,
    meta: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  }
}

export const getProductById = async (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid product id")
  }

  const product = await Product.findById(id)
  if (!product) {
    throw new ApiError(404, "Product not found")
  }

  return product
}

export const updateProduct = async (id: string, payload: ProductUpdateInput) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid product id")
  }

  const product = await Product.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  })

  if (!product) {
    throw new ApiError(404, "Product not found")
  }

  return product
}

export const deleteProduct = async (id: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid product id")
  }

  const product = await Product.findByIdAndDelete(id)
  if (!product) {
    throw new ApiError(404, "Product not found")
  }

  return product
}
