import { Router } from "express"
import { asyncHandler } from "../utils/asyncHandler"
import { validateRequest } from "../middleware/validateRequest"
import { login, register } from "../controllers/authController"
import { loginSchema, registerSchema } from "../validators/authSchemas"

const router = Router()

router.post("/register", validateRequest(registerSchema), asyncHandler(register))
router.post("/login", validateRequest(loginSchema), asyncHandler(login))

export default router
