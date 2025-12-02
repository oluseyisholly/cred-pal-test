/** @format */

import { Router } from "express"
import { Authenticate, validator } from "../../common/utils/middleware"
import {
    assignPickUpScheduleSchema,
    createSchema,
    GetPickUpSchedulequery,
} from "./validation"
import {
    getAllPickUpSchedules,
    createPickUpSchedule,
    deletePickUpSchedule,
    assignPickUpSchedule,
    getUserPickUpSchedules,
    getDriverPickUpSchedules,
    completePickUpSchedule,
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
pickUpscheduleRouter.post(
    "/assign-driver",
    validator.body(assignPickUpScheduleSchema),
    assignPickUpSchedule
)

pickUpscheduleRouter.post("/complete", completePickUpSchedule)

pickUpscheduleRouter.delete("/", Authenticate, deletePickUpSchedule)

pickUpscheduleRouter.get("/", getAllPickUpSchedules)

pickUpscheduleRouter.get(
    "/driver",
    Authenticate,
    validator.query(GetPickUpSchedulequery),
    getDriverPickUpSchedules
)

pickUpscheduleRouter.get(
    "/user",
    Authenticate,
    validator.query(GetPickUpSchedulequery),
    getUserPickUpSchedules
)

export default pickUpscheduleRouter
