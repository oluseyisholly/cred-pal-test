/** @format */

import { Router } from "express"

import kycRouter from "./kyc/router"
import roleRouter from "./roles/route"
import adminRouter from "./admins/router"
import walletRouter from "./wallets/router"
import investorRouter from "./users/router"
import auditTrailRouter from "./audit-trails/route"
import transactionRouter from "./transactions/route"
import notificationRouter from "./notifications/router"

import { Authenticate, isAdmin } from "../common/utils/middleware"

const router = Router()

router.use("/admins", adminRouter)
router.use("/roles", roleRouter) // Public access for agent signup
router.use("/kyc", Authenticate, kycRouter)
router.use("/transactions", transactionRouter)
router.use("/wallets", Authenticate, walletRouter)
router.use("/investors", investorRouter)
router.use("/roles", Authenticate, isAdmin, roleRouter)
router.use("/audit-trails", Authenticate, isAdmin, auditTrailRouter)
router.use("/notifications", Authenticate, notificationRouter)

export default router
