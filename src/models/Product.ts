import mongoose, { Schema, Document } from "mongoose"

export interface IProduct extends Document {
  name: string
  description?: string
  price: number
  currency: string
  inStock: boolean
  createdAt: Date
  updatedAt: Date
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    description: { type: String, maxlength: 500 },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, uppercase: true, minlength: 3, maxlength: 3 },
    inStock: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const Product = mongoose.model<IProduct>("Product", productSchema)
