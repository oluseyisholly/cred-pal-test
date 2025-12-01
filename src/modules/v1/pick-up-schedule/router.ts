/** @format */

import { Router } from "express"
import { validator } from "../../common/utils/middleware"
import { createSchema } from "./validation"
import {
    getAllPickUpSchedules,
    createPickUpSchedule,
    updatePickUpSchedule,
    deletePickUpSchedule,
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

pickUpscheduleRouter.delete("/", deletePickUpSchedule)
pickUpscheduleRouter.get("/", getAllPickUpSchedules)

export default pickUpscheduleRouter
