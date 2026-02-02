import bcrypt from "bcrypt"
import { connectDatabase, disconnectDatabase } from "./config/database"
import { User } from "./models/User"
import { Product } from "./models/Product"

const seed = async (): Promise<void> => {
  await connectDatabase()

  const email = "demo@example.com"
  const existingUser = await User.findOne({ email })

  let userId = existingUser?._id
  if (!existingUser) {
    const hashedPassword = await bcrypt.hash("Password123!", 10)
    const user = await User.create({
      firstName: "Demo",
      lastName: "User",
      email,
      password: hashedPassword,
    })
    userId = user._id
  }

  await Product.deleteMany({})

  await Product.insertMany([
    {
      name: "Wireless Mouse",
      description: "Ergonomic wireless mouse",
      price: 25.5,
      currency: "NGN",
      inStock: true,
    },
    {
      name: "Mechanical Keyboard",
      description: "RGB backlit mechanical keyboard",
      price: 85.0,
      currency: "NGN",
      inStock: true,
    },
  ])

  console.log("Seed complete", { userId })
  await disconnectDatabase()
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seed failed", error)
    process.exit(1)
  })
