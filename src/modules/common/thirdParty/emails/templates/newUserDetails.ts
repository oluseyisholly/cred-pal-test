/** @format */

import { IUser } from "../../../../../types"
import baseEmailTemplate from "./baseTemplate"

const welcomeMessage = (user: IUser) => `
<p>
Hello ${user.firstName} ${user.lastName},
</p>

<p>Welcome to Zold Tyme Platform. We're delighted to have you as a new user. Do not hesitate to reach out to us if you've any issue</p>
`

export default function newUserAdmin(
    subject: string,
    user: IUser
) {
    return baseEmailTemplate(subject, welcomeMessage(user))
}
