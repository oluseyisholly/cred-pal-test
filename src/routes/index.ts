import { Router, Request, Response } from "express"
import authRoutes from "./authRoutes"
import productRoutes from "./productRoutes"

const router = Router()

router.get("/", (_req: Request, res: Response) =>
  res.json({
    success: true,
    message: "Zoldtyme API is running",
    data: null,
  })
)

router.use("/api/auth", authRoutes)
router.use("/api/products", productRoutes)

export default router
