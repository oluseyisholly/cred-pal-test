/** @format */

import { Router } from "express"
import { validator } from "../../common/utils/middleware"
import { createSchema } from "./validation"
import {
    getAllPickUpSchedules,
    createPickUpSchedule,
    updatePickUpSchedule,
} from "./controller"

const pickUpscheduleRouter = Router({
    caseSensitive: true,
    strict: true,
})

pickUpscheduleRouter.post(
    "/",
    validator.body(createSchema),
    createPickUpSchedule
)

pickUpscheduleRouter.patch(
    "/",
    validator.body(createSchema),
    updatePickUpSchedule
)
pickUpscheduleRouter.get("/", getAllPickUpSchedules)

export default pickUpscheduleRouter
