/** @format */

import { Router } from "express"
import { validator } from "../../common/utils/middleware"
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
    getPickUpSchedulesItemsByPickUpscheduleId,
    getPickUpSchedule,
    acceptPickUpSchedule,
    countPickUpSchedules,
    countUserPickUpSchedules,
    countDriverPickUpSchedules,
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

pickUpscheduleRouter.get(
    "/driver",
    validator.query(GetPickUpSchedulequery),
    getDriverPickUpSchedules
)

pickUpscheduleRouter.get(
    "/user",

    validator.query(GetPickUpSchedulequery),
    getUserPickUpSchedules
)

pickUpscheduleRouter.get("/total", countPickUpSchedules)
pickUpscheduleRouter.get("/user/total", countUserPickUpSchedules)
pickUpscheduleRouter.get("/driver/total", countDriverPickUpSchedules)

pickUpscheduleRouter.post(
    "/:id/assign-driver",
    validator.body(assignPickUpScheduleSchema),
    assignPickUpSchedule
)

pickUpscheduleRouter.post("/:id/accept", acceptPickUpSchedule)

pickUpscheduleRouter.post("/:id/complete", completePickUpSchedule)

pickUpscheduleRouter.get("/:id", getPickUpSchedule)

pickUpscheduleRouter.delete("/", deletePickUpSchedule)

pickUpscheduleRouter.get("/", getAllPickUpSchedules)

pickUpscheduleRouter.get(
    "/:id/pick-up-schedule-item",
    getPickUpSchedulesItemsByPickUpscheduleId
)

export default pickUpscheduleRouter
