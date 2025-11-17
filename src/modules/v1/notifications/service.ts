/** @format */

import { INotification } from "../../../types"
import db from "../../../database/postgres/models"
import BaseRepository from "../../common/repositories/BaseRepository"


class NotificationService extends BaseRepository<INotification> {
    constructor(params: Partial<INotification>) {
        super(db.Notification, params)
    }
}

export default NotificationService
