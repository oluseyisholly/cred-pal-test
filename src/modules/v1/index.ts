/** @format */

import { Router } from "express"

import kycRouter from "./kyc/router"
import roleRouter from "./roles/route"
import adminRouter from "./admins/router"
import walletRouter from "./wallets/router"
import userRouter from "./users/router"
import auditTrailRouter from "./audit-trails/route"
import transactionRouter from "./transactions/route"
import notificationRouter from "./notifications/router"

import { Authenticate, isAdmin } from "../common/utils/middleware"
import pickupScheduleRouter from "./pick-up-schedule/router"
import pickUpDateRouter from "./pick-up-date/router"
import driverRouter from "./drivers/router"
import pickUpAddressRouter from "./pickUpAddress/router"
import creditTransactionRouter from "./credit-transaction/router"
import pickUpTimeRouter from "./pick-up-time/router"
import districtRouter from "./districts/router"

const router = Router()

router.use("/admins", adminRouter)
router.use("/roles", Authenticate, roleRouter) // Public access for agent signup
router.use("/kyc", Authenticate, kycRouter)
router.use("/transactions", transactionRouter)
router.use("/pick-up-schedule", Authenticate, pickupScheduleRouter)
router.use("/pick-up-address", Authenticate, pickUpAddressRouter)
router.use("/pick-up-date", Authenticate, pickUpDateRouter)
router.use("/credit-transactions", Authenticate, creditTransactionRouter)
router.use("/pick-up-time", Authenticate, pickUpTimeRouter)

router.use("/wallets", Authenticate, walletRouter)
router.use("/districts", Authenticate, districtRouter)

router.use("/users", userRouter)
router.use("/drivers", driverRouter)
router.use("/roles", Authenticate, isAdmin, roleRouter)
router.use("/audit-trails", Authenticate, isAdmin, auditTrailRouter)
router.use("/notifications", Authenticate, notificationRouter)

export default router
