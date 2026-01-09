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
    countDriverPickUpSchedules,
    countAllPickUpSchedules,
    countUserPickUpSchedules,
    arrivePickUpSchedule,
    pickUpPercentageDifference,
    getDriverPickUpSchedulesByDriverId,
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

pickUpscheduleRouter.get("/total", countAllPickUpSchedules)
pickUpscheduleRouter.get("/percentage-change", pickUpPercentageDifference)

pickUpscheduleRouter.get("/user/total", countUserPickUpSchedules)
pickUpscheduleRouter.get("/driver/total", countDriverPickUpSchedules)

pickUpscheduleRouter.get(
    "/driver",
    validator.query(GetPickUpSchedulequery),
    getDriverPickUpSchedules
)

pickUpscheduleRouter.get(
    "/driver/:id",
    validator.query(GetPickUpSchedulequery),
    getDriverPickUpSchedulesByDriverId
)

pickUpscheduleRouter.get(
    "/user",
    validator.query(GetPickUpSchedulequery),
    getUserPickUpSchedules
)

pickUpscheduleRouter.get("/", getAllPickUpSchedules)

pickUpscheduleRouter.post(
    "/:id/assign-driver",
    validator.body(assignPickUpScheduleSchema),
    assignPickUpSchedule
)

pickUpscheduleRouter.delete("/", deletePickUpSchedule)

pickUpscheduleRouter.get("/:id", getPickUpSchedule)

pickUpscheduleRouter.post("/:id/accept", acceptPickUpSchedule)
pickUpscheduleRouter.post("/:id/complete", completePickUpSchedule)
pickUpscheduleRouter.post("/:id/arrived", arrivePickUpSchedule)

pickUpscheduleRouter.get(
    "/:id/pick-up-schedule-item",
    getPickUpSchedulesItemsByPickUpscheduleId
)

export default pickUpscheduleRouter
