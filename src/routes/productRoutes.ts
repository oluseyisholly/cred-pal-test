import { Router } from "express"
import { authMiddleware } from "../middleware/authMiddleware"
import { validateRequest } from "../middleware/validateRequest"
import { asyncHandler } from "../utils/asyncHandler"
import {
  create,
  getById,
  list,
  remove,
  update,
} from "../controllers/productController"
import {
  objectIdParamSchema,
  productCreateSchema,
  productListSchema,
  productUpdateSchema,
} from "../validators/productSchemas"

const router = Router()

router.use(authMiddleware)

router.post("/", validateRequest(productCreateSchema), asyncHandler(create))
router.get("/", validateRequest(productListSchema), asyncHandler(list))
router.get("/:id", validateRequest(objectIdParamSchema), asyncHandler(getById))
router.patch("/:id", validateRequest(objectIdParamSchema.merge(productUpdateSchema)), asyncHandler(update))
router.delete("/:id", validateRequest(objectIdParamSchema), asyncHandler(remove))

export default router
