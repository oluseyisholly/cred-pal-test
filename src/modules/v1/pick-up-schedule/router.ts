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

pickUpscheduleRouter.post("/complete/:id", completePickUpSchedule)

pickUpscheduleRouter.delete("/", deletePickUpSchedule)

pickUpscheduleRouter.get("/", getAllPickUpSchedules)

pickUpscheduleRouter.get(
    "/:id/pick-up-schedule-item",
    getPickUpSchedulesItemsByPickUpscheduleId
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

export default pickUpscheduleRouter
